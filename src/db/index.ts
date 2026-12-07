import { neon } from "@neondatabase/serverless";
import { drizzle as drizzleHttp } from "drizzle-orm/neon-http";
import { drizzle as drizzleServerless } from "drizzle-orm/neon-serverless";
import * as schema from "./schema";
import * as relations from "./relations";

const connectionString =
  process.env.DATABASE_URL ||
  "postgres://postgres:postgres@localhost:5432/kemcare";

const drizzleSchema = {
  ...schema,
  ...relations,
};

export const db = drizzleHttp(neon(connectionString), {
  schema: drizzleSchema,
});

export const transactionDb = drizzleServerless(connectionString, {
  schema: drizzleSchema,
});

export type Database = typeof db;
