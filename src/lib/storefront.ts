import type {
  AdminProduct,
  BundlePack,
  ColorDef,
  StoreSettings,
} from "@/lib/backend/schema";
import { piecesPerUnit, unitPrice, type BuyMode } from "@/lib/catalog";

/**
 * STOREFRONT DERIVATIONS
 *
 * The shop never invents a value: every colour, fabric, price and buying mode
 * below is read from the control room. Switch a mode off in settings and the
 * storefront stops offering it in the same render.
 */

/** The buying modes the house currently allows, in display order. */
export function allowedModes(settings: StoreSettings): BuyMode[] {
  const modes: BuyMode[] = [];
  if (settings.allowPieces) modes.push("pieces");
  if (settings.allowBundles) modes.push("bundle");
  return modes;
}

/**
 * The mode a page should actually use. A requested mode that the house has
 * switched off falls back to whatever is still allowed; `null` means the house
 * is not taking orders at all.
 */
export function resolveMode(settings: StoreSettings, requested?: BuyMode): BuyMode | null {
  const modes = allowedModes(settings);
  if (modes.length === 0) return null;
  if (requested && modes.includes(requested)) return requested;
  return modes[0]!;
}

/** Designs the house has published and that still have pieces on the shelf. */
export function inStock(products: AdminProduct[]): AdminProduct[] {
  return products.filter((p) => p.active && p.stockPieces > 0);
}

/**
 * Colour filters, limited to colours that actually exist in stock. A colour
 * defined in the dashboard but never used on a live design is not offered.
 */
export function stockColors(products: AdminProduct[], colors: ColorDef[]): ColorDef[] {
  const live = inStock(products);
  const used = new Set(live.map((p) => p.color));
  const defined = colors.filter((c) => c.active && used.has(c.name));
  const known = new Set(defined.map((c) => c.name));
  const extra = live
    .filter((p) => !known.has(p.color))
    .map((p) => ({ id: `auto-${p.color}`, name: p.color, hex: p.colorHex, active: true }));
  const seen = new Set<string>();
  return [...defined, ...extra].filter((c) => {
    if (seen.has(c.name)) return false;
    seen.add(c.name);
    return true;
  });
}

/** Fabric filters, taken from the designs themselves. */
export function stockFabrics(products: AdminProduct[]): string[] {
  return [...new Set(inStock(products).map((p) => p.fabric))].sort();
}

export interface PackPrice {
  pack: BundlePack;
  sarees: AdminProduct[];
  pieces: number;
  total: number;
  listTotal: number;
  saving: number;
  perPiece: number;
}

/** What one bundle pack costs, priced design by design. */
export function pricePack(pack: BundlePack, products: AdminProduct[]): PackPrice | null {
  const sarees = pack.sareeIds
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is AdminProduct => Boolean(p) && p!.active);
  if (sarees.length === 0) return null;
  const perDesign = Math.max(1, pack.piecesPerDesign);
  let total = 0;
  let listTotal = 0;
  let pieces = 0;
  for (const saree of sarees) {
    const unit = saree.pricePerPiece * perDesign;
    listTotal += unit;
    total += Math.round(unit * (1 - saree.bundleDiscountPct / 100));
    pieces += perDesign;
  }
  return {
    pack,
    sarees,
    pieces,
    total,
    listTotal,
    saving: listTotal - total,
    perPiece: pieces > 0 ? Math.round(total / pieces) : 0,
  };
}

/** Every live pack, priced, with the packs that resolve to nothing dropped. */
export function livePacks(packs: BundlePack[], products: AdminProduct[]): PackPrice[] {
  return packs
    .filter((pack) => pack.active)
    .map((pack) => pricePack(pack, products))
    .filter((row): row is PackPrice => row !== null);
}

/** Pieces a line adds to the cart, used by the storefront counters. */
export function linePieces(saree: AdminProduct, mode: BuyMode, units: number): number {
  return piecesPerUnit(saree, mode) * units;
}

/** The per-piece rate a buyer actually pays in the given mode. */
export function effectivePerPiece(saree: AdminProduct, mode: BuyMode): number {
  const unit = unitPrice(saree, mode);
  return Math.round(unit / piecesPerUnit(saree, mode));
}

/** Bundles a design can still make up out of its stock. */
export function bundlesAvailable(saree: AdminProduct): number {
  return Math.floor(saree.stockPieces / Math.max(1, saree.bundleSize));
}
