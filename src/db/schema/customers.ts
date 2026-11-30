import {
  pgTable,
  text,
  timestamp,
  integer,
  uuid,
  boolean,
  date,
} from "drizzle-orm/pg-core";
import { users } from "./auth";

export const customerProfiles = pgTable("customer_profiles", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id")
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: "cascade" }),
  alternatePhone: text("alternate_phone"),
  dateOfBirth: date("date_of_birth"),
  notes: text("notes"),
  marketingConsent: boolean("marketing_consent").default(false).notNull(),
  totalOrders: integer("total_orders").default(0).notNull(),
  lifetimeSpend: integer("lifetime_spend").default(0).notNull(), // minor units (kobo)
  lastPurchaseAt: timestamp("last_purchase_at", {
    withTimezone: true,
    mode: "date",
  }),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
    .defaultNow()
    .notNull(),
});

export const customerAddresses = pgTable("customer_addresses", {
  id: uuid("id").primaryKey().defaultRandom(),
  profileId: uuid("profile_id")
    .notNull()
    .references(() => customerProfiles.id, { onDelete: "cascade" }),
  label: text("label").default("Home").notNull(),
  recipientName: text("recipient_name").notNull(),
  recipientPhone: text("recipient_phone").notNull(),
  streetAddress: text("street_address").notNull(),
  city: text("city").notNull(),
  state: text("state").notNull(),
  postalCode: text("postal_code"),
  country: text("country").default("Nigeria").notNull(),
  deliveryInstructions: text("delivery_instructions"),
  isDefaultShipping: boolean("is_default_shipping").default(false).notNull(),
  isDefaultBilling: boolean("is_default_billing").default(false).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
    .defaultNow()
    .notNull(),
});
