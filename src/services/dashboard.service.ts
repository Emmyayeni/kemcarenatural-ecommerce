import { db } from "@/db";
import {
  orders,
  orderItems,
  payments,
  users,
  products,
  productCategories,
  categories,
  inventory,
  auditLogs,
} from "@/db/schema";
import { desc, eq, sql } from "drizzle-orm";

export interface AdminDashboardStats {
  grossRevenueKobo: number;
  netSalesKobo: number;
  last30DaysRevenueKobo: number;
  last30DaysAovKobo: number;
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
  dailyRevenue: Array<{
    name: string;
    revenue: number; // Naira
  }>;
  regionalSales: Array<{
    state: string;
    percentage: number;
    orders: number;
    revenueKobo: number;
  }>;
  categorySales: Array<{
    name: string;
    share: number;
    units: number;
    amountKobo: number;
  }>;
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
    productCategoryRows,
    categoryRows,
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
        orderId: orderItems.orderId,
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
        productId: productCategories.productId,
        categoryId: productCategories.categoryId,
      })
      .from(productCategories),
    db
      .select({
        id: categories.id,
        name: categories.name,
      })
      .from(categories),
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

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const paidLast30 = paidOrders.filter(
    (o) => new Date(o.createdAt) >= thirtyDaysAgo
  );
  const last30DaysRevenueKobo = paidLast30.reduce(
    (s, o) => s + o.totalAmount,
    0
  );
  const last30DaysAovKobo =
    paidLast30.length > 0
      ? Math.round(last30DaysRevenueKobo / paidLast30.length)
      : 0;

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

  // Daily revenue for last 7 days (in Naira)
  const dayBuckets = new Map<string, number>();
  const dayLabels: string[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
    dayBuckets.set(key, 0);
    dayLabels.push(key);
    void label;
  }
  for (const o of paidOrders) {
    const key = new Date(o.createdAt).toISOString().slice(0, 10);
    if (dayBuckets.has(key)) {
      dayBuckets.set(key, (dayBuckets.get(key) ?? 0) + Math.round(o.totalAmount / 100));
    }
  }
  const dailyRevenue = dayLabels.map((key) => ({
    name: new Date(`${key}T00:00:00Z`).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    }),
    revenue: dayBuckets.get(key) ?? 0,
  }));

  // Regional sales by state
  const regionMap = new Map<string, { orders: number; revenueKobo: number }>();
  for (const o of allOrders) {
    const addr = (o.shippingAddress || {}) as { state?: string };
    const stateName = addr.state?.trim() || "Nigeria";
    const prev = regionMap.get(stateName) ?? { orders: 0, revenueKobo: 0 };
    regionMap.set(stateName, {
      orders: prev.orders + 1,
      revenueKobo:
        prev.revenueKobo + (o.paymentStatus === "PAID" ? o.totalAmount : 0),
    });
  }
  const regionalSales = Array.from(regionMap.entries())
    .map(([state, data]) => ({
      state,
      orders: data.orders,
      revenueKobo: data.revenueKobo,
      percentage:
        totalOrders > 0 ? Math.round((data.orders / totalOrders) * 100) : 0,
    }))
    .sort((a, b) => b.orders - a.orders)
    .slice(0, 5);

  // Category sales
  const catNameById = new Map(categoryRows.map((c) => [c.id, c.name]));
  const catByProductId = new Map<string, string>();
  for (const pc of productCategoryRows) {
    if (!catByProductId.has(pc.productId)) {
      const catName = catNameById.get(pc.categoryId);
      if (catName) catByProductId.set(pc.productId, catName);
    }
  }
  const catAgg = new Map<string, { units: number; amountKobo: number }>();
  for (const item of allOrderItems) {
    const catName =
      (item.productId && catByProductId.get(item.productId)) ||
      "Natural Wellness";
    const prev = catAgg.get(catName) ?? { units: 0, amountKobo: 0 };
    catAgg.set(catName, {
      units: prev.units + item.quantity,
      amountKobo: prev.amountKobo + item.lineTotal,
    });
  }
  const totalCatAmount = Array.from(catAgg.values()).reduce(
    (s, v) => s + v.amountKobo,
    0
  );
  const categorySales = Array.from(catAgg.entries())
    .map(([name, data]) => ({
      name,
      units: data.units,
      amountKobo: data.amountKobo,
      share:
        totalCatAmount > 0
          ? Math.round((data.amountKobo / totalCatAmount) * 100)
          : 0,
    }))
    .sort((a, b) => b.amountKobo - a.amountKobo);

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
    last30DaysRevenueKobo,
    last30DaysAovKobo,
    totalOrders,
    averageOrderValueKobo,
    unitsSold,
    activeCustomers,
    repeatCustomerPercent,
    pendingDispatchCount,
    paystackTotalKobo,
    opayTotalKobo,
    fulfillmentCounts,
    dailyRevenue,
    regionalSales,
    categorySales,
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
