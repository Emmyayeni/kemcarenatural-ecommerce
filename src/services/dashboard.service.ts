import { db } from "@/db";
import {
  orders,
  orderItems,
  payments,
  users,
  products,
  inventory,
  auditLogs,
} from "@/db/schema";
import { desc, eq, sql } from "drizzle-orm";

export interface AdminDashboardStats {
  grossRevenueKobo: number;
  netSalesKobo: number;
  totalOrders: number;
  averageOrderValueKobo: number;
  unitsSold: number;
  activeCustomers: number;
  repeatCustomerPercent: number;
  pendingDispatchCount: number;
  paystackTotalKobo: number;
  opayTotalKobo: number;
  fulfillmentCounts: {
    confirmed: number;
    processing: number;
    shipped: number;
    delivered: number;
  };
  recentOrders: Array<{
    id: string;
    orderNumber: string;
    customerName: string;
    destination: string;
    totalAmount: number;
    paymentStatus: string;
    fulfilmentStatus: string;
  }>;
  topProducts: Array<{
    id: string;
    name: string;
    sku: string;
    unitsSold: number;
    revenueKobo: number;
    stock: number;
  }>;
  lowStockProducts: Array<{
    name: string;
    sku: string;
    availableQuantity: number;
    lowStockThreshold: number;
  }>;
  totalActiveProducts: number;
  recentAuditLogs: Array<{
    action: string;
    createdAt: Date;
  }>;
}

