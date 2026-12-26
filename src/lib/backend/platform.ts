import type {
  AdminPermissions,
  Company,
  CompanyLimits,
  CompanyStatus,
  PlatformPlan,
  PlatformState,
  StorefrontModules,
} from "./schema";

/**
 * PLATFORM HELPERS — the maths the cPanel runs on.
 *
 * Nothing here touches the DOM or `Date.now()` at module scope: every function
 * takes the values it needs, so the same code renders on the server and on the
 * first client paint.
 */

export const COMPANY_STATUS_LABEL: Record<CompanyStatus, string> = {
  active: "Active",
  trial: "Trial",
  suspended: "Suspended",
};

export const COMPANY_STATUS_HINT: Record<CompanyStatus, string> = {
  active: "Storefront open, control room open, invoice due each cycle.",
  trial: "Storefront open for a limited window. No invoice yet.",
  suspended: "Storefront closed. The admin keeps read-only access.",
};

export function companyById(platform: PlatformState, id: string): Company | null {
  return platform.companies.find((company) => company.id === id) ?? null;
}

export function activeCompany(platform: PlatformState): Company | null {
  return companyById(platform, platform.activeCompanyId);
}

export function planById(platform: PlatformState, id: string): PlatformPlan | null {
  return platform.plans.find((plan) => plan.id === id) ?? null;
}

/** Monthly recurring revenue across every company that is actually paying. */
export function monthlyRecurring(companies: Company[]): number {
  return companies
    .filter((company) => company.status === "active")
    .reduce((sum, company) => sum + company.monthlyFee, 0);
}

/** Everything invoiced so far, across all companies. */
export function lifetimeCollected(companies: Company[]): number {
  return companies.reduce(
    (sum, company) => sum + company.payments.reduce((paid, p) => paid + p.amount, 0),
    0,
  );
}

/** Whole days between today and an ISO date. Negative means overdue. */
export function daysUntil(iso: string, today = new Date()): number {
  const target = new Date(`${iso.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(target.getTime())) return 0;
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((target.getTime() - start.getTime()) / 86_400_000);
}

export type BillingTone = "good" | "warn" | "bad";

export interface BillingState {
  label: string;
  detail: string;
  tone: BillingTone;
}

/** How a company's invoice stands right now. */
export function billingState(company: Company, today = new Date()): BillingState {
  if (company.status === "suspended") {
    return { label: "Suspended", detail: "Storefront closed by the platform", tone: "bad" };
  }
  if (company.status === "trial") {
    return { label: "Trial", detail: "No invoice raised yet", tone: "warn" };
  }
  const days = daysUntil(company.nextDueAt, today);
  if (days < 0) {
    return {
      label: `${Math.abs(days)} day${Math.abs(days) === 1 ? "" : "s"} overdue`,
      detail: `Due ${company.nextDueAt}`,
      tone: "bad",
    };
  }
  if (days <= 7) {
    return {
      label: `Due in ${days} day${days === 1 ? "" : "s"}`,
      detail: company.nextDueAt,
      tone: "warn",
    };
  }
  return { label: "Paid up", detail: `Next invoice ${company.nextDueAt}`, tone: "good" };
}

/** Share of a company's plan limits that is already used. */
export function limitUsage(company: Company): Array<{
  label: string;
  used: number;
  max: number;
  pct: number;
}> {
  const rows = [
    { label: "Designs", used: company.store.products.length, max: company.limits.maxProducts },
    { label: "Team", used: company.store.employees.length, max: company.limits.maxEmployees },
    {
      label: "Bundle packs",
      used: company.store.bundlePacks.length,
      max: company.limits.maxBundles,
    },
  ];
  return rows.map((row) => ({
    ...row,
    pct: row.max > 0 ? Math.min(100, Math.round((row.used / row.max) * 100)) : 0,
  }));
}

export function overLimit(company: Company): string[] {
  return limitUsage(company)
    .filter((row) => row.used > row.max)
    .map((row) => `${row.label} ${row.used}/${row.max}`);
}

/** A short, stable slug for a company name. */
export function slugify(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "store"
  );
}

/** The next invoice date one month after an ISO date. */
export function nextMonth(iso: string): string {
  const date = new Date(`${iso.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(date.getTime())) return iso;
  date.setMonth(date.getMonth() + 1);
  return date.toISOString().slice(0, 10);
}

export const ALL_MODULES_ON: StorefrontModules = {
  weaversPage: true,
  aboutPage: true,
  appointments: true,
  socialFeed: true,
  contactForm: true,
  preOrderEnquiry: true,
};

export const ALL_PERMISSIONS_ON: AdminPermissions = {
  editInventory: true,
  publishProducts: true,
  editPricing: true,
  viewCosts: true,
  editPayments: true,
  editStoreSettings: true,
  editTeam: true,
  manageParties: true,
  manageCategories: true,
  deleteRecords: true,
};

export const MODULE_ROWS: Array<{
  key: keyof StorefrontModules;
  label: string;
  hint: string;
}> = [
  {
    key: "weaversPage",
    label: "Weavers & suppliers page",
    hint: "/weavers — the loom families and material partners.",
  },
  {
    key: "aboutPage",
    label: "About page",
    hint: "/about — founders, co-founders and the house story.",
  },
  {
    key: "appointments",
    label: "Viewing appointments",
    hint: "/appointments — the buyer-facing slot calendar.",
  },
  {
    key: "socialFeed",
    label: "Social reel wall",
    hint: "Instagram and YouTube reels on the home page.",
  },
  {
    key: "contactForm",
    label: "Contact form",
    hint: "/contact — wholesaler and supplier enquiries.",
  },
  {
    key: "preOrderEnquiry",
    label: "Pre-order requests",
    hint: "Let buyers ask for pieces that are not on the site.",
  },
];

export const PLAN_LIMIT_ROWS: Array<{ key: keyof CompanyLimits; label: string }> = [
  { key: "maxProducts", label: "Designs" },
  { key: "maxEmployees", label: "Team members" },
  { key: "maxBundles", label: "Bundle packs" },
];
