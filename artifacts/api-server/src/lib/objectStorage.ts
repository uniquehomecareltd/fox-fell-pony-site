import { mkdir, readFile, writeFile, access } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { db, uploadedObjectsTable } from "@workspace/db";

const OBJECT_ID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const MAX_UPLOAD_BYTES = 50 * 1024 * 1024;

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
  async createUploadSlot(): Promise<{ uploadPath: string; objectPath: string; objectId: string }> {
    const objectId = randomUUID();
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
  }): Promise<string> {
    const { objectId, data, contentType } = options;
    assertObjectId(objectId);
    if (data.byteLength === 0) {
      throw Object.assign(new Error("Empty upload"), { status: 400 });
    }
    if (data.byteLength > MAX_UPLOAD_BYTES) {
      throw Object.assign(new Error("File too large"), { status: 413 });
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
        contentType: contentType || "application/octet-stream",
        byteSize: data.byteLength,
        data,
      })
      .onConflictDoUpdate({
        target: uploadedObjectsTable.id,
        set: {
          objectPath,
          contentType: contentType || "application/octet-stream",
          byteSize: data.byteLength,
          data,
        },
      });

    return objectPath;
  }

  async getObjectEntity(objectPath: string): Promise<{
    data: Buffer;
    contentType: string;
    byteSize: number;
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
    return {
      data,
      contentType: row.contentType,
      byteSize: row.byteSize,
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
