"use server";

import { db, transactionDb } from "@/db";
import {
  orders,
  orderItems,
  orderStatusHistory,
  payments,
  products,
} from "@/db/schema";
import { and, eq, inArray } from "drizzle-orm";
import { getCurrentUser, requireAdmin } from "@/lib/permissions";
import { revalidatePath } from "next/cache";
import { validateCoupon } from "@/services/promotion.service";

export interface CartItemInput {
  productId: string;
  variantId?: string | null;
  quantity: number;
}

export interface CheckoutInput {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  streetAddress: string;
  city: string;
  state: string;
  couponCode?: string;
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
    if (
      !input ||
      !Array.isArray(input.items) ||
      input.items.length === 0 ||
      input.items.some(
        (item) =>
          !item ||
          typeof item.productId !== "string" ||
          !item.productId.trim() ||
          !Number.isSafeInteger(item.quantity) ||
          item.quantity < 1 ||
          item.quantity > 2_147_483_647
      ) ||
      (input.paymentGateway !== "PAYSTACK" && input.paymentGateway !== "OPAY")
    ) {
      return { success: false, error: "Please check your order details and try again." };
    }

    const productIds = [...new Set(input.items.map((item) => item.productId))];
    const catalogProducts = await db.query.products.findMany({
      where: inArray(products.id, productIds),
      with: {
        images: {
          orderBy: (images, { asc }) => [asc(images.displayOrder)],
          limit: 1,
        },
        variants: true,
      },
    });

    if (
      catalogProducts.length !== productIds.length ||
      catalogProducts.some((product) => !product.isPublished)
    ) {
      return { success: false, error: "One or more products are unavailable." };
    }

    const productsById = new Map(
      catalogProducts.map((product) => [product.id, product])
    );
    const pricedItems = input.items.map((item) => {
      const product = productsById.get(item.productId);
      if (!product) {
        throw new Error("Checkout product was not found.");
      }

      const variant = item.variantId
        ? product.variants.find(
            (candidate) =>
              candidate.id === item.variantId && candidate.isPublished
          )
        : undefined;
      if (item.variantId && !variant) {
        throw new Error("Checkout variant is unavailable.");
      }

      const unitPrice =
        variant?.priceOverride ?? product.salePrice ?? product.basePrice;
      const lineTotal = unitPrice * item.quantity;
      if (
        !Number.isSafeInteger(unitPrice) ||
        unitPrice < 0 ||
        !Number.isSafeInteger(lineTotal)
      ) {
        throw new Error("Checkout price is invalid.");
      }

      return {
        productId: product.id,
        variantId: variant?.id ?? null,
        productNameSnapshot: variant
          ? `${product.name} (${variant.name})`
          : product.name,
        skuSnapshot: variant?.sku ?? product.sku,
        imageUrlSnapshot: product.images[0]?.url ?? null,
        unitPrice,
        quantity: item.quantity,
        lineTotal,
      };
    });

    const subtotal = pricedItems.reduce(
      (sum, item) => sum + item.lineTotal,
      0
    );
    if (!Number.isSafeInteger(subtotal) || subtotal > 2_147_483_647) {
      return { success: false, error: "Your order total is too large." };
    }

    let discountAmount = 0;
    if (input.couponCode?.trim()) {
      const coupon = await validateCoupon(input.couponCode, subtotal);
      if (!coupon.valid) {
        return {
          success: false,
          error: coupon.message ?? "The coupon code is invalid.",
        };
      }
      discountAmount = coupon.discountAmountKobo ?? 0;
    }

    const deliveryFee =
      subtotal >= 3_500_000 ? 0 : input.state === "Lagos" ? 250_000 : 450_000;
    const totalAmount = subtotal - discountAmount + deliveryFee;
    if (!Number.isSafeInteger(totalAmount) || totalAmount > 2_147_483_647) {
      return { success: false, error: "Your order total is too large." };
    }

    const user = await getCurrentUser();

    const orderNumber = generateOrderNumber();
    const paymentReference = generatePaymentReference(input.paymentGateway);

