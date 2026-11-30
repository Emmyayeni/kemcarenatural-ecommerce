import {
  pgTable,
  text,
  timestamp,
  integer,
  uuid,
  pgEnum,
  varchar,
  jsonb,
} from "drizzle-orm/pg-core";
import { orders } from "./orders";
import { users } from "./auth";

export const paymentProviderEnum = pgEnum("payment_provider", [
  "PAYSTACK",
  "OPAY",
]);

export const paymentStatusEnum = pgEnum("payment_status", [
  "INITIALIZED",
  "SUCCESS",
  "FAILED",
  "ABANDONED",
  "REVERSED",
]);

export const refundStatusEnum = pgEnum("refund_status", [
  "PENDING",
  "PROCESSED",
  "FAILED",
]);

export const payments = pgTable("payments", {
  id: uuid("id").primaryKey().defaultRandom(),
  orderId: uuid("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  provider: paymentProviderEnum("provider").default("PAYSTACK").notNull(),
  providerReference: varchar("provider_reference", { length: 255 })
    .notNull()
    .unique(),
  amount: integer("amount").notNull(), // minor units (Kobo)
  currency: varchar("currency", { length: 3 }).default("NGN").notNull(),
  status: paymentStatusEnum("status").default("INITIALIZED").notNull(),
  channel: text("channel"), // card, bank_transfer, ussd, opay_wallet, qr
  gatewayResponse: text("gateway_response"),
  metadata: jsonb("metadata"),
  paidAt: timestamp("paid_at", { withTimezone: true, mode: "date" }),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
    .defaultNow()
    .notNull(),
});

export const paymentEvents = pgTable("payment_events", {
  id: uuid("id").primaryKey().defaultRandom(),
  paymentId: uuid("payment_id").references(() => payments.id, {
    onDelete: "set null",
  }),
  provider: paymentProviderEnum("provider").default("PAYSTACK").notNull(),
  providerReference: text("provider_reference").notNull(),
  eventType: text("event_type").notNull(),
  eventHash: text("event_hash").notNull().unique(), // idempotency key
  payload: jsonb("payload").notNull(),
  processedAt: timestamp("processed_at", {
    withTimezone: true,
    mode: "date",
  }).defaultNow(),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
    .defaultNow()
    .notNull(),
});

export const refunds = pgTable("refunds", {
  id: uuid("id").primaryKey().defaultRandom(),
  orderId: uuid("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  paymentId: uuid("payment_id")
    .notNull()
    .references(() => payments.id, { onDelete: "cascade" }),
  amount: integer("amount").notNull(), // minor units
  reason: text("reason").notNull(),
  status: refundStatusEnum("status").default("PENDING").notNull(),
  providerRefundId: text("provider_refund_id"),
  processedBy: text("processed_by").references(() => users.id, {
    onDelete: "set null",
  }),
  processedAt: timestamp("processed_at", { withTimezone: true, mode: "date" }),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
    .defaultNow()
    .notNull(),
});
