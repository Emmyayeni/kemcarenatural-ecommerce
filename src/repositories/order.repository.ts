import { eq, desc } from "drizzle-orm";
import { db } from "@/db";
import { orders } from "@/db/schema";

export async function getOrdersByUserId(userId: string) {
  return db.query.orders.findMany({
    where: eq(orders.userId, userId),
    with: {
      items: true,
      payments: true,
    },
    orderBy: [desc(orders.placedAt)],
  });
}

export async function getOrderByNumber(orderNumber: string) {
  return db.query.orders.findFirst({
    where: eq(orders.orderNumber, orderNumber),
    with: {
      items: true,
      payments: true,
      statusHistory: {
        orderBy: (history, { desc }) => [desc(history.createdAt)],
      },
    },
  });
}

export async function getRecentOrders(limit = 10) {
  return db.query.orders.findMany({
    with: {
      items: true,
    },
    orderBy: [desc(orders.placedAt)],
    limit,
  });
}
