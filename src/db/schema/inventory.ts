import {
  pgTable,
  text,
  timestamp,
  integer,
  uuid,
  pgEnum,
} from "drizzle-orm/pg-core";
import { products, productVariants } from "./catalogue";
import { users } from "./auth";

export const movementTypeEnum = pgEnum("inventory_movement_type", [
  "RESTOCK",
  "SALE",
  "RESERVATION",
  "RESERVATION_RELEASE",
  "RETURN",
  "MANUAL_ADJUSTMENT",
  "DAMAGED_OR_LOST",
]);

export const reservationStatusEnum = pgEnum("stock_reservation_status", [
  "ACTIVE",
  "COMMITTED",
  "RELEASED",
  "EXPIRED",
]);

export const inventory = pgTable("inventory", {
  id: uuid("id").primaryKey().defaultRandom(),
  productId: uuid("product_id")
    .notNull()
    .references(() => products.id, { onDelete: "cascade" }),
  variantId: uuid("variant_id").references(() => productVariants.id, {
    onDelete: "cascade",
  }),
  physicalStock: integer("physical_stock").default(0).notNull(),
  availableQuantity: integer("available_quantity").default(0).notNull(),
  reservedQuantity: integer("reserved_quantity").default(0).notNull(),
  soldQuantity: integer("sold_quantity").default(0).notNull(),
  returnedQuantity: integer("returned_quantity").default(0).notNull(),
  lowStockThreshold: integer("low_stock_threshold").default(5).notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
    .defaultNow()
    .notNull(),
});

export const inventoryMovements = pgTable("inventory_movements", {
  id: uuid("id").primaryKey().defaultRandom(),
  productId: uuid("product_id")
    .notNull()
    .references(() => products.id, { onDelete: "cascade" }),
  variantId: uuid("variant_id").references(() => productVariants.id, {
    onDelete: "set null",
  }),
  movementType: movementTypeEnum("movement_type").notNull(),
  quantityChange: integer("quantity_change").notNull(),
  previousStock: integer("previous_stock").notNull(),
  newStock: integer("new_stock").notNull(),
  reason: text("reason").notNull(),
  referenceId: text("reference_id"), // e.g. orderId, purchaseOrder, checkoutSessionId
  adjustedBy: text("adjusted_by").references(() => users.id, {
    onDelete: "set null",
  }),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
    .defaultNow()
    .notNull(),
});

export const stockReservations = pgTable("stock_reservations", {
  id: uuid("id").primaryKey().defaultRandom(),
  checkoutSessionId: text("checkout_session_id").notNull(),
  orderId: text("order_id"),
  productId: uuid("product_id")
    .notNull()
    .references(() => products.id, { onDelete: "cascade" }),
  variantId: uuid("variant_id").references(() => productVariants.id, {
    onDelete: "cascade",
  }),
  quantity: integer("quantity").notNull(),
  status: reservationStatusEnum("status").default("ACTIVE").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true, mode: "date" }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
    .defaultNow()
    .notNull(),
});
