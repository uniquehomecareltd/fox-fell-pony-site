import { customType, integer, pgTable, text, timestamp } from "drizzle-orm/pg-core";

const bytea = customType<{ data: Buffer; driverData: Buffer }>({
  dataType() {
    return "bytea";
  },
});

export const uploadedObjectsTable = pgTable("uploaded_objects", {
  id: text("id").primaryKey(),
  objectPath: text("object_path").notNull().unique(),
  contentType: text("content_type").notNull(),
  byteSize: integer("byte_size").notNull(),
  data: bytea("data").notNull(),
  ownerSub: text("owner_sub"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type UploadedObject = typeof uploadedObjectsTable.$inferSelect;
