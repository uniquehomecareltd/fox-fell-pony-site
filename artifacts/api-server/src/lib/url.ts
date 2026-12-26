export function sanitizeVideoUrl(value: unknown): string | null {
  if (value == null || value === "") return null;
  const raw = String(value).trim();
  if (raw === "") return null;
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