    // Create the order and payment record in a transaction
    const result = await transactionDb.transaction(async (tx) => {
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
          subtotal,
          discountAmount,
          deliveryFee,
          totalAmount,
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
        pricedItems.map((item) => ({
          orderId: newOrder.id,
          productId: item.productId,
          variantId: item.variantId,
          productNameSnapshot: item.productNameSnapshot,
          skuSnapshot: item.skuSnapshot,
          imageUrlSnapshot: item.imageUrlSnapshot,
          unitPriceSnapshot: item.unitPrice,
          quantity: item.quantity,
          lineTotal: item.lineTotal,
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
        amount: totalAmount,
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
        ? `https://checkout.paystack.com/initialize?reference=${paymentReference}&amount=${totalAmount}&email=${encodeURIComponent(input.customerEmail)}&public_key=${paystackPublicKey}`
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
        currency: string;
        paid_at: string;
        channel: string;
        gateway_response: string;
      };
    };

    if (
      !data.status ||
      data.data?.status !== "success" ||
      data.data.reference !== reference
    ) {
      return { verified: false };
    }

    const payment = await db.query.payments.findFirst({
      where: and(
        eq(payments.provider, "PAYSTACK"),
        eq(payments.providerReference, reference)
      ),
    });
    if (
      !payment ||
      payment.status !== "INITIALIZED" ||
      payment.amount !== data.data.amount ||
      payment.currency !== data.data.currency
    ) {
      return { verified: false };
    }

    // Update payment & order status in DB
    const updatedOrderNumber = await transactionDb.transaction(async (tx) => {
      const [updatedPayment] = await tx
        .update(payments)
        .set({
          status: "SUCCESS",
          channel: data.data?.channel ?? null,
          gatewayResponse: data.data?.gateway_response ?? null,
          paidAt: data.data?.paid_at ? new Date(data.data.paid_at) : new Date(),
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(payments.id, payment.id),
            eq(payments.status, "INITIALIZED")
          )
        )
        .returning({ orderId: payments.orderId });

      if (updatedPayment?.orderId) {
        const [updatedOrder] = await tx
          .update(orders)
          .set({
            paymentStatus: "PAID",
            fulfilmentStatus: "PROCESSING",
            updatedAt: new Date(),
          })
          .where(
            and(
              eq(orders.id, updatedPayment.orderId),
              eq(orders.paymentStatus, "PENDING")
            )
          )
          .returning({ orderNumber: orders.orderNumber });

        if (updatedOrder) {
          await tx.insert(orderStatusHistory).values({
            orderId: updatedPayment.orderId,
            type: "PAYMENT",
            previousStatus: "PENDING",
            newStatus: "PAID",
            comment: `Payment verified via Paystack. Gateway: ${data.data?.gateway_response}`,
          });
          return updatedOrder.orderNumber;
        }

        return null;
      }

      return null;
    });

    return {
      verified: Boolean(updatedOrderNumber),
      orderNumber: updatedOrderNumber ?? undefined,
    };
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
  await requireAdmin();

  return db.query.orders.findMany({
    orderBy: (o, { desc }) => [desc(o.placedAt)],
    limit: opts?.limit ?? 50,
    offset: opts?.offset ?? 0,
  });
}

export async function getOrderById(idOrOrderNumber: string) {
  await requireAdmin();

  return db.query.orders.findFirst({
    where: (orders, { or, eq }) =>
      or(eq(orders.id, idOrOrderNumber), eq(orders.orderNumber, idOrOrderNumber)),
    with: {
      items: true,
      statusHistory: {
        orderBy: (history, { desc }) => [desc(history.createdAt)],
      },
      payments: true,
    },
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
  await requireAdmin();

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

export async function assignDeliveryDispatch(input: {
  orderId: string;
  courierName: string;
  trackingNumber: string;
  fulfilmentStatus:
    | "PROCESSING"
    | "READY_TO_SHIP"
    | "SHIPPED"
    | "DELIVERED";
  notes?: string;
}): Promise<{ success: boolean; error?: string }> {
  await requireAdmin();

  if (!input.orderId || !input.courierName.trim()) {
    return { success: false, error: "Order and courier name are required." };
  }

  try {
    const [updated] = await db
      .update(orders)
      .set({
        deliveryMethod: input.courierName.trim(),
        trackingNumber: input.trackingNumber.trim() || null,
        fulfilmentStatus: input.fulfilmentStatus,
        updatedAt: new Date(),
      })
      .where(eq(orders.id, input.orderId))
      .returning({ id: orders.id });

    if (!updated) {
      return { success: false, error: "Order not found." };
    }

    await db.insert(orderStatusHistory).values({
      orderId: input.orderId,
      type: "FULFILMENT",
      previousStatus: null,
      newStatus: input.fulfilmentStatus,
      comment: `Courier: ${input.courierName.trim()}${
        input.trackingNumber.trim() ? ` | Tracking: ${input.trackingNumber.trim()}` : ""
      }${input.notes?.trim() ? ` | ${input.notes.trim()}` : ""}`,
    });

    revalidatePath("/admin/delivery");
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${input.orderId}`);
    return { success: true };
  } catch (err) {
    console.error("assignDeliveryDispatch error:", err);
    return { success: false, error: "Failed to assign courier dispatch." };
  }
}

export async function reconcilePendingPayments(): Promise<{
  checked: number;
  verifiedCount: number;
  message: string;
}> {
  await requireAdmin();

  const pending = await db.query.payments.findMany({
    where: eq(payments.status, "INITIALIZED"),
    limit: 20,
  });

  if (pending.length === 0) {
    return {
      checked: 0,
      verifiedCount: 0,
      message: "All recorded gateway transactions are already settled.",
    };
  }

  let verifiedCount = 0;
  for (const p of pending) {
    if (p.provider === "PAYSTACK") {
      const res = await verifyPaystackPayment(p.providerReference);
      if (res.verified) verifiedCount++;
    }
  }

  revalidatePath("/admin/payments");
  revalidatePath("/admin/orders");

  return {
    checked: pending.length,
    verifiedCount,
    message: `Checked ${pending.length} pending transaction(s); ${verifiedCount} confirmed via gateway.`,
  };
}
