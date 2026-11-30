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

export const outboxStatusEnum = pgEnum("outbox_status", [
  "PENDING",
  "PROCESSING",
  "COMPLETED",
  "FAILED",
]);

export const discountTypeEnum = pgEnum("discount_type", [
  "PERCENTAGE",
  "FIXED_AMOUNT",
]);

export const outboxEvents = pgTable("outbox_events", {
  id: uuid("id").primaryKey().defaultRandom(),
  eventType: text("event_type").notNull(),
  payload: jsonb("payload").notNull(),
  status: outboxStatusEnum("status").default("PENDING").notNull(),
  attempts: integer("attempts").default(0).notNull(),
  error: text("error"),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
    .defaultNow()
    .notNull(),
  processedAt: timestamp("processed_at", { withTimezone: true, mode: "date" }),
});

export const notifications = pgTable("notifications", {
  id: uuid("id").primaryKey().defaultRandom(),
  recipientId: text("recipient_id").references(() => users.id, {
    onDelete: "set null",
  }),
  recipientEmail: text("recipient_email").notNull(),
  title: text("title").notNull(),
  body: text("body").notNull(),
  channel: varchar("channel", { length: 20 }).default("EMAIL").notNull(),
  status: text("status").default("PENDING").notNull(),
  errorDetails: text("error_details"),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
    .defaultNow()
    .notNull(),
  sentAt: timestamp("sent_at", { withTimezone: true, mode: "date" }),
});

export const emailDeliveryLogs = pgTable("email_delivery_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  notificationId: uuid("notification_id").references(() => notifications.id, {
    onDelete: "cascade",
  }),
  recipientEmail: text("recipient_email").notNull(),
  subject: text("subject").notNull(),
  template: text("template"),
  provider: text("provider").default("RESEND").notNull(),
  providerMessageId: text("provider_message_id"),
  status: text("status").default("SENT").notNull(), // SENT, BOUNCED, DELIVERED, FAILED
  error: text("error"),
  sentAt: timestamp("sent_at", { withTimezone: true, mode: "date" })
    .defaultNow()
    .notNull(),
});

export const auditLogs = pgTable("audit_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  actorId: text("actor_id").references(() => users.id, {
    onDelete: "set null",
  }),
  action: text("action").notNull(), // e.g. "inventory.adjust", "product.update"
  resourceType: text("resource_type").notNull(),
  resourceId: text("resource_id").notNull(),
  details: jsonb("details"),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
    .defaultNow()
    .notNull(),
});

export const storeSettings = pgTable("store_settings", {
  id: uuid("id").primaryKey().defaultRandom(),
  key: varchar("key", { length: 100 }).notNull().unique(),
  value: jsonb("value").notNull(),
  description: text("description"),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
    .defaultNow()
    .notNull(),
});

export const newsletterSubscribers = pgTable("newsletter_subscribers", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  status: varchar("status", { length: 20 }).default("SUBSCRIBED").notNull(),
  source: text("source").default("FOOTER_FORM").notNull(),
  subscribedAt: timestamp("subscribed_at", {
    withTimezone: true,
    mode: "date",
  })
    .defaultNow()
    .notNull(),
  unsubscribedAt: timestamp("unsubscribed_at", {
    withTimezone: true,
    mode: "date",
  }),
});

export const promotions = pgTable("promotions", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  code: varchar("code", { length: 50 }).notNull().unique(),
  description: text("description"),
  discountType: discountTypeEnum("discount_type").notNull(),
  discountValue: integer("discount_value").notNull(), // e.g., 10 for 10% or 100000 for ₦1,000
  minimumOrderAmount: integer("minimum_order_amount").default(0).notNull(),
  maximumDiscountAmount: integer("maximum_discount_amount"),
  usageLimit: integer("usage_limit"),
  usageCount: integer("usage_count").default(0).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  startDate: timestamp("start_date", { withTimezone: true, mode: "date" }),
  endDate: timestamp("end_date", { withTimezone: true, mode: "date" }),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
    .defaultNow()
    .notNull(),
});
