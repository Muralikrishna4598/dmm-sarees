import type { AdminProduct, Coupon, PricingStrategy, StoreSettings } from "./schema";

/**
 * BACKEND COSTING — one place for every rupee.
 *
 * bare cost  → what the weaver is paid
 * landing    → bare + freight/dyeing + zari testing/packing
 * margin     → selling price − landing
 * GST        → exclusive (added on top) or inclusive (carved out of the price)
 *
 * The second half of this file is the **no-loss guard**: a price floor, a
 * rounding rule, a volume ladder and a coupon engine that can shrink margin but
 * can never take an order below cost.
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

/* ------------------------------------------------------------ price policy */

/** Round a price up to the nearest `roundTo` step (₹0 disables rounding). */
export function roundPrice(value: number, roundTo: number): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  if (!roundTo || roundTo < 1) return Math.round(value);
  return Math.ceil(value / roundTo) * roundTo;
}

/**
 * The lowest price this design may be published at and still clear the house
 * margin floor. Anything under this is a loss-maker and the dashboard flags it.
 */
export function priceFloor(product: AdminProduct, strategy: PricingStrategy): number {
  const landing = landingCost(product);
  const floorPct = Math.min(95, Math.max(0, strategy.minMarginPct));
  const raw = floorPct >= 100 ? landing : landing / (1 - floorPct / 100);
  return roundPrice(raw, strategy.roundTo);
}

/** Designs currently published below the floor, worst first. */
export function lossRisk(
  products: AdminProduct[],
  strategy: PricingStrategy,
): Array<{ product: AdminProduct; marginPct: number; floor: number; gap: number }> {
  return products
    .map((product) => {
      const floor = priceFloor(product, strategy);
      return {
        product,
        marginPct: marginPct(product),
        floor,
        gap: floor - product.pricePerPiece,
      };
    })
    .filter((row) => row.gap > 0)
    .sort((a, b) => b.gap - a.gap);
}

/** Highest volume tier the piece count qualifies for. */
export function volumeDiscountPct(pieces: number, strategy: PricingStrategy): number {
  const tiers = [...strategy.volumeTiers].sort((a, b) => a.minPieces - b.minPieces);
  let pct = 0;
  for (const tier of tiers) {
    if (pieces >= tier.minPieces) pct = tier.discountPct;
  }
  return Math.max(0, Math.min(60, pct));
}

/* ---------------------------------------------------------------- coupons */

export interface CouponResult {
  /** Rupees actually taken off. */
  discount: number;
  /** Rupees the coupon asked for before the guard. */
  requested: number;
  /** True when the margin guard trimmed the discount. */
  capped: boolean;
  /** Buyer-facing reason when nothing was applied. */
  reason: string;
  /** Subtotal after the discount. */
  payable: number;
}

const NO_COUPON: CouponResult = {
  discount: 0,
  requested: 0,
  capped: false,
  reason: "",
  payable: 0,
};

/** Is this coupon usable at all, ignoring the cart? */
export function couponUsable(coupon: Coupon, today = new Date()): string | null {
  if (!coupon.active) return "This code is switched off.";
  if (coupon.usageLimit > 0 && coupon.used >= coupon.usageLimit)
    return "This code is fully redeemed.";
  if (coupon.expiresAt) {
    const expiry = new Date(`${coupon.expiresAt.slice(0, 10)}T23:59:59`);
    if (!Number.isNaN(expiry.getTime()) && expiry.getTime() < today.getTime()) {
      return "This code has expired.";
    }
  }
  return null;
}

/**
 * Apply a coupon to a cart.
 *
 * `margin` is the rupees of gross margin in the cart (subtotal − landing cost of
 * everything in it). The discount is capped at the smaller of the coupon's own
 * margin share and the house-wide `maxTotalDiscountPct`, so the order always
 * keeps a positive margin.
 */
export function applyCoupon(input: {
  subtotal: number;
  margin: number;
  coupon: Coupon | null;
  strategy: PricingStrategy;
  today?: Date;
}): CouponResult {
  const { subtotal, margin, coupon, strategy } = input;
  if (!coupon) return { ...NO_COUPON, payable: subtotal };

  const blocked = couponUsable(coupon, input.today);
  if (blocked) return { ...NO_COUPON, payable: subtotal, reason: blocked };
  if (subtotal < coupon.minOrderValue) {
    return {
      ...NO_COUPON,
      payable: subtotal,
      reason: `Needs a cart of ₹${coupon.minOrderValue.toLocaleString("en-IN")} or more.`,
    };
  }

  const raw =
    coupon.kind === "percent"
      ? Math.round((subtotal * coupon.value) / 100)
      : Math.round(coupon.value);
  const requested = coupon.maxDiscount > 0 ? Math.min(raw, coupon.maxDiscount) : raw;

  // The guard: never give away more margin than the policy allows.
  const marginCap = Math.max(
    0,
    Math.min(
      (margin * Math.max(0, coupon.maxMarginSharePct)) / 100,
      (margin * Math.max(0, strategy.maxTotalDiscountPct)) / 100,
    ),
  );
  const discount = Math.max(0, Math.min(requested, Math.round(marginCap)));

  return {
    discount,
    requested,
    capped: discount < requested,
    reason:
      discount < requested
        ? "Trimmed to protect the order margin — this cart cannot go below cost."
        : "",
    payable: Math.max(0, subtotal - discount),
  };
}

/** Find a coupon by code, case-insensitively. */
export function findCoupon(coupons: Coupon[], code: string): Coupon | null {
  const target = code.trim().toUpperCase();
  if (!target) return null;
  return coupons.find((coupon) => coupon.code.toUpperCase() === target) ?? null;
}

/**
 * What a cart would cost with the house volume ladder applied. Used by the
 * pricing desk to show the buyer-facing ladder before it is published.
 */
export function volumeLadderPreview(
  subtotal: number,
  pieces: number,
  strategy: PricingStrategy,
): Array<{ minPieces: number; discountPct: number; saving: number }> {
  return [...strategy.volumeTiers]
    .sort((a, b) => a.minPieces - b.minPieces)
    .map((tier) => ({
      minPieces: tier.minPieces,
      discountPct: tier.discountPct,
      saving: Math.round((subtotal * tier.discountPct) / 100),
    }))
    .concat()
    .map((row) => ({
      ...row,
      discountPct: pieces >= row.minPieces ? row.discountPct : row.discountPct,
    }));
}
