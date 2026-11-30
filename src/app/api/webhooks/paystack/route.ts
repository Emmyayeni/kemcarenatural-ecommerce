import { NextRequest, NextResponse } from "next/server";
import { createHmac } from "crypto";
import { db } from "@/db";
import { payments, orders, orderStatusHistory, paymentEvents } from "@/db/schema";
import { eq } from "drizzle-orm";

export const config = { api: { bodyParser: false } };

function computeHmac(secret: string, body: string): string {
  return createHmac("sha512", secret).update(body).digest("hex");
}

function idempotencyKey(event: string, reference: string): string {
  return `${event}::${reference}`;
}

export async function POST(req: NextRequest) {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) {
    return NextResponse.json({ error: "Not configured" }, { status: 500 });
  }

  const signature = req.headers.get("x-paystack-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 401 });
  }

  const rawBody = await req.text();
  const computedSignature = computeHmac(secret, rawBody);

  if (
    computedSignature.length !== signature.length ||
    !Buffer.from(computedSignature, "hex").equals(
      Buffer.from(signature, "hex")
    )
  ) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  let payload: {
    event: string;
    data: {
      reference: string;
      amount: number;
      status: string;
      paid_at?: string;
      channel?: string;
      gateway_response?: string;
      customer?: { email: string };
    };
  };

  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { event, data } = payload;
  const eventKey = idempotencyKey(event, data.reference);

  // Check for duplicate events
  const existing = await db.query.paymentEvents.findFirst({
    where: eq(paymentEvents.eventHash, eventKey),
  });

  if (existing) {
    return NextResponse.json({ received: true, duplicate: true });
  }

  // Look up the payment record
  const payment = await db.query.payments.findFirst({
    where: eq(payments.providerReference, data.reference),
  });

  if (!payment) {
    // Record unknown event and return 200 so Paystack doesn't retry
    await db.insert(paymentEvents).values({
      provider: "PAYSTACK",
      providerReference: data.reference,
      eventType: event,
      eventHash: eventKey,
      payload: payload as unknown as Record<string, unknown>,
    });
    return NextResponse.json({ received: true });
  }

  // Record the event
  await db.insert(paymentEvents).values({
    paymentId: payment.id,
    provider: "PAYSTACK",
    providerReference: data.reference,
    eventType: event,
    eventHash: eventKey,
    payload: payload as unknown as Record<string, unknown>,
  });

  if (event === "charge.success" && data.status === "success") {
    await db.transaction(async (tx) => {
      await tx
        .update(payments)
        .set({
          status: "SUCCESS",
          channel: data.channel ?? null,
          gatewayResponse: data.gateway_response ?? null,
          paidAt: data.paid_at ? new Date(data.paid_at) : new Date(),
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
        comment: `Paystack webhook: charge.success — ${data.gateway_response}`,
      });
    });
  }

  if (event === "charge.failed") {
    await db.transaction(async (tx) => {
      await tx
        .update(payments)
        .set({
          status: "FAILED",
          gatewayResponse: data.gateway_response ?? null,
          updatedAt: new Date(),
        })
        .where(eq(payments.id, payment.id));

      await tx
        .update(orders)
        .set({ paymentStatus: "FAILED", updatedAt: new Date() })
        .where(eq(orders.id, payment.orderId));

      await tx.insert(orderStatusHistory).values({
        orderId: payment.orderId,
        type: "PAYMENT",
        previousStatus: "PENDING",
        newStatus: "FAILED",
        comment: `Paystack webhook: charge.failed — ${data.gateway_response}`,
      });
    });
  }

  return NextResponse.json({ received: true });
}
