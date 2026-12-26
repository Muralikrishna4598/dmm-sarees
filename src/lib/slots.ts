import type { SlotConfig } from "./backend/schema";

/**
 * SLOT RULES — one 30-minute window, one slot per order.
 *
 * A slot string looks like "10:00 – 10:30 AM" or "12:30 – 01:00 PM".
 * Long or grouped windows ("10:00 AM – 12:00 PM") are rejected everywhere:
 * the booking pickers, the admin slot editor and the slot check on the
 * order page all read these helpers.
 *
 * The grid itself is generated from `SlotConfig`, so the house can change its
 * opening hours, lunch break, working days and booking horizon from the
 * dashboard instead of editing strings by hand.
 */

export const SLOT_MINUTES = 30;

export const SLOT_HOURS_NOTE =
  "Mon–Sat, 10:00 am – 7:00 pm IST · closed 1–2 pm for lunch · no Sunday slots";

export const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

function parseClock(raw: string, fallbackMeridiem?: "AM" | "PM"): number | null {
  const match = raw.trim().match(/^(\d{1,2})[:.](\d{2})\s*(AM|PM)?$/i);
  if (!match) return null;
  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const meridiem = (match[3]?.toUpperCase() ?? fallbackMeridiem) as "AM" | "PM" | undefined;
  if (meridiem === "PM" && hours < 12) hours += 12;
  if (meridiem === "AM" && hours === 12) hours = 0;
  return hours * 60 + minutes;
}

function slotBounds(time: string): { start: number; end: number } | null {
  const parts = time
    .split(/[–—-]/)
    .map((part) => part.trim())
    .filter(Boolean);
  if (parts.length !== 2) return null;
  const meridiem = parts[1]!.match(/(AM|PM)/i)?.[1]?.toUpperCase() as "AM" | "PM" | undefined;
  const start = parseClock(parts[0]!, meridiem);
  const end = parseClock(parts[1]!, meridiem);
  if (start === null || end === null) return null;
  return { start, end: end > start ? end : end + 24 * 60 };
}

/** Length of a slot string in minutes, or null when it cannot be read. */
export function slotMinutes(time: string): number | null {
  const bounds = slotBounds(time);
  return bounds ? bounds.end - bounds.start : null;
}

/** True only for a single 30-minute window. */
export function isThirtyMinuteSlot(time: string): boolean {
  return slotMinutes(time) === SLOT_MINUTES;
}

/** Keep only single 30-minute windows, falling back when nothing is valid. */
export function thirtyMinuteSlots(times: string[], fallback: string[]): string[] {
  const valid = times.filter(isThirtyMinuteSlot);
  return valid.length > 0 ? valid : fallback.filter(isThirtyMinuteSlot);
}

/** Local start time of a slot on its date. */
export function slotStart(dateIso: string, time: string): Date | null {
  const bounds = slotBounds(time);
  if (!bounds) return null;
  const [year, month, day] = dateIso.split("-").map(Number);
  if (!year || !month || !day) return null;
  return new Date(year, month - 1, day, Math.floor(bounds.start / 60), bounds.start % 60, 0, 0);
}

/** A slot is done once its 30 minutes have run out. */
export function slotIsDone(slot: { date: string; time: string } | null | undefined): boolean {
  if (!slot) return false;
  const start = slotStart(slot.date, slot.time);
  if (!start) return false;
  return start.getTime() + SLOT_MINUTES * 60_000 <= Date.now();
}

/** Reschedule and cancel are only offered while the slot is still ahead. */
export function slotIsUpcoming(slot: { date: string; time: string } | null | undefined): boolean {
  if (!slot) return false;
  const start = slotStart(slot.date, slot.time);
  if (!start) return false;
  return start.getTime() > Date.now();
}

/**
 * The earliest window that has not started yet. Pickers default to this so a
 * buyer never books a slot that has already run.
 */
export function firstOpenSlot(
  days: { iso: string }[],
  times: string[],
): { date: string; time: string } | null {
  for (const day of days) {
    for (const time of times) {
      if (slotIsUpcoming({ date: day.iso, time })) return { date: day.iso, time };
    }
  }
  return null;
}

/* ------------------------------------------------------- grid generation */

function clockLabel(minutes: number): string {
  const hour24 = Math.floor(minutes / 60) % 24;
  const minute = minutes % 60;
  const meridiem = hour24 >= 12 ? "PM" : "AM";
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${String(hour12).padStart(2, "0")}:${String(minute).padStart(2, "0")} ${meridiem}`;
}

/**
 * Turn a slot config into the exact strings the booking picker shows.
 * Lunch and anything outside opening hours are skipped, so the grid can never
 * contain a window the house is closed for.
 */
export function buildSlotTimes(config: SlotConfig): string[] {
  const duration = Math.max(15, Math.min(120, Math.floor(config.durationMinutes) || 30));
  const open = Math.max(0, Math.min(23, Math.floor(config.startHour))) * 60;
  const close = Math.max(0, Math.min(24, Math.floor(config.endHour))) * 60;
  const lunchStart = Math.max(0, Math.min(24, Math.floor(config.lunchStartHour))) * 60;
  const lunchEnd = Math.max(0, Math.min(24, Math.floor(config.lunchEndHour))) * 60;
  const hasLunch = lunchEnd > lunchStart;

  const times: string[] = [];
  for (let start = open; start + duration <= close; start += duration) {
    const end = start + duration;
    if (hasLunch && start < lunchEnd && end > lunchStart) continue;
    times.push(`${clockLabel(start)} – ${clockLabel(end)}`);
  }
  return times;
}

/** The next `count` bookable dates, skipping days the house is closed. */
export function bookableDays(
  config: SlotConfig,
  count = 10,
  from = new Date(),
): Array<{ iso: string; label: string; weekday: string }> {
  const days: Array<{ iso: string; label: string; weekday: string }> = [];
  const cursor = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const working = config.workingDays.length > 0 ? config.workingDays : [1, 2, 3, 4, 5, 6];
  let guard = 0;
  while (days.length < count && guard < 90) {
    guard += 1;
    if (working.includes(cursor.getDay())) {
      const iso = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, "0")}-${String(
        cursor.getDate(),
      ).padStart(2, "0")}`;
      days.push({
        iso,
        label: cursor.toLocaleDateString("en-IN", { day: "2-digit", month: "short" }),
        weekday: DAY_LABELS[cursor.getDay()]!,
      });
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  return days;
}

/** Human summary of a slot config, used in the dashboard and on the order page. */
export function describeSlotConfig(config: SlotConfig): string {
  const days = config.workingDays
    .slice()
    .sort((a, b) => a - b)
    .map((day) => DAY_LABELS[day] ?? "")
    .filter(Boolean)
    .join("–");
  const open = clockLabel(Math.floor(config.startHour) * 60);
  const close = clockLabel(Math.floor(config.endHour) * 60);
  const lunch =
    config.lunchEndHour > config.lunchStartHour
      ? ` · closed ${clockLabel(Math.floor(config.lunchStartHour) * 60)}–${clockLabel(
          Math.floor(config.lunchEndHour) * 60,
        )}`
      : "";
  return `${days || "No days set"} · ${open}–${close} · ${config.durationMinutes}-minute windows${lunch}`;
}