export async function getAdminDashboardStats(): Promise<AdminDashboardStats> {
  const [
    allOrders,
    allOrderItems,
    allPayments,
    customerCountRows,
    productRows,
    recentLogs,
  ] = await Promise.all([
    db
      .select({
        id: orders.id,
        orderNumber: orders.orderNumber,
        customerName: orders.customerName,
        customerEmail: orders.customerEmail,
        shippingAddress: orders.shippingAddress,
        subtotal: orders.subtotal,
        discountAmount: orders.discountAmount,
        totalAmount: orders.totalAmount,
        paymentStatus: orders.paymentStatus,
        fulfilmentStatus: orders.fulfilmentStatus,
        createdAt: orders.createdAt,
      })
      .from(orders)
      .orderBy(desc(orders.createdAt)),
    db
      .select({
        productId: orderItems.productId,
        quantity: orderItems.quantity,
        lineTotal: orderItems.lineTotal,
      })
      .from(orderItems),
    db
      .select({
        provider: payments.provider,
        amount: payments.amount,
        status: payments.status,
      })
      .from(payments),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(users)
      .where(eq(users.role, "CUSTOMER")),
    db
      .select({
        id: products.id,
        name: products.name,
        sku: products.sku,
        isPublished: products.isPublished,
        availableQuantity: inventory.availableQuantity,
        lowStockThreshold: inventory.lowStockThreshold,
        soldQuantity: inventory.soldQuantity,
      })
      .from(products)
      .leftJoin(inventory, eq(inventory.productId, products.id)),
    db
      .select({
        action: auditLogs.action,
        resourceType: auditLogs.resourceType,
        createdAt: auditLogs.createdAt,
      })
      .from(auditLogs)
      .orderBy(desc(auditLogs.createdAt))
      .limit(5),
  ]);

  const paidOrders = allOrders.filter((o) => o.paymentStatus === "PAID");
  const grossRevenueKobo = paidOrders.reduce((s, o) => s + o.totalAmount, 0);
  const netSalesKobo = paidOrders.reduce(
    (s, o) => s + Math.max(0, o.subtotal - o.discountAmount),
    0
  );
  const totalOrders = allOrders.length;
  const averageOrderValueKobo =
    paidOrders.length > 0 ? Math.round(grossRevenueKobo / paidOrders.length) : 0;

  const unitsSold = allOrderItems.reduce((s, item) => s + item.quantity, 0);
  const activeCustomers = customerCountRows[0]?.count ?? 0;

  const emailOrderCounts = new Map<string, number>();
  for (const o of allOrders) {
    const key = o.customerEmail.toLowerCase();
    emailOrderCounts.set(key, (emailOrderCounts.get(key) ?? 0) + 1);
  }
  const uniqueOrderCustomers = emailOrderCounts.size;
  const repeatOrderCustomers = Array.from(emailOrderCounts.values()).filter(
    (c) => c > 1
  ).length;
  const repeatCustomerPercent =
    uniqueOrderCustomers > 0
      ? Math.round((repeatOrderCustomers / uniqueOrderCustomers) * 1000) / 10
      : 0;

  const pendingDispatchCount = allOrders.filter((o) =>
    ["UNFULFILLED", "PROCESSING", "READY_TO_SHIP"].includes(o.fulfilmentStatus)
  ).length;

  const paidPayments = allPayments.filter((p) => p.status === "SUCCESS");
  const paystackTotalKobo = paidPayments
    .filter((p) => p.provider === "PAYSTACK")
    .reduce((s, p) => s + p.amount, 0);
  const opayTotalKobo = paidPayments
    .filter((p) => p.provider === "OPAY")
    .reduce((s, p) => s + p.amount, 0);

  const fulfillmentCounts = {
    confirmed: allOrders.filter((o) => o.fulfilmentStatus === "UNFULFILLED").length,
    processing: allOrders.filter((o) =>
      ["PROCESSING", "READY_TO_SHIP"].includes(o.fulfilmentStatus)
    ).length,
    shipped: allOrders.filter((o) => o.fulfilmentStatus === "SHIPPED").length,
    delivered: allOrders.filter((o) => o.fulfilmentStatus === "DELIVERED").length,
  };

  const recentOrders = allOrders.slice(0, 5).map((o) => {
    const addr = (o.shippingAddress || {}) as { city?: string; state?: string };
    const destination =
      [addr.city, addr.state].filter(Boolean).join(", ") || "Nigeria";
    return {
      id: o.id,
      orderNumber: o.orderNumber,
      customerName: o.customerName,
      destination,
      totalAmount: o.totalAmount,
      paymentStatus: o.paymentStatus,
      fulfilmentStatus: o.fulfilmentStatus,
    };
  });

  const salesByProduct = new Map<
    string,
    { units: number; revenueKobo: number }
  >();
  for (const item of allOrderItems) {
    if (!item.productId) continue;
    const prev = salesByProduct.get(item.productId) ?? {
      units: 0,
      revenueKobo: 0,
    };
    salesByProduct.set(item.productId, {
      units: prev.units + item.quantity,
      revenueKobo: prev.revenueKobo + item.lineTotal,
    });
  }

  const topProducts = productRows
    .map((p) => {
      const agg = salesByProduct.get(p.id);
      return {
        id: p.id,
        name: p.name,
        sku: p.sku,
        unitsSold: agg?.units ?? p.soldQuantity ?? 0,
        revenueKobo: agg?.revenueKobo ?? 0,
        stock: p.availableQuantity ?? 0,
      };
    })
    .sort((a, b) => b.unitsSold - a.unitsSold || b.stock - a.stock)
    .slice(0, 5);

  const lowStockProducts = productRows
    .filter(
      (p) => (p.availableQuantity ?? 0) <= (p.lowStockThreshold ?? 10)
    )
    .map((p) => ({
      name: p.name,
      sku: p.sku,
      availableQuantity: p.availableQuantity ?? 0,
      lowStockThreshold: p.lowStockThreshold ?? 10,
    }));

  return {
    grossRevenueKobo,
    netSalesKobo,
    totalOrders,
    averageOrderValueKobo,
    unitsSold,
    activeCustomers,
    repeatCustomerPercent,
    pendingDispatchCount,
    paystackTotalKobo,
    opayTotalKobo,
    fulfillmentCounts,
    recentOrders,
    topProducts,
    lowStockProducts,
    totalActiveProducts: productRows.filter((p) => p.isPublished).length,
    recentAuditLogs: recentLogs.map((l) => ({
      action: `${l.action} (${l.resourceType})`,
      createdAt: l.createdAt,
    })),
  };
}
