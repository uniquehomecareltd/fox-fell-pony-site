import { pgTable, serial, text, integer, date, numeric, timestamp, boolean } from "drizzle-orm/pg-core";
import { ridersTable } from "./riders";
import { poniesTable } from "./ponies";

export const showsTable = pgTable("shows", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  venue: text("venue").notNull(),
  date: date("date").notNull(),
  type: text("type").notNull().default("local").$type<"local" | "county" | "national">(),
  isNcpaQualifier: boolean("is_ncpa_qualifier").notNull().default(false),
  distanceMiles: numeric("distance_miles"),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const showingSessionsTable = pgTable("showing_sessions", {
  id: serial("id").primaryKey(),
  ponyId: integer("pony_id").notNull().references(() => poniesTable.id, { onDelete: "cascade" }),
  riderId: integer("rider_id").references(() => ridersTable.id, { onDelete: "set null" }),
  showId: integer("show_id").references(() => showsTable.id, { onDelete: "set null" }),
  className: text("class_name").notNull(),
  category: text("category").notNull().$type<"mountain_moorland" | "working_hunter" | "hack" | "in_hand" | "lead_rein" | "open">(),
  date: date("date").notNull(),
  placement: integer("placement"),
  notes: text("notes"),
  judgeFeedback: text("judge_feedback"),
  videoUrl: text("video_url"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type Show = typeof showsTable.$inferSelect;
export type ShowingSession = typeof showingSessionsTable.$inferSelect;
