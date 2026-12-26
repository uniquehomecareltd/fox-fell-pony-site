import { pgTable, serial, text, integer, numeric, date, timestamp } from "drizzle-orm/pg-core";
import { ridersTable } from "./riders";
import { poniesTable } from "./ponies";

export const bridlewaysTable = pgTable("bridleways", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  distanceKm: numeric("distance_km").notNull(),
  terrain: text("terrain").notNull().$type<"moorland" | "woodland" | "lane" | "mixed" | "riverside">(),
  difficulty: text("difficulty").notNull().$type<"easy" | "moderate" | "challenging">(),
  description: text("description"),
  startLocation: text("start_location"),
  notes: text("notes"),
});

export const bridlewayRidesTable = pgTable("bridleway_rides", {
  id: serial("id").primaryKey(),
  bridlewayId: integer("bridleway_id").notNull().references(() => bridlewaysTable.id, { onDelete: "cascade" }),
  ponyId: integer("pony_id").notNull().references(() => poniesTable.id, { onDelete: "cascade" }),
  riderId: integer("rider_id").references(() => ridersTable.id, { onDelete: "set null" }),
  date: date("date").notNull(),
  conditions: text("conditions").$type<"excellent" | "good" | "fair" | "poor">(),
  durationMinutes: integer("duration_minutes"),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type Bridleway = typeof bridlewaysTable.$inferSelect;
export type BridlewayRide = typeof bridlewayRidesTable.$inferSelect;
