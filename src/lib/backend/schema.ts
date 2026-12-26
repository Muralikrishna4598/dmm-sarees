import type { Saree } from "@/lib/catalog";

/**
 * BACKEND DOMAIN LAYER — types only.
 *
 * Two levels live here:
 *
 *  1. **Platform** (`PlatformState`) — the super-admin cPanel. It owns the list
 *     of companies (stores), their plans, billing and the switches each
 *     company's admin is allowed to touch.
 *  2. **Company store** (`CompanyStore`) — one silk house's own catalogue,
 *     settings, parties, payroll and enquiries. The storefront renders exactly
 *     this and nothing else.
 *
 * `AdminState` is the active company's store plus the platform registry, so a
 * single provider can serve the storefront, the control room and the cPanel.
 */

export type BuyMode = "pieces" | "bundle";

/* ------------------------------------------------------------------ colours */

export interface ColorDef {
  id: string;
  name: string;
  hex: string;
  active: boolean;
}

/* --------------------------------------------------------------- categories */

/**
 * A category is the sourcing family a design belongs to — Dharmavaram silk,
 * Venkatagiri cotton, soft silk. It owns the SKU prefix, so every design filed
 * under it gets the next number in that family's own running series:
 * `DMM-SILK-0000013`, then `DMM-SILK-0000014`.
 */
export interface CategoryDef {
  id: string;
  name: string;
  /** Printed at the front of every SKU in this family. */
  prefix: string;
  /** The number the next design in this family will receive. */
  nextNumber: number;
  /** Zero padding for the running number. */
  padding: number;
  /** Defaults copied onto a new design filed here. */
  defaultGstPct: number;
  defaultBundleSize: number;
  description: string;
  active: boolean;
}

/* ------------------------------------------------------------- permissions */

/**
 * What an employee holding the `admin` role may do. The super admin (the
 * platform owner) always has everything; these switches are how the owner
 * narrows a company admin's reach without taking the role away.
 */
export interface AdminPermissions {
  editInventory: boolean;
  publishProducts: boolean;
  editPricing: boolean;
  viewCosts: boolean;
  editPayments: boolean;
  editStoreSettings: boolean;
  editTeam: boolean;
  manageParties: boolean;
  manageCategories: boolean;
  deleteRecords: boolean;
}

/** Storefront sections the super admin can switch off entirely. */
export interface StorefrontModules {
  weaversPage: boolean;
  aboutPage: boolean;
  appointments: boolean;
  socialFeed: boolean;
  contactForm: boolean;
  preOrderEnquiry: boolean;
}

/* ------------------------------------------------------------ custom fields */

export type CustomFieldType = "text" | "number" | "select" | "boolean";
export type CustomFieldScope = "product" | "order" | "party";

export interface CustomFieldDef {
  id: string;
  label: string;
  type: CustomFieldType;
  scope: CustomFieldScope;
  options: string[];
  required: boolean;
  showOnStorefront: boolean;
}

/* ----------------------------------------------------------------- products */

/** How one design may be bought. Set per design in the inventory. */
export type SellMode = "pieces" | "bundle" | "both";

export interface AdminProduct extends Saree {
  /** Human label for the design; the SKU below is what the barcode carries. */
  code: string;
  /** Category this design is filed under — drives the SKU series. */
  categoryId: string;
  /** Generated barcode value, e.g. `DMM-SILK-0000013`. */
  sku: string;
  active: boolean;
  /** What we pay the weaver per piece. */
  bareCost: number;
  /** Freight, dyeing, pico per piece. */
  freightPerPiece: number;
  /** Zari testing, packing, commission per piece. */
  otherCostPerPiece: number;
  gstPct: number;
  sellMode: SellMode;
  customValues: Record<string, string>;
}

/* -------------------------------------------------------------- bundle packs */

/**
 * A bundle pack is a curated group of designs sold as one unit: the buyer gets
 * `piecesPerDesign` pieces of every design in the pack. The pack is what the
 * storefront shows as "ready bundles" and what dispatch packs together.
 */
export interface BundlePack {
  id: string;
  name: string;
  code: string;
  sareeIds: string[];
  piecesPerDesign: number;
  active: boolean;
  notes: string;
}

/* ------------------------------------------------------------------- brand */

/**
 * Storefront identity. The super admin uploads the logo and decides whether the
 * logo, the wordmark or both appear; the company admin cannot override it.
 */
export interface BrandConfig {
  logoUrl: string;
  showLogo: boolean;
  showName: boolean;
  /** Letter mark used when no logo is uploaded. */
  markText: string;
}

/* ------------------------------------------------------------------- slots */

