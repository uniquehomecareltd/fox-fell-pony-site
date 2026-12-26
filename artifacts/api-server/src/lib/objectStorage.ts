import { mkdir, readFile, writeFile, access } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { eq, sql } from "drizzle-orm";
import { db, uploadedObjectsTable, uploadSlotsTable } from "@workspace/db";
import {
  MAX_STORED_BYTES,
  MAX_STORED_OBJECTS,
  MAX_UPLOAD_BYTES,
  MAX_VIEWER_STORED_BYTES,
  MAX_VIEWER_STORED_OBJECTS,
  maxBytesForType,
  sniffMediaType,
  type SafeMediaType,
} from "./media";

const OBJECT_ID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export { MAX_UPLOAD_BYTES };

export class ObjectNotFoundError extends Error {
  constructor() {
    super("Object not found");
    this.name = "ObjectNotFoundError";
    Object.setPrototypeOf(this, ObjectNotFoundError.prototype);
  }
}

export function getUploadDir(): string {
  const configured = process.env.UPLOAD_DIR?.trim();
  if (configured) return path.resolve(configured);
  if ((process.env.CURSOR_APP_ID?.trim() ?? "") !== "") {
    return path.resolve("/tmp/uploads");
  }
  return path.resolve(process.cwd(), "uploads");
}

function uploadsRoot(): string {
  return path.join(getUploadDir(), "uploads");
}

function publicRoot(): string {
  return path.join(getUploadDir(), "public");
}

function assertObjectId(objectId: string): void {
  if (!OBJECT_ID_RE.test(objectId)) {
    throw new ObjectNotFoundError();
  }
}

function diskPathForId(objectId: string): string {
  assertObjectId(objectId);
  return path.join(uploadsRoot(), objectId);
}

function objectPathForId(objectId: string): string {
  return `/objects/uploads/${objectId}`;
}

function idFromObjectPath(objectPath: string): string {
  if (!objectPath.startsWith("/objects/uploads/")) {
    throw new ObjectNotFoundError();
  }
  const objectId = objectPath.slice("/objects/uploads/".length);
  if (!objectId || objectId.includes("/") || objectId.includes("..")) {
    throw new ObjectNotFoundError();
  }
  assertObjectId(objectId);
  return objectId;
}

