const STORAGE_VIDEO_PATH =
  /^\/api\/storage\/objects\/uploads\/[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function sanitizeVideoUrl(value: unknown): string | null {
  if (value == null || value === "") return null;
  const raw = String(value).trim();
  if (raw === "") return null;
  if (STORAGE_VIDEO_PATH.test(raw)) return raw;
  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    throw Object.assign(new Error("Invalid video URL"), { status: 400 });
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw Object.assign(new Error("Video URL must use http or https"), { status: 400 });
  }
  return parsed.toString();
}
