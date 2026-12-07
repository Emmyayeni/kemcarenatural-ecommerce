import { NextRequest, NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "crypto";
import { db, transactionDb } from "@/db";
import { payments, orders, orderStatusHistory, paymentEvents } from "@/db/schema";
import { and, eq } from "drizzle-orm";

export async function POST(req: NextRequest) {
  const secret = process.env.OPAY_SECRET_KEY;
  if (!secret) {
    return NextResponse.json({ error: "Not configured" }, { status: 500 });
  }

  const rawBody = await req.text();

  let notification: {
    type?: string;
    sha512?: string;
    payload?: {
      amount?: string | number;
      currency?: string;
      reference?: string;
      refunded?: boolean;
      status?: string;
      timestamp?: string;
      token?: string | null;
      transactionId?: string;
      channel?: string;
    };
  };

  try {
    notification = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!notification || typeof notification !== "object") {
    return NextResponse.json({ error: "Invalid notification" }, { status: 400 });
  }

  const payload = notification.payload;
  const signature = notification.sha512;

  if (
    notification.type !== "transaction-status" ||
    !payload ||
    (typeof payload.amount !== "string" &&
      typeof payload.amount !== "number") ||
    !payload.currency ||
    !payload.reference ||
    typeof payload.refunded !== "boolean" ||
    !payload.status ||
    !payload.timestamp ||
    !payload.transactionId ||
    !signature ||
    !/^[a-f\d]{128}$/i.test(signature)
  ) {
    return NextResponse.json({ error: "Invalid notification" }, { status: 400 });
  }

  // OPay signs this canonical field order rather than the raw request body.
  const signaturePayload = `{Amount:"${payload.amount}",Currency:"${payload.currency}",Reference:"${payload.reference}",Refunded:${payload.refunded ? "t" : "f"},Status:"${payload.status}",Timestamp:"${payload.timestamp}",Token:"${payload.token ?? ""}",TransactionID:"${payload.transactionId}"}`;
  const expectedSignature = createHmac("sha3-512", secret)
    .update(signaturePayload)
    .digest();
  const receivedSignature = Buffer.from(signature, "hex");

  if (!timingSafeEqual(expectedSignature, receivedSignature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  const reference = payload.reference;
  const eventKey = `OPAY::${payload.transactionId}::${payload.status}::${payload.refunded}`;

  // Check for idempotency
  const existing = await db.query.paymentEvents.findFirst({
    where: eq(paymentEvents.eventHash, eventKey),
  });

  if (existing) {
    return NextResponse.json({ code: "00000", message: "SUCCESS", duplicate: true });
  }

  // Find the matching payment
  const payment = await db.query.payments.findFirst({
    where: and(
      eq(payments.provider, "OPAY"),
      eq(payments.providerReference, reference)
    ),
  });

  if (!payment) {
    // Record unknown event and acknowledge
    await db.insert(paymentEvents).values({
      provider: "OPAY",
      providerReference: reference,
      eventType: `payment.notification.${payload.status}`,
      eventHash: eventKey,
      payload: notification as unknown as Record<string, unknown>,
    });
    return NextResponse.json({ code: "00000", message: "SUCCESS" });
  }

  const isSuccess = payload.status === "SUCCESS" && !payload.refunded;
  if (
    isSuccess &&
    (!/^\d+$/.test(String(payload.amount)) ||
      !Number.isSafeInteger(Number(payload.amount)) ||
      Number(payload.amount) !== payment.amount ||
      payload.currency !== payment.currency)
  ) {
    return NextResponse.json(
      { error: "Payment details do not match" },
      { status: 400 }
    );
  }

  await db.insert(paymentEvents).values({
    paymentId: payment.id,
    provider: "OPAY",
    providerReference: reference,
    eventType: `payment.notification.${payload.status}`,
    eventHash: eventKey,
    payload: notification as unknown as Record<string, unknown>,
  });

  if (isSuccess && payment.status === "INITIALIZED") {
    await transactionDb.transaction(async (tx) => {
      const [updatedPayment] = await tx
        .update(payments)
        .set({
          status: "SUCCESS",
          channel: payload.channel ?? null,
          gatewayResponse: "Approved by OPay",
          paidAt: new Date(),
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(payments.id, payment.id),
            eq(payments.status, "INITIALIZED")
          )
        )
        .returning({ id: payments.id });

      if (!updatedPayment) return;

      const [updatedOrder] = await tx
        .update(orders)
        .set({
          paymentStatus: "PAID",
          fulfilmentStatus: "PROCESSING",
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(orders.id, payment.orderId),
            eq(orders.paymentStatus, "PENDING")
          )
        )
        .returning({ id: orders.id });

      if (updatedOrder) {
        await tx.insert(orderStatusHistory).values({
          orderId: payment.orderId,
          type: "PAYMENT",
          previousStatus: "PENDING",
          newStatus: "PAID",
          comment: "OPay webhook: payment verified successfully.",
        });
      }
    });
  }

  return NextResponse.json({ code: "00000", message: "SUCCESS" });
}
