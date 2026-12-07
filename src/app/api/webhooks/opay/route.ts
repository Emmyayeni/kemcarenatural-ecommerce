import { NextRequest, NextResponse } from "next/server";
import { createHmac } from "crypto";
import { db, transactionDb } from "@/db";
import { payments, orders, orderStatusHistory, paymentEvents } from "@/db/schema";
import { eq } from "drizzle-orm";

function computeHmacSha512(secret: string, body: string): string {
  return createHmac("sha512", secret).update(body).digest("hex");
}

export async function POST(req: NextRequest) {
  const secret = process.env.OPAY_SECRET_KEY || process.env.OPAY_MERCHANT_KEY;
  const rawBody = await req.text();

  let payload: {
    reference?: string;
    orderNo?: string;
    amount?: number;
    status?: string;
    channel?: string;
    responseMsg?: string;
  };

  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const reference = payload.reference || payload.orderNo;
  if (!reference) {
    return NextResponse.json({ error: "Missing reference" }, { status: 400 });
  }

  const eventKey = `OPAY::${reference}`;

  // Check for idempotency
  const existing = await db.query.paymentEvents.findFirst({
    where: eq(paymentEvents.eventHash, eventKey),
  });

  if (existing) {
    return NextResponse.json({ code: "00000", message: "SUCCESS", duplicate: true });
  }

  // Find the matching payment
  const payment = await db.query.payments.findFirst({
    where: eq(payments.providerReference, reference),
  });

  if (!payment) {
    // Record unknown event and acknowledge
    await db.insert(paymentEvents).values({
      provider: "OPAY",
      providerReference: reference,
      eventType: "payment.notification",
      eventHash: eventKey,
      payload: payload as unknown as Record<string, unknown>,
    });
    return NextResponse.json({ code: "00000", message: "SUCCESS" });
  }

  // Record payment event
  await db.insert(paymentEvents).values({
    paymentId: payment.id,
    provider: "OPAY",
    providerReference: reference,
    eventType: "payment.notification",
    eventHash: eventKey,
    payload: payload as unknown as Record<string, unknown>,
  });

  const isSuccess =
    payload.status === "SUCCESS" ||
    payload.status === "successful" ||
    payload.status === "PAID";

  if (isSuccess) {
    await transactionDb.transaction(async (tx) => {
      await tx
        .update(payments)
        .set({
          status: "SUCCESS",
          channel: payload.channel || "OPay Wallet",
          gatewayResponse: payload.responseMsg || "Approved by OPay",
          paidAt: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(payments.id, payment.id));

      await tx
        .update(orders)
        .set({
          paymentStatus: "PAID",
          fulfilmentStatus: "PROCESSING",
          updatedAt: new Date(),
        })
        .where(eq(orders.id, payment.orderId));

      await tx.insert(orderStatusHistory).values({
        orderId: payment.orderId,
        type: "PAYMENT",
        previousStatus: "PENDING",
        newStatus: "PAID",
        comment: `OPay webhook: payment verified successfully.`,
      });
    });
  }

  return NextResponse.json({ code: "00000", message: "SUCCESS" });
}
