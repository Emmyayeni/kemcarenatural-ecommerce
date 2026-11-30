import {
  pgTable,
  text,
  timestamp,
  integer,
  uuid,
  pgEnum,
  varchar,
  jsonb,
  boolean,
} from "drizzle-orm/pg-core";
import { users } from "./auth";
import { products, productVariants } from "./catalogue";

export const orderPaymentStatusEnum = pgEnum("order_payment_status", [
  "PENDING",
  "PAID",
  "FAILED",
  "REFUNDED",
  "PARTIALLY_REFUNDED",
]);

export const orderFulfilmentStatusEnum = pgEnum("order_fulfilment_status", [
  "UNFULFILLED",
  "PROCESSING",
  "READY_TO_SHIP",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "RETURNED",
]);

export const orders = pgTable("orders", {
  id: uuid("id").primaryKey().defaultRandom(),
  orderNumber: varchar("order_number", { length: 50 }).notNull().unique(),
  userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
  
  // Customer & Contact details
  customerEmail: text("customer_email").notNull(),
  customerPhone: text("customer_phone").notNull(),
  customerName: text("customer_name").notNull(),

  // Financial breakdown in minor units (Kobo)
  currency: varchar("currency", { length: 3 }).default("NGN").notNull(),
  subtotal: integer("subtotal").notNull(),
  discountAmount: integer("discount_amount").default(0).notNull(),
  deliveryFee: integer("delivery_fee").default(0).notNull(),
  totalAmount: integer("total_amount").notNull(),

  // Address Snapshots
  shippingAddress: jsonb("shipping_address").notNull(), // { street, city, state, postalCode, country, instructions }
  billingAddress: jsonb("billing_address"),

  // Delivery & Tracking
  deliveryMethod: text("delivery_method").default("STANDARD").notNull(),
  trackingNumber: text("tracking_number"),
  trackingUrl: text("tracking_url"),
  estimatedDeliveryDate: timestamp("estimated_delivery_date", {
    withTimezone: true,
    mode: "date",
  }),

  // State management
  paymentStatus: orderPaymentStatusEnum("payment_status")
    .default("PENDING")
    .notNull(),
  fulfilmentStatus: orderFulfilmentStatusEnum("fulfilment_status")
    .default("UNFULFILLED")
    .notNull(),

  // Source & Session references
  checkoutSessionId: text("checkout_session_id"),
  customerNotes: text("customer_notes"),

  placedAt: timestamp("placed_at", { withTimezone: true, mode: "date" })
    .defaultNow()
    .notNull(),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
    .defaultNow()
    .notNull(),
});

export const orderItems = pgTable("order_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  orderId: uuid("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  productId: uuid("product_id").references(() => products.id, {
    onDelete: "set null",
  }),
  variantId: uuid("variant_id").references(() => productVariants.id, {
    onDelete: "set null",
  }),

  // Immutable historical snapshots
  productNameSnapshot: text("product_name_snapshot").notNull(),
  variantNameSnapshot: text("variant_name_snapshot"),
  skuSnapshot: text("sku_snapshot").notNull(),
  imageUrlSnapshot: text("image_url_snapshot"),
  unitPriceSnapshot: integer("unit_price_snapshot").notNull(), // minor units
  quantity: integer("quantity").notNull(),
  lineTotal: integer("line_total").notNull(), // minor units

  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
    .defaultNow()
    .notNull(),
});

export const orderStatusHistory = pgTable("order_status_history", {
  id: uuid("id").primaryKey().defaultRandom(),
  orderId: uuid("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  type: text("type").notNull(), // 'PAYMENT', 'FULFILMENT', 'SYSTEM'
  previousStatus: text("previous_status"),
  newStatus: text("new_status").notNull(),
  comment: text("comment"),
  actorId: text("actor_id").references(() => users.id, {
    onDelete: "set null",
  }),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
    .defaultNow()
    .notNull(),
});

export const orderNotes = pgTable("order_notes", {
  id: uuid("id").primaryKey().defaultRandom(),
  orderId: uuid("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  authorId: text("author_id").references(() => users.id, {
    onDelete: "set null",
  }),
  note: text("note").notNull(),
  isInternal: boolean("is_internal").default(true).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
    .defaultNow()
    .notNull(),
});
