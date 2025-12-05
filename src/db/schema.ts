import { int, sqliteTable, text, real } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

// Users table with balance and customization
export const users = sqliteTable("users", {
  id: int().primaryKey({ autoIncrement: true }),
  username: text().notNull().unique(),
  passwordHash: text().notNull(),
  balance: int().notNull().default(100), // Starting fox-tokens
  gloves: text().default("default"),
  cap: text().default("default"),
  shirt: text().default("default"),
  createdAt: int().default(sql`(unixepoch())`),
});

// Sessions table
export const sessions = sqliteTable("sessions", {
  id: text().primaryKey(),
  userId: int().notNull().references(() => users.id),
  expiresAt: int().notNull(),
});

// Game history
export const games = sqliteTable("games", {
  id: int().primaryKey({ autoIncrement: true }),
  userId: int().notNull().references(() => users.id),
  betAmount: int().notNull(),
  multiplier: real(),
  won: int().notNull(), // 0 or 1
  payout: int().notNull(),
  hunterStep: int().notNull(),
  exitStep: int(),
  createdAt: int().default(sql`(unixepoch())`),
});
