import { neon, neonConfig } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";
import * as relations from "./relations";

const connectionString =
  process.env.DATABASE_URL ||
  "postgres://postgres:postgres@localhost:5432/kemcare";

// Neon serverless configuration
const sql = neon(connectionString);

export const db = drizzle(sql, {
  schema: {
    ...schema,
    ...relations,
  },
});

export type Database = typeof db;
