export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
export const MAX_VIDEO_BYTES = 25 * 1024 * 1024;
export const MAX_UPLOAD_BYTES = MAX_VIDEO_BYTES;
export const MAX_STORED_BYTES = 200 * 1024 * 1024;
export const MAX_STORED_OBJECTS = 200;
export const MAX_VIEWER_STORED_BYTES = 50 * 1024 * 1024;
export const MAX_VIEWER_STORED_OBJECTS = 50;
export const UPLOAD_WINDOW_MS = 10 * 60 * 1000;
export const MAX_UPLOADS_PER_WINDOW = 30;

const ALLOWED_DECLARED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
  "video/mp4",
  "video/webm",
  "video/quicktime",
  "application/octet-stream",
]);

export type SafeMediaType =
  | "image/jpeg"
  | "image/png"
  | "image/gif"
  | "image/webp"
  | "video/mp4"
  | "video/webm"
  | "video/quicktime";

export function isAllowedDeclaredType(contentType: string): boolean {
  const normalized = contentType.split(";")[0]?.trim().toLowerCase() ?? "";
  return ALLOWED_DECLARED_TYPES.has(normalized);
}

export function sniffMediaType(data: Buffer): SafeMediaType | null {
  if (data.length >= 3 && data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) {
    return "image/jpeg";
  }
  if (
    data.length >= 8 &&
    data[0] === 0x89 &&
    data[1] === 0x50 &&
    data[2] === 0x4e &&
    data[3] === 0x47 &&
    data[4] === 0x0d &&
    data[5] === 0x0a &&
    data[6] === 0x1a &&
    data[7] === 0x0a
  ) {
    return "image/png";
  }
  if (
    data.length >= 6 &&
    data.subarray(0, 6).toString("ascii") === "GIF87a"
  ) {
    return "image/gif";
  }
  if (
    data.length >= 6 &&
    data.subarray(0, 6).toString("ascii") === "GIF89a"
  ) {
    return "image/gif";
  }
  if (
    data.length >= 12 &&
    data.subarray(0, 4).toString("ascii") === "RIFF" &&
    data.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp";
  }
  if (data.length >= 4 && data[0] === 0x1a && data[1] === 0x45 && data[2] === 0xdf && data[3] === 0xa3) {
    return "video/webm";
  }
  if (data.length >= 12 && data.subarray(4, 8).toString("ascii") === "ftyp") {
    const brand = data.subarray(8, 12).toString("ascii");
    if (brand.startsWith("qt")) return "video/quicktime";
    return "video/mp4";
  }
  return null;
}

export function maxBytesForType(contentType: SafeMediaType): number {
  return contentType.startsWith("image/") ? MAX_IMAGE_BYTES : MAX_VIDEO_BYTES;
}

const uploadHits = new Map<string, number[]>();

export function consumeUploadQuota(viewerKey: string): boolean {
  const now = Date.now();
  const recent = (uploadHits.get(viewerKey) ?? []).filter((ts) => now - ts < UPLOAD_WINDOW_MS);
  if (recent.length >= MAX_UPLOADS_PER_WINDOW) {
    uploadHits.set(viewerKey, recent);
    return false;
  }
  recent.push(now);
  uploadHits.set(viewerKey, recent);
  return true;
}
