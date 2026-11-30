"use server";

import { db } from "@/db";
import { orders, orderItems, orderStatusHistory, payments } from "@/db/schema";
import { inventory, inventoryMovements } from "@/db/schema";
import { products } from "@/db/schema";
import { eq, sql } from "drizzle-orm";
import { getCurrentUser } from "@/lib/permissions";

export interface CartItemInput {
  productId: string;
  productName: string;
  sku: string;
  imageUrl?: string | null;
  unitPrice: number; // Kobo
  quantity: number;
}

export interface CheckoutInput {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  streetAddress: string;
  city: string;
  state: string;
  deliveryFee: number; // Kobo
  subtotal: number; // Kobo
  totalAmount: number; // Kobo
  paymentGateway: "PAYSTACK" | "OPAY";
  customerNotes?: string;
  items: CartItemInput[];
}

function generateOrderNumber(): string {
  const timestamp = Date.now().toString().slice(-7);
  const random = Math.floor(Math.random() * 1000)
    .toString()
    .padStart(3, "0");
  return `KEM-${timestamp}${random}`;
}

function generatePaymentReference(gateway: string): string {
  const prefix = gateway === "PAYSTACK" ? "PSK" : "OPY";
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
}

export async function createOrder(input: CheckoutInput): Promise<{
  success: boolean;
  orderNumber?: string;
  orderId?: string;
  paymentReference?: string;
  paymentAuthUrl?: string;
  error?: string;
}> {
  try {
    const user = await getCurrentUser();

    const orderNumber = generateOrderNumber();
    const paymentReference = generatePaymentReference(input.paymentGateway);

    // Create the order and payment record in a transaction
    const result = await db.transaction(async (tx) => {
      // 1. Insert the order
      const [newOrder] = await tx
        .insert(orders)
        .values({
          orderNumber,
          userId: user?.id ?? null,
          customerEmail: input.customerEmail,
          customerPhone: input.customerPhone,
          customerName: input.customerName,
          currency: "NGN",
          subtotal: input.subtotal,
          discountAmount: 0,
          deliveryFee: input.deliveryFee,
          totalAmount: input.totalAmount,
          shippingAddress: {
            street: input.streetAddress,
            city: input.city,
            state: input.state,
            country: "Nigeria",
          },
          deliveryMethod: "STANDARD",
          paymentStatus: "PENDING",
          fulfilmentStatus: "UNFULFILLED",
          checkoutSessionId: paymentReference,
          customerNotes: input.customerNotes ?? null,
        })
        .returning({ id: orders.id, orderNumber: orders.orderNumber });

      // 2. Insert order items
      await tx.insert(orderItems).values(
        input.items.map((item) => ({
          orderId: newOrder.id,
          productId: item.productId,
          productNameSnapshot: item.productName,
          skuSnapshot: item.sku,
          imageUrlSnapshot: item.imageUrl ?? null,
          unitPriceSnapshot: item.unitPrice,
          quantity: item.quantity,
          lineTotal: item.unitPrice * item.quantity,
        }))
      );

      // 3. Record order status history
      await tx.insert(orderStatusHistory).values({
        orderId: newOrder.id,
        type: "PAYMENT",
        previousStatus: null,
        newStatus: "PENDING",
        comment: `Order placed via ${input.paymentGateway}. Awaiting payment confirmation.`,
      });

      // 4. Initialize payment record
      await tx.insert(payments).values({
        orderId: newOrder.id,
        provider: input.paymentGateway,
        providerReference: paymentReference,
        amount: input.totalAmount,
        currency: "NGN",
        status: "INITIALIZED",
        metadata: {
          customerEmail: input.customerEmail,
          customerName: input.customerName,
          orderNumber,
        },
      });

      return newOrder;
    });

    // Build Paystack payment URL (real integration requires PUBLIC_KEY in env)
    const paystackPublicKey = process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY ?? "";
    const paystackAuthUrl =
      input.paymentGateway === "PAYSTACK"
        ? `https://checkout.paystack.com/initialize?reference=${paymentReference}&amount=${input.totalAmount}&email=${encodeURIComponent(input.customerEmail)}&public_key=${paystackPublicKey}`
        : null;

    return {
      success: true,
      orderNumber: result.orderNumber,
      orderId: result.id,
      paymentReference,
      paymentAuthUrl: paystackAuthUrl ?? undefined,
    };
  } catch (err) {
    console.error("createOrder error:", err);
    return {
      success: false,
      error: "Failed to place your order. Please try again.",
    };
  }
}

