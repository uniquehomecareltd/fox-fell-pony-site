import { pgTable, serial, text, date, timestamp } from "drizzle-orm/pg-core";

export const yardEventsTable = pgTable("yard_events", {
  id: serial("id").primaryKey(),
  date: date("date", { mode: "string" }).notNull(),
  coveredBy: text("covered_by").notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type YardEvent = typeof yardEventsTable.$inferSelect;
