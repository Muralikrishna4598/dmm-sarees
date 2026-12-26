import type { AdminProduct, StoreSettings } from "./schema";

/**
 * BACKEND COSTING — one place for every rupee.
 *
 * bare cost  → what the weaver is paid
 * landing    → bare + freight/dyeing + zari testing/packing
 * margin     → selling price − landing
 * GST        → exclusive (added on top) or inclusive (carved out of the price)
 */

export function landingCost(product: AdminProduct): number {
  return product.bareCost + product.freightPerPiece + product.otherCostPerPiece;
}

export function marginPerPiece(product: AdminProduct): number {
  return product.pricePerPiece - landingCost(product);
}

export function marginPct(product: AdminProduct): number {
  if (product.pricePerPiece <= 0) return 0;
  return (marginPerPiece(product) / product.pricePerPiece) * 100;
}

export function bundleValue(product: AdminProduct): number {
  const gross = product.pricePerPiece * product.bundleSize;
  return Math.round(gross * (1 - product.bundleDiscountPct / 100));
}

/** GST amount contained in (inclusive) or added to (exclusive) an amount. */
export function gstAmount(amount: number, ratePct: number, inclusive: boolean): number {
  if (ratePct <= 0) return 0;
  if (inclusive) return Math.round((amount * ratePct) / (100 + ratePct));
  return Math.round((amount * ratePct) / 100);
}

/** What the buyer actually pays for a taxable base, given the tax settings. */
export function payableWithGst(
  base: number,
  settings: Pick<StoreSettings, "gstEnabled" | "gstRatePct" | "pricesIncludeGst">,
): number {
  if (!settings.gstEnabled) return base;
  return settings.pricesIncludeGst ? base : base + gstAmount(base, settings.gstRatePct, false);
}

export function stockValue(products: AdminProduct[]): number {
  return products.reduce((sum, p) => sum + landingCost(p) * p.stockPieces, 0);
}

export function averageMarginPct(products: AdminProduct[]): number {
  if (products.length === 0) return 0;
  return products.reduce((sum, p) => sum + marginPct(p), 0) / products.length;
}

export function totalGstOnPurchaseOrder(rate: number, quantity: number, gstPct: number): number {
  return Math.round(((rate * quantity) / 100) * gstPct);
}