export async function verifyPaystackPayment(reference: string): Promise<{
  verified: boolean;
  orderNumber?: string;
}> {
  const secretKey = process.env.PAYSTACK_SECRET_KEY;
  if (!secretKey) {
    return { verified: false };
  }

  try {
    const res = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
      {
        headers: {
          Authorization: `Bearer ${secretKey}`,
          "Content-Type": "application/json",
        },
        cache: "no-store",
      }
    );

    if (!res.ok) return { verified: false };

    const data = (await res.json()) as {
      status: boolean;
      data?: {
        status: string;
        reference: string;
        amount: number;
        paid_at: string;
        channel: string;
        gateway_response: string;
      };
    };

    if (!data.status || data.data?.status !== "success") {
      return { verified: false };
    }

    // Update payment & order status in DB
    await db.transaction(async (tx) => {
      const [payment] = await tx
        .update(payments)
        .set({
          status: "SUCCESS",
          channel: data.data?.channel ?? null,
          gatewayResponse: data.data?.gateway_response ?? null,
          paidAt: data.data?.paid_at ? new Date(data.data.paid_at) : new Date(),
          updatedAt: new Date(),
        })
        .where(eq(payments.providerReference, reference))
        .returning({ orderId: payments.orderId });

      if (payment?.orderId) {
        const [updatedOrder] = await tx
          .update(orders)
          .set({
            paymentStatus: "PAID",
            fulfilmentStatus: "PROCESSING",
            updatedAt: new Date(),
          })
          .where(eq(orders.id, payment.orderId))
          .returning({ orderNumber: orders.orderNumber });

        await tx.insert(orderStatusHistory).values({
          orderId: payment.orderId,
          type: "PAYMENT",
          previousStatus: "PENDING",
          newStatus: "PAID",
          comment: `Payment verified via Paystack. Gateway: ${data.data?.gateway_response}`,
        });

        return updatedOrder.orderNumber;
      }
    });

    return { verified: true };
  } catch (err) {
    console.error("verifyPaystackPayment error:", err);
    return { verified: false };
  }
}

export async function getAdminOrders(opts?: {
  paymentStatus?: string;
  fulfilmentStatus?: string;
  limit?: number;
  offset?: number;
}) {
  return db.query.orders.findMany({
    orderBy: (o, { desc }) => [desc(o.placedAt)],
    limit: opts?.limit ?? 50,
    offset: opts?.offset ?? 0,
  });
}

export async function updateOrderFulfilmentStatus(
  orderId: string,
  newStatus:
    | "UNFULFILLED"
    | "PROCESSING"
    | "READY_TO_SHIP"
    | "SHIPPED"
    | "DELIVERED"
    | "CANCELLED"
    | "RETURNED",
  trackingNumber?: string
) {
  const [updated] = await db
    .update(orders)
    .set({
      fulfilmentStatus: newStatus,
      trackingNumber: trackingNumber ?? undefined,
      updatedAt: new Date(),
    })
    .where(eq(orders.id, orderId))
    .returning({ orderNumber: orders.orderNumber });

  if (updated) {
    await db.insert(orderStatusHistory).values({
      orderId,
      type: "FULFILMENT",
      previousStatus: null,
      newStatus,
      comment: trackingNumber
        ? `Tracking updated: ${trackingNumber}`
        : undefined,
    });
  }

  return updated;
}