async function fileExists(filePath: string): Promise<boolean> {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

export async function ensureUploadDirs(): Promise<void> {
  await mkdir(uploadsRoot(), { recursive: true });
  await mkdir(publicRoot(), { recursive: true });
}

export async function restoreUploadsFromDatabase(): Promise<void> {
  await ensureUploadDirs();
  const rows = await db
    .select({
      id: uploadedObjectsTable.id,
      data: uploadedObjectsTable.data,
    })
    .from(uploadedObjectsTable);

  for (const row of rows) {
    const dest = diskPathForId(row.id);
    if (!(await fileExists(dest))) {
      await writeFile(dest, row.data);
    }
  }
}

export class ObjectStorageService {
  async createUploadSlot(ownerSub: string): Promise<{ uploadPath: string; objectPath: string; objectId: string }> {
    const objectId = randomUUID();
    await db.insert(uploadSlotsTable).values({ id: objectId, ownerSub });
    return {
      objectId,
      objectPath: objectPathForId(objectId),
      uploadPath: `/api/storage/uploads/${objectId}`,
    };
  }

  async saveUploadedObject(options: {
    objectId: string;
    data: Buffer;
    contentType: string;
    ownerSub: string;
  }): Promise<string> {
    const { objectId, data, ownerSub } = options;
    assertObjectId(objectId);

    const [slot] = await db
      .select()
      .from(uploadSlotsTable)
      .where(eq(uploadSlotsTable.id, objectId));
    if (!slot || slot.ownerSub !== ownerSub) {
      throw new ObjectNotFoundError();
    }
    if (data.byteLength === 0) {
      throw Object.assign(new Error("Empty upload"), { status: 400 });
    }
    if (data.byteLength > MAX_UPLOAD_BYTES) {
      throw Object.assign(new Error("File too large"), { status: 413 });
    }

    const sniffed = sniffMediaType(data);
    if (!sniffed) {
      throw Object.assign(new Error("Only image and video uploads are allowed"), { status: 415 });
    }
    if (data.byteLength > maxBytesForType(sniffed)) {
      throw Object.assign(new Error("File too large"), { status: 413 });
    }

    const [usage] = await db
      .select({
        objects: sql<number>`count(*)::int`,
        bytes: sql<number>`coalesce(sum(${uploadedObjectsTable.byteSize}), 0)::int`,
      })
      .from(uploadedObjectsTable);
    if ((usage?.objects ?? 0) >= MAX_STORED_OBJECTS || (usage?.bytes ?? 0) + data.byteLength > MAX_STORED_BYTES) {
      throw Object.assign(new Error("Upload storage quota exceeded"), { status: 413 });
    }

    const [viewerUsage] = await db
      .select({
        objects: sql<number>`count(*)::int`,
        bytes: sql<number>`coalesce(sum(${uploadedObjectsTable.byteSize}), 0)::int`,
      })
      .from(uploadedObjectsTable)
      .where(eq(uploadedObjectsTable.ownerSub, ownerSub));
    if (
      (viewerUsage?.objects ?? 0) >= MAX_VIEWER_STORED_OBJECTS ||
      (viewerUsage?.bytes ?? 0) + data.byteLength > MAX_VIEWER_STORED_BYTES
    ) {
      throw Object.assign(new Error("Upload storage quota exceeded"), { status: 413 });
    }

    await ensureUploadDirs();
    const dest = diskPathForId(objectId);
    await writeFile(dest, data);

    const objectPath = objectPathForId(objectId);
    await db
      .insert(uploadedObjectsTable)
      .values({
        id: objectId,
        objectPath,
        contentType: sniffed,
        byteSize: data.byteLength,
        data,
        ownerSub,
      })
      .onConflictDoUpdate({
        target: uploadedObjectsTable.id,
        set: {
          objectPath,
          contentType: sniffed,
          byteSize: data.byteLength,
          data,
          ownerSub,
        },
      });

    await db.delete(uploadSlotsTable).where(eq(uploadSlotsTable.id, objectId));

    return objectPath;
  }

  async getObjectEntity(objectPath: string): Promise<{
    data: Buffer;
    contentType: SafeMediaType | "application/octet-stream";
    byteSize: number;
    safeInline: boolean;
  }> {
    const objectId = idFromObjectPath(objectPath);
    const dest = diskPathForId(objectId);

    const [row] = await db
      .select()
      .from(uploadedObjectsTable)
      .where(eq(uploadedObjectsTable.id, objectId));

    if (!row) {
      throw new ObjectNotFoundError();
    }

    if (!(await fileExists(dest))) {
      await ensureUploadDirs();
      await writeFile(dest, row.data);
    }

    const data = await readFile(dest);
    const sniffed = sniffMediaType(data);
    return {
      data,
      contentType: sniffed ?? "application/octet-stream",
      byteSize: row.byteSize,
      safeInline: sniffed != null,
    };
  }

  async getPublicObject(filePath: string): Promise<{
    data: Buffer;
    contentType: string;
  } | null> {
    const normalized = filePath.replace(/^\/+/, "");
    if (!normalized || normalized.includes("..") || path.isAbsolute(normalized)) {
      return null;
    }
    const dest = path.join(publicRoot(), normalized);
    if (!dest.startsWith(publicRoot())) {
      return null;
    }
    if (!(await fileExists(dest))) {
      return null;
    }
    const data = await readFile(dest);
    return { data, contentType: "application/octet-stream" };
  }

  normalizeObjectEntityPath(rawPath: string): string {
    if (rawPath.startsWith("/objects/")) return rawPath;
    if (rawPath.startsWith("/api/storage/objects/")) {
      return rawPath.slice("/api/storage".length);
    }
    return rawPath;
  }
}
