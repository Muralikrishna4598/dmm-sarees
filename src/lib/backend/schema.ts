import type { Saree } from "@/lib/catalog";

/**
 * BACKEND DOMAIN LAYER — types only.
 *
 * This file is the contract between the house control room (`/admin`) and the
 * storefront. The storefront never invents a value: every toggle, price rule,
 * colour, payment method and social link it renders comes from `StoreSettings`
 * or `AdminProduct` below, both persisted by `src/lib/backend/store.tsx`.
 */

export type BuyMode = "pieces" | "bundle";

/* ------------------------------------------------------------------ colours */

export interface ColorDef {
  id: string;
  name: string;
  hex: string;
  active: boolean;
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

export interface AdminProduct extends Saree {
  code: string;
  active: boolean;
  /** What we pay the weaver per piece. */
  bareCost: number;
  /** Freight, dyeing, pico per piece. */
  freightPerPiece: number;
  /** Zari testing, packing, commission per piece. */
  otherCostPerPiece: number;
  gstPct: number;
  customValues: Record<string, string>;
}

/* ---------------------------------------------------------------- settings */

export interface PaymentMethodDef {
  id: string;
  label: string;
  enabled: boolean;
  note: string;
}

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

  /* buying rules */
  minOrderPieces: number;
  allowPieces: boolean;
  allowBundles: boolean;
  defaultBuyMode: BuyMode;
  defaultBundleSize: number;
  showStock: boolean;
  showWeaver: boolean;

  /* pricing & tax */
  gstEnabled: boolean;
  gstRatePct: number;
  pricesIncludeGst: boolean;
  freeShippingAbove: number;
  shippingFlat: number;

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
  slotTimes: string[];

  /* notifications */
  notifySms: boolean;
  notifyEmail: boolean;
  notifyWhatsapp: boolean;
  cartReminderEnabled: boolean;
  cartReminderHours: number;

  /* social */
  socials: SocialLink[];
  socialFeedEnabled: boolean;
  socialFeed: SocialFeedItem[];

  /* extensibility */
  customFields: CustomFieldDef[];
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

/* --------------------------------------------------------------- whole state */

export interface AdminState {
  settings: StoreSettings;
  products: AdminProduct[];
  colors: ColorDef[];
  parties: Party[];
  employees: Employee[];
  purchaseOrders: PurchaseOrder[];
  preOrders: PreOrder[];
  enquiries: Enquiry[];
  reminders: CartReminder[];
}
