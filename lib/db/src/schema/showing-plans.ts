import { pgTable, serial, text, integer, date, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { ridersTable } from "./riders";
import { poniesTable } from "./ponies";

export const showingPlansTable = pgTable("showing_plans", {
  id: serial("id").primaryKey(),
  riderId: integer("rider_id").notNull().references(() => ridersTable.id, { onDelete: "cascade" }),
  ponyId: integer("pony_id").notNull().references(() => poniesTable.id, { onDelete: "cascade" }),
  targetShow: text("target_show").notNull(),
  className: text("class_name").notNull(),
  category: text("category").notNull().$type<"mountain_moorland" | "working_hunter" | "hack" | "in_hand" | "lead_rein" | "open">(),
  targetDate: date("target_date"),
  goals: text("goals"),
  status: text("status").notNull().default("planned").$type<"planned" | "entered" | "completed">(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertShowingPlanSchema = createInsertSchema(showingPlansTable).omit({ id: true, createdAt: true });
export type InsertShowingPlan = z.infer<typeof insertShowingPlanSchema>;
export type ShowingPlan = typeof showingPlansTable.$inferSelect;
