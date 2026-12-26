import { pgTable, serial, text, integer, numeric, date, timestamp } from "drizzle-orm/pg-core";
import { poniesTable } from "./ponies";

export const healthRecordsTable = pgTable("health_records", {
  id: serial("id").primaryKey(),
  ponyId: integer("pony_id").notNull().references(() => poniesTable.id, { onDelete: "cascade" }),
  date: date("date").notNull(),
  type: text("type").notNull().$type<"vet" | "farrier" | "vaccination" | "worming" | "dental" | "weight_check" | "other">(),
  title: text("title").notNull(),
  description: text("description"),
  performedBy: text("performed_by"),
  nextDueDate: date("next_due_date"),
  weightKg: numeric("weight_kg"),
  conditionScore: integer("condition_score"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type HealthRecord = typeof healthRecordsTable.$inferSelect;