/**
 * The viewing-slot grid. `slotTimes` on the settings is the rendered list; this
 * config is what generates it, so hours, lunch break, working days and the
 * booking horizon are all editable from the dashboard.
 */
export interface SlotConfig {
  startHour: number;
  endHour: number;
  durationMinutes: number;
  lunchStartHour: number;
  lunchEndHour: number;
  /** 0 = Sunday … 6 = Saturday. */
  workingDays: number[];
  leadHours: number;
  maxPerSlot: number;
  horizonDays: number;
}

/* ----------------------------------------------------------------- coupons */

export type CouponKind = "percent" | "flat";

/**
 * A coupon never eats more than `maxMarginSharePct` of the order's margin, so a
 * discount can shrink profit but can never turn an order into a loss.
 */
export interface Coupon {
  id: string;
  code: string;
  label: string;
  kind: CouponKind;
  value: number;
  minOrderValue: number;
  maxDiscount: number;
  maxMarginSharePct: number;
  usageLimit: number;
  used: number;
  active: boolean;
  expiresAt: string;
}

export interface VolumeTier {
  minPieces: number;
  discountPct: number;
}

/**
 * The house pricing policy. Every price the dashboard publishes is checked
 * against `minMarginPct`, and every discount is capped by `maxTotalDiscountPct`
 * of the margin — that is the "no-loss" guard.
 */
export interface PricingStrategy {
  minMarginPct: number;
  roundTo: number;
  volumeTiers: VolumeTier[];
  maxTotalDiscountPct: number;
  alertBelowMarginPct: number;
}

/* ---------------------------------------------------------------- settings */

export interface PaymentMethodDef {
  id: string;
  label: string;
  enabled: boolean;
  note: string;
  /** Icon key rendered at checkout — see `paymentIcon` in the storefront. */
  icon: string;
}

/** Every point in the order journey a buyer can be messaged about. */
export type NotifyStage =
  | "order"
  | "slot"
  | "payment"
  | "packing"
  | "dispatch"
  | "delivery"
  | "return";

export const NOTIFY_STAGES: Array<{ key: NotifyStage; label: string }> = [
  { key: "order", label: "Order confirmed" },
  { key: "slot", label: "Viewing slot" },
  { key: "payment", label: "Payment received" },
  { key: "packing", label: "Packing started" },
  { key: "dispatch", label: "Dispatched" },
  { key: "delivery", label: "Delivered" },
  { key: "return", label: "Return claim" },
];

export type SocialPlatform = "instagram" | "facebook" | "youtube" | "whatsapp" | "x";

export interface SocialLink {
  id: string;
  platform: SocialPlatform;
  label: string;
  url: string;
  enabled: boolean;
}

export interface SocialFeedItem {
  id: string;
  platform: SocialPlatform;
  type: "reel" | "post";
  count: number;
  enabled: boolean;
}

export interface StoreSettings {
  /* identity */
  storeName: string;
  tagline: string;
  phone: string;
  email: string;
  gstin: string;
  address: string;
  brand: BrandConfig;

  /* buying rules */
  minOrderPieces: number;
  allowPieces: boolean;
  allowBundles: boolean;
  defaultBundleSize: number;
  showStock: boolean;
  showWeaver: boolean;

  /* pricing & tax */
  gstEnabled: boolean;
  gstRatePct: number;
  pricesIncludeGst: boolean;
  freeShippingAbove: number;
  shippingFlat: number;
  pricing: PricingStrategy;
  coupons: Coupon[];

  /* payments */
  paymentMethods: PaymentMethodDef[];
  codEnabled: boolean;
  codMaxValue: number;
  advanceRequiredPct: number;

  /* packing & viewing */
  videoPackingEnabled: boolean;
  videoPackingFee: number;
  slotVideoEnabled: boolean;
  slotVisitEnabled: boolean;
  slotConfig: SlotConfig;
  slotTimes: string[];
  /** Festival day: the whole slot calendar is closed, nothing can be booked. */
  slotsPaused: boolean;
  slotsPausedNote: string;

  /* notifications */
  notifySms: boolean;
  notifyEmail: boolean;
  notifyWhatsapp: boolean;
  /** Order stages that fire a notification. Empty means every stage. */
  notifyStages: NotifyStage[];
  cartReminderEnabled: boolean;
  cartReminderHours: number;

  /* social */
  socials: SocialLink[];
  socialFeedEnabled: boolean;
  socialFeed: SocialFeedItem[];

  /* extensibility */
  customFields: CustomFieldDef[];

  /* super-admin controls */
  permissions: AdminPermissions;
  modules: StorefrontModules;
}

/* ------------------------------------------------------------------ parties */

export type PartyKind = "supplier" | "weaver";

