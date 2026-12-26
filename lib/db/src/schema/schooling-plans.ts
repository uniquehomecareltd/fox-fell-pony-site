import { pgTable, serial, integer, text, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { ridersTable } from "./riders";
import { poniesTable } from "./ponies";

export const schoolingPlansTable = pgTable("schooling_plans", {
  id: serial("id").primaryKey(),
  riderId: integer("rider_id").notNull().references(() => ridersTable.id, { onDelete: "cascade" }),
  ponyId: integer("pony_id").notNull().references(() => poniesTable.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  goals: text("goals"),
  videoUrl: text("video_url"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const schoolingPlanItemsTable = pgTable("schooling_plan_items", {
  id: serial("id").primaryKey(),
  planId: integer("plan_id").notNull().references(() => schoolingPlansTable.id, { onDelete: "cascade" }),
  description: text("description").notNull(),
  isComplete: boolean("is_complete").notNull().default(false),
  completedAt: timestamp("completed_at", { withTimezone: true }),
});

export const insertSchoolingPlanSchema = createInsertSchema(schoolingPlansTable).omit({ id: true, createdAt: true });
export type InsertSchoolingPlan = z.infer<typeof insertSchoolingPlanSchema>;
export type SchoolingPlan = typeof schoolingPlansTable.$inferSelect;

export const insertSchoolingPlanItemSchema = createInsertSchema(schoolingPlanItemsTable).omit({ id: true });
export type InsertSchoolingPlanItem = z.infer<typeof insertSchoolingPlanItemSchema>;
export type SchoolingPlanItem = typeof schoolingPlanItemsTable.$inferSelect;
