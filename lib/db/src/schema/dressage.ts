import { pgTable, serial, text, integer, numeric, date, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { ridersTable } from "./riders";
import { poniesTable } from "./ponies";

export const dressageTestsTable = pgTable("dressage_tests", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  level: text("level").notNull().$type<"preliminary" | "novice" | "elementary" | "medium" | "advanced">(),
  description: text("description"),
  totalMovements: integer("total_movements").notNull().default(20),
  maxScore: integer("max_score").notNull().default(200),
});

export const dressageSessionsTable = pgTable("dressage_sessions", {
  id: serial("id").primaryKey(),
  riderId: integer("rider_id").notNull().references(() => ridersTable.id, { onDelete: "cascade" }),
  ponyId: integer("pony_id").notNull().references(() => poniesTable.id, { onDelete: "cascade" }),
  testId: integer("test_id").notNull().references(() => dressageTestsTable.id, { onDelete: "cascade" }),
  date: date("date").notNull(),
  score: numeric("score").notNull(),
  maxScore: integer("max_score").notNull(),
  percentage: numeric("percentage").notNull(),
  judgeComments: text("judge_comments"),
  notes: text("notes"),
  videoUrl: text("video_url"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const dressageTestMovementsTable = pgTable("dressage_test_movements", {
  id: serial("id").primaryKey(),
  testId: integer("test_id").notNull().references(() => dressageTestsTable.id, { onDelete: "cascade" }),
  orderIndex: integer("order_index").notNull(),
  marker: text("marker").notNull(),
  instruction: text("instruction").notNull(),
  maxMarks: integer("max_marks").notNull().default(10),
  coefficient: integer("coefficient").notNull().default(1),
  directive: text("directive"),
}, (t) => [uniqueIndex("dressage_test_movements_test_order_idx").on(t.testId, t.orderIndex)]);

export type DressageTest = typeof dressageTestsTable.$inferSelect;
export type DressageSession = typeof dressageSessionsTable.$inferSelect;
export type DressageTestMovement = typeof dressageTestMovementsTable.$inferSelect;
