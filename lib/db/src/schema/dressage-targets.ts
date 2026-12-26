import { pgTable, serial, text, integer, numeric, date, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { ridersTable } from "./riders";
import { poniesTable } from "./ponies";
import { dressageTestsTable } from "./dressage";

export const dressageTargetsTable = pgTable("dressage_targets", {
  id: serial("id").primaryKey(),
  riderId: integer("rider_id").notNull().references(() => ridersTable.id, { onDelete: "cascade" }),
  ponyId: integer("pony_id").notNull().references(() => poniesTable.id, { onDelete: "cascade" }),
  testId: integer("test_id").notNull().references(() => dressageTestsTable.id, { onDelete: "cascade" }),
  targetDate: date("target_date"),
  targetPercentage: numeric("target_percentage"),
  notes: text("notes"),
  status: text("status").notNull().default("working").$type<"working" | "achieved">(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertDressageTargetSchema = createInsertSchema(dressageTargetsTable).omit({ id: true, createdAt: true });
export type InsertDressageTarget = z.infer<typeof insertDressageTargetSchema>;
export type DressageTarget = typeof dressageTargetsTable.$inferSelect;
