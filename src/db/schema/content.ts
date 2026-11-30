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
import { users } from "./auth";

export const articleStatusEnum = pgEnum("article_status", [
  "DRAFT",
  "PUBLISHED",
  "SCHEDULED",
  "ARCHIVED",
]);

export const articleCategories = pgTable("article_categories", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  description: text("description"),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
    .defaultNow()
    .notNull(),
});

export const articles = pgTable("articles", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  excerpt: text("excerpt"),
  content: text("content").notNull(), // Markdown or rich structured HTML
  contentJson: jsonb("content_json"), // Structured blocks for editor autosave
  featuredImage: text("featured_image"),
  authorId: text("author_id")
    .notNull()
    .references(() => users.id, { onDelete: "restrict" }),
  categoryId: uuid("category_id").references(() => articleCategories.id, {
    onDelete: "set null",
  }),
  status: articleStatusEnum("status").default("DRAFT").notNull(),
  publishedAt: timestamp("published_at", { withTimezone: true, mode: "date" }),
  scheduledFor: timestamp("scheduled_for", {
    withTimezone: true,
    mode: "date",
  }),
  readingTimeMinutes: integer("reading_time_minutes").default(3).notNull(),
  viewsCount: integer("views_count").default(0).notNull(),
  metaTitle: text("meta_title"),
  metaDescription: text("meta_description"),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
    .defaultNow()
    .notNull(),
});

export const articleRevisions = pgTable("article_revisions", {
  id: uuid("id").primaryKey().defaultRandom(),
  articleId: uuid("article_id")
    .notNull()
    .references(() => articles.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  content: text("content").notNull(),
  contentJson: jsonb("content_json"),
  revisionNotes: text("revision_notes"),
  savedBy: text("saved_by").references(() => users.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
    .defaultNow()
    .notNull(),
});

export const articleTags = pgTable("article_tags", {
  id: uuid("id").primaryKey().defaultRandom(),
  articleId: uuid("article_id")
    .notNull()
    .references(() => articles.id, { onDelete: "cascade" }),
  tag: varchar("tag", { length: 50 }).notNull(),
});

export const articleViews = pgTable("article_views", {
  id: uuid("id").primaryKey().defaultRandom(),
  articleId: uuid("article_id")
    .notNull()
    .references(() => articles.id, { onDelete: "cascade" }),
  ipHash: text("ip_hash"),
  viewedAt: timestamp("viewed_at", { withTimezone: true, mode: "date" })
    .defaultNow()
    .notNull(),
});
