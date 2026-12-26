import { pgTable, serial, text, integer, boolean, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const poniesTable = pgTable("ponies", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  breed: text("breed").notNull(),
  age: integer("age").notNull(),
  color: text("color").notNull(),
  difficulty: text("difficulty").notNull().$type<"beginner" | "intermediate" | "advanced">(),
  isAvailable: boolean("is_available").notNull().default(true),
  imageUrl: text("image_url"),
  description: text("description"),
  heightHands: numeric("height_hands"),
  feedMorning: text("feed_morning"),
  feedEvening: text("feed_evening"),
  feedHay: text("feed_hay"),
  feedSupplements: text("feed_supplements"),
});

export const insertPonySchema = createInsertSchema(poniesTable).omit({ id: true });
export type InsertPony = z.infer<typeof insertPonySchema>;
export type Pony = typeof poniesTable.$inferSelect;
