/**
 * Typography + domain styling helpers shared across screens.
 */

export const fonts = {
  serif: "Fraunces_600SemiBold",
  serifBold: "Fraunces_700Bold",
  serifMedium: "Fraunces_500Medium",
  sans: "DMSans_400Regular",
  sansMedium: "DMSans_500Medium",
  sansSemibold: "DMSans_600SemiBold",
  sansBold: "DMSans_700Bold",
} as const;

export const ACTIVITY_TYPES = [
  "Hacking",
  "Schooling",
  "Lunging",
  "Groundwork",
  "Trail Ride",
  "Competition Prep",
] as const;

export type ActivityType = (typeof ACTIVITY_TYPES)[number];

/** Distinct accent color per activity type (matches the web diary dots). */
export function activityColor(type: string): string {
  switch (type) {
    case "Hacking":
      return "#3f7d52";
    case "Schooling":
      return "#2f6f8f";
    case "Lunging":
      return "#c37b22";
    case "Groundwork":
      return "#8a6d3b";
    case "Trail Ride":
      return "#1a2a21";
    case "Competition Prep":
      return "#b14a6a";
    default:
      return "#5c7065";
  }
}

export function levelColor(level: string): string {
  switch (level) {
    case "beginner":
      return "#3f7d52";
    case "intermediate":
      return "#c37b22";
    case "advanced":
      return "#b14a6a";
    default:
      return "#5c7065";
  }
}

export function statusColor(status: string): string {
  switch (status) {
    case "upcoming":
      return "#c37b22";
    case "completed":
      return "#3f7d52";
    case "cancelled":
      return "#b82e2e";
    default:
      return "#5c7065";
  }
}

/** Add an alpha channel to a 6-digit hex color. */
export function withAlpha(hex: string, alpha: number): string {
  const a = Math.round(Math.min(1, Math.max(0, alpha)) * 255)
    .toString(16)
    .padStart(2, "0");
  return `${hex}${a}`;
}

export function capitalize(s: string): string {
  return s.length ? s[0].toUpperCase() + s.slice(1) : s;
}

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const MONTHS_SHORT = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];
export const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** Local YYYY-MM-DD (avoids UTC shifting from toISOString). */
export function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** Parse a YYYY-MM-DD string as a local date. */
export function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}

export function formatShortDate(iso: string): string {
  const d = parseISODate(iso);
  return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`;
}

export function formatLongDate(iso: string): string {
  const d = parseISODate(iso);
  return `${WEEKDAYS[(d.getDay() + 6) % 7]}, ${d.getDate()} ${MONTHS_SHORT[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatMonthYear(year: number, month: number): string {
  return `${MONTHS[month]} ${year}`;
}

export function relativeDayLabel(iso: string): string {
  const today = toISODate(new Date());
  const yest = toISODate(new Date(Date.now() - 86400000));
  const tom = toISODate(new Date(Date.now() + 86400000));
  if (iso === today) return "Today";
  if (iso === yest) return "Yesterday";
  if (iso === tom) return "Tomorrow";
  return formatShortDate(iso);
}

/** Returns a 6x7 grid (42 cells) of dates for the month view, Monday-first. */
export function monthGrid(year: number, month: number): (Date | null)[] {
  const first = new Date(year, month, 1);
  const startOffset = (first.getDay() + 6) % 7; // Mon = 0
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (Date | null)[] = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}
