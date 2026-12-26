import { pgTable, serial, integer, text, date, numeric, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { ridersTable } from "./riders";
import { poniesTable } from "./ponies";

export const bookingsTable = pgTable("bookings", {
  id: serial("id").primaryKey(),
  riderId: integer("rider_id").notNull().references(() => ridersTable.id, { onDelete: "cascade" }),
  ponyId: integer("pony_id").notNull().references(() => poniesTable.id, { onDelete: "cascade" }),
  date: date("date").notNull(),
  timeSlot: text("time_slot").notNull(),
  durationMinutes: integer("duration_minutes").notNull(),
  status: text("status").notNull().default("upcoming").$type<"upcoming" | "completed" | "cancelled">(),
  priceGbp: numeric("price_gbp").notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertBookingSchema = createInsertSchema(bookingsTable).omit({ id: true, createdAt: true, priceGbp: true, status: true });
export type InsertBooking = z.infer<typeof insertBookingSchema>;
export type Booking = typeof bookingsTable.$inferSelect;
