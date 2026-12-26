import { pgTable, serial, integer, text, date, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { ridersTable } from "./riders";
import { poniesTable } from "./ponies";

export const activityTypeEnum = ["Hacking", "Schooling", "Lunging", "Groundwork", "Trail Ride", "Competition Prep"] as const;
export type ActivityType = typeof activityTypeEnum[number];

export const activitiesTable = pgTable("activities", {
  id: serial("id").primaryKey(),
  riderId: integer("rider_id").notNull().references(() => ridersTable.id, { onDelete: "cascade" }),
  ponyId: integer("pony_id").notNull().references(() => poniesTable.id, { onDelete: "cascade" }),
  date: date("date", { mode: "string" }).notNull(),
  activityType: text("activity_type").notNull().$type<ActivityType>(),
  durationMinutes: integer("duration_minutes"),
  notes: text("notes"),
  videoUrl: text("video_url"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertActivitySchema = createInsertSchema(activitiesTable).omit({ id: true, createdAt: true });
export type InsertActivity = z.infer<typeof insertActivitySchema>;
export type Activity = typeof activitiesTable.$inferSelect;
