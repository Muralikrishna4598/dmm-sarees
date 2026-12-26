import type { CategoryDef } from "./schema";

/**
 * SKU / BARCODE NUMBERING
 *
 * Every category owns its own running series. A design filed under
 * "Dharmavaram Silk" (prefix `DMM-SILK`) takes the category's next number and
 * the category counter moves on, so the shop never reuses a code:
 *
 *   DMM-SILK-0000012  →  DMM-SILK-0000013  →  DMM-SILK-0000014
 *
 * The number is zero-padded to the category's `padding` so labels line up on a
 * shelf and scan the same width.
 */

/** Normalise a prefix: upper case, single dashes, no leading/trailing dash. */
export function normalisePrefix(prefix: string): string {
  const clean = prefix
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return clean || "SKU";
}

/** Build the SKU for a given number without touching the counter. */
export function formatSku(prefix: string, number: number, padding: number): string {
  const width = Math.min(10, Math.max(3, Math.floor(padding) || 7));
  const value = Math.max(1, Math.floor(number) || 1);
  return `${normalisePrefix(prefix)}-${String(value).padStart(width, "0")}`;
}

/** The SKU the next design filed under this category will receive. */
export function peekSku(category: CategoryDef | undefined): string {
  if (!category) return "";
  return formatSku(category.prefix, category.nextNumber, category.padding);
}

/**
 * Deterministic bar pattern for the printed label. Widths are in modules and
 * alternate bar / space starting with a bar — enough to render a scannable-
 * looking shelf label without pulling in a barcode font.
 */
export function barcodeBars(value: string): number[] {
  const source = value.trim() || "SKU";
  const bars: number[] = [1, 1, 1];
  for (let index = 0; index < source.length; index += 1) {
    const code = source.charCodeAt(index);
    bars.push(1 + (code % 3), 1 + ((code >> 2) % 2), 1 + ((code >> 3) % 3), 1 + ((code >> 1) % 2));
  }
  bars.push(1, 1, 1);
  return bars;
}