export interface Party {
  id: string;
  name: string;
  companyName: string;
  gstin: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  materials: string;
  looms: number;
  specialty: string;
  rating: number;
  contactEmployeeId: string;
  active: boolean;
  notes: string;
}

/** A party with a GSTIN is a registered supplier (company); without one it is a weaver. */
export function partyKind(party: Party): PartyKind {
  return party.gstin.trim().length > 0 ? "supplier" : "weaver";
}

/* ---------------------------------------------------------------- employees */

export interface Employee {
  id: string;
  name: string;
  role: string;
  phone: string;
  email: string;
  salary: number;
  joined: string;
  status: "active" | "on-leave";
  attendance: number;
  canTakeVideoCalls: boolean;
  handlesPartyIds: string[];
}

/* --------------------------------------------------------------- purchasing */

export type PurchaseOrderStatus = "draft" | "sent" | "received" | "cancelled";

export interface PurchaseOrder {
  id: string;
  supplierId: string;
  material: string;
  quantity: number;
  unit: string;
  rate: number;
  gstPct: number;
  expectedAt: string;
  status: PurchaseOrderStatus;
  employeeId: string;
  notes: string;
}

/* -------------------------------------------------------------- pre-orders */

export type PreOrderStatus = "new" | "quoted" | "confirmed" | "closed";

export interface PreOrder {
  id: string;
  business: string;
  contact: string;
  phone: string;
  email: string;
  pieces: number;
  budgetPerPiece: number;
  colors: string;
  neededBy: string;
  notes: string;
  status: PreOrderStatus;
  employeeId: string;
  createdAt: string;
}

/* ---------------------------------------------------------------- enquiries */

export type EnquiryType = "supplier" | "wholesaler";
export type EnquiryStatus = "new" | "contacted" | "converted" | "closed";

export interface Enquiry {
  id: string;
  type: EnquiryType;
  name: string;
  company: string;
  phone: string;
  email: string;
  message: string;
  status: EnquiryStatus;
  employeeId: string;
  createdAt: string;
}

/* ----------------------------------------------------------- cart reminders */

export interface CartReminder {
  id: string;
  contact: string;
  channel: "sms" | "email" | "whatsapp";
  pieces: number;
  value: number;
  createdAt: string;
  sent: boolean;
}

/* ---------------------------------------------------------- company store */

/** Everything one silk house owns. Swapping companies swaps this whole block. */
export interface CompanyStore {
  settings: StoreSettings;
  products: AdminProduct[];
  bundlePacks: BundlePack[];
  colors: ColorDef[];
  categories: CategoryDef[];
  parties: Party[];
  employees: Employee[];
  purchaseOrders: PurchaseOrder[];
  preOrders: PreOrder[];
  enquiries: Enquiry[];
  reminders: CartReminder[];
}

/* --------------------------------------------------------------- platform */

export type CompanyStatus = "active" | "trial" | "suspended";
export type CompanyPlanId = "starter" | "growth" | "house";

export interface CompanyPayment {
  id: string;
  at: string;
  amount: number;
  method: string;
  reference: string;
  note: string;
}

export interface CompanyLimits {
  maxProducts: number;
  maxEmployees: number;
  maxBundles: number;
}

/**
 * A company is one store on the platform: who runs it, what plan it pays for,
 * when it last paid, and the whole store it owns.
 */
export interface Company {
  id: string;
  name: string;
  slug: string;
  status: CompanyStatus;
  planId: CompanyPlanId;
  monthlyFee: number;
  joinedAt: string;
  nextDueAt: string;
  payments: CompanyPayment[];
  /** The one person the platform hands the portal to. */
  adminName: string;
  adminEmail: string;
  adminPhone: string;
  city: string;
  state: string;
  gstin: string;
  limits: CompanyLimits;
  notes: string;
  store: CompanyStore;
}

export interface PlatformPlan {
  id: CompanyPlanId;
  name: string;
  monthlyFee: number;
  blurb: string;
  limits: CompanyLimits;
  features: string[];
}

export interface PlatformSettings {
  platformName: string;
  supportEmail: string;
  supportPhone: string;
  defaultModules: StorefrontModules;
  defaultPermissions: AdminPermissions;
  /** Days a suspended company keeps read-only access before the shop closes. */
  graceDays: number;
  showPlatformCredit: boolean;
  /** Off means only the owner can open a company store; no public sign-up. */
  allowSelfSignup: boolean;
}

export interface PlatformState {
  companies: Company[];
  activeCompanyId: string;
  plans: PlatformPlan[];
  settings: PlatformSettings;
}

/* --------------------------------------------------------------- whole state */

export interface AdminState extends CompanyStore {
  platform: PlatformState;
}
