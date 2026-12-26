import { pgTable, serial, integer, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const videoFeedbackEntityEnum = [
  "dressage_session",
  "showing_session",
  "activity",
  "schooling_plan",
] as const;
export type VideoFeedbackEntity = typeof videoFeedbackEntityEnum[number];

export const videoFeedbackTable = pgTable("video_feedback", {
  id: serial("id").primaryKey(),
  entityType: text("entity_type").notNull().$type<VideoFeedbackEntity>(),
  entityId: integer("entity_id").notNull(),
  comment: text("comment").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertVideoFeedbackSchema = createInsertSchema(videoFeedbackTable).omit({ id: true, createdAt: true });
export type InsertVideoFeedback = z.infer<typeof insertVideoFeedbackSchema>;
export type VideoFeedback = typeof videoFeedbackTable.$inferSelect;
