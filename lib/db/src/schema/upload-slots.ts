import { pgTable, text, timestamp } from "drizzle-orm/pg-core";

export const uploadSlotsTable = pgTable("upload_slots", {
  id: text("id").primaryKey(),
  ownerSub: text("owner_sub").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type UploadSlot = typeof uploadSlotsTable.$inferSelect;
