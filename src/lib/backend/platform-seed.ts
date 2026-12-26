import {
  seedBundlePacks,
  seedCategories,
  seedColors,
  seedEmployees,
  seedEnquiries,
  seedParties,
  seedPreOrders,
  seedProducts,
  seedPurchaseOrders,
  seedSettings,
} from "./seed";

import type {
  AdminState,
  Company,
  CompanyStore,
  PlatformPlan,
  PlatformSettings,
  PlatformState,
} from "./schema";

/**
 * TENANCY SEED
 *
 * The platform owner runs many houses. Each house is a `Company` holding its
 * own complete `CompanyStore` — catalogue, supply, team and storefront rules —
 * so one house can never read another's numbers.
 */

/** One tenant's whole world: catalogue, supply, house and storefront rules. */
export function seedCompanyStore(): CompanyStore {
  return {
    settings: seedSettings(),
    products: seedProducts(),
    bundlePacks: seedBundlePacks(),
    colors: seedColors(),
    categories: seedCategories(),
    parties: seedParties(),
    employees: seedEmployees(),
    purchaseOrders: seedPurchaseOrders(),
    preOrders: seedPreOrders(),
    enquiries: seedEnquiries(),
    reminders: [
      {
        id: "REM-301",
        contact: "orders@srilakshmisilks.in",
        channel: "email",
        pieces: 12,
        value: 58200,
        createdAt: "2026-12-24",
        sent: false,
      },
    ],
  };
}

function cloneStore(store: CompanyStore): CompanyStore {
  return JSON.parse(JSON.stringify(store)) as CompanyStore;
}

/** A smaller tenant: same catalogue shape, its own identity and limits. */
function rebrand(
  base: CompanyStore,
  identity: {
    storeName: string;
    tagline: string;
    email: string;
    phone: string;
    gstin: string;
    address: string;
    markText: string;
    productCount: number;
    gstEnabled?: boolean;
  },
): CompanyStore {
  const store = cloneStore(base);
  store.settings = {
    ...store.settings,
    storeName: identity.storeName,
    tagline: identity.tagline,
    email: identity.email,
    phone: identity.phone,
    gstin: identity.gstin,
    address: identity.address,
    gstEnabled: identity.gstEnabled ?? store.settings.gstEnabled,
    brand: { ...store.settings.brand, markText: identity.markText },
  };
  store.products = store.products.slice(0, identity.productCount);
  const ids = new Set(store.products.map((p) => p.id));
  store.bundlePacks = store.bundlePacks
    .map((pack) => ({ ...pack, sareeIds: pack.sareeIds.filter((id) => ids.has(id)) }))
    .filter((pack) => pack.sareeIds.length > 0);
  store.purchaseOrders = store.purchaseOrders.slice(0, 2);
  store.preOrders = store.preOrders.slice(0, 1);
  store.enquiries = store.enquiries.slice(0, 2);
  store.reminders = [];
  return store;
}

export function seedPlans(): PlatformPlan[] {
  return [
    {
      id: "starter",
      name: "Starter",
      monthlyFee: 7999,
      blurb: "One counter, one catalogue, ready in a day.",
      limits: { maxProducts: 40, maxEmployees: 3, maxBundles: 10 },
      features: ["Storefront", "Order desk", "Viewing slots"],
    },
    {
      id: "growth",
      name: "Growth",
      monthlyFee: 24999,
      blurb: "The full house: bundles, coupons, packing video.",
      limits: { maxProducts: 250, maxEmployees: 12, maxBundles: 60 },
      features: ["Everything in Starter", "Bundle packs", "Coupons", "Packing video"],
    },
    {
      id: "house",
      name: "House",
      monthlyFee: 59999,
      blurb: "Multi-branch groups with their own sourcing desks.",
      limits: { maxProducts: 0, maxEmployees: 0, maxBundles: 0 },
      features: ["Unlimited catalogue", "Multi-branch", "Dedicated manager"],
    },
  ];
}

export function seedPlatformSettings(): PlatformSettings {
  return {
    platformName: "Loom House Cloud",
    supportEmail: "support@loomhouse.cloud",
    supportPhone: "+91 90000 00000",
    defaultModules: {
      weaversPage: true,
      aboutPage: true,
      appointments: true,
      socialFeed: true,
      contactForm: true,
      preOrderEnquiry: true,
    },
    defaultPermissions: {
      editInventory: true,
      publishProducts: false,
      editPricing: false,
      viewCosts: false,
      editPayments: false,
      editStoreSettings: false,
      editTeam: false,
      manageParties: true,
      manageCategories: false,
      deleteRecords: false,
    },
    graceDays: 7,
    showPlatformCredit: true,
    allowSelfSignup: false,
  };
}

export function seedCompanies(primary: CompanyStore): Company[] {
  return [
    {
      id: "co-01",
      name: "Dharmavaram Loom House",
      slug: "dharmavaram-loom-house",
      status: "active",
      planId: "growth",
      monthlyFee: 24999,
      joinedAt: "2026-04-02",
      nextDueAt: "2027-01-02",
      adminName: "Golla Muralikrishna Yadav",
      adminEmail: "gollamuralikrishnayadav1@gmail.com",
      adminPhone: "+91 90000 11221",
      city: "Dharmavaram",
      state: "Andhra Pradesh",
      gstin: "37ABCDE1234F1Z5",
      limits: { maxProducts: 250, maxEmployees: 12, maxBundles: 60 },
      notes: "Flagship house. Owner holds super admin.",
      store: primary,
      payments: [
        {
          id: "pay-01",
          at: "2026-12-01",
          amount: 24999,
          method: "upi",
          reference: "UPI/8842119",
          note: "Quarterly licence",
        },
        {
          id: "pay-02",
          at: "2026-09-01",
          amount: 24999,
          method: "neft",
          reference: "NEFT/HDFC/77120",
          note: "Quarterly licence",
        },
      ],
    },
    {
      id: "co-02",
      name: "Sri Lakshmi Silks",
      slug: "sri-lakshmi-silks",
      status: "trial",
      planId: "starter",
      monthlyFee: 7999,
      joinedAt: "2026-12-18",
      nextDueAt: "2027-01-18",
      adminName: "B. Anitha Reddy",
      adminEmail: "anitha@srilakshmisilks.in",
      adminPhone: "+91 90000 44556",
      city: "Kurnool",
      state: "Andhra Pradesh",
      gstin: "37PQRSX5678K1Z2",
      limits: { maxProducts: 40, maxEmployees: 3, maxBundles: 10 },
      notes: "Kurnool counter. Evaluating before the season.",
      store: rebrand(primary, {
        storeName: "Sri Lakshmi Silks",
        tagline: "Kurnool · wholesale silk",
        email: "orders@srilakshmisilks.in",
        phone: "+91 90000 44556",
        gstin: "37PQRSX5678K1Z2",
        address: "22 Trunk Road, Kurnool, Andhra Pradesh 518001",
        markText: "SL",
        productCount: 6,
      }),
      payments: [],
    },
    {
      id: "co-03",
      name: "Venkatagiri Weaves Co-op",
      slug: "venkatagiri-weaves",
      status: "suspended",
      planId: "starter",
      monthlyFee: 7999,
      joinedAt: "2026-08-11",
      nextDueAt: "2026-12-11",
      adminName: "K. Subramanyam",
      adminEmail: "subbu@venkatagiriweaves.in",
      adminPhone: "+91 90000 77889",
      city: "Venkatagiri",
      state: "Andhra Pradesh",
      gstin: "37LMNOP9012Q1Z8",
      limits: { maxProducts: 40, maxEmployees: 3, maxBundles: 10 },
      notes: "Renewal lapsed 11 Dec. Storefront held, data intact.",
      store: rebrand(primary, {
        storeName: "Venkatagiri Weaves",
        tagline: "Handloom cotton · Nellore district",
        email: "desk@venkatagiriweaves.in",
        phone: "+91 90000 77889",
        gstin: "37LMNOP9012Q1Z8",
        address: "5 Weaver Colony, Venkatagiri, Andhra Pradesh 524132",
        markText: "VW",
        productCount: 4,
        gstEnabled: false,
      }),
      payments: [
        {
          id: "pay-03",
          at: "2026-11-02",
          amount: 7999,
          method: "neft",
          reference: "NEFT/SBI/33901",
          note: "Monthly licence",
        },
      ],
    },
  ];
}

export function seedPlatform(primary: CompanyStore): PlatformState {
  return {
    companies: seedCompanies(primary),
    activeCompanyId: "co-01",
    plans: seedPlans(),
    settings: seedPlatformSettings(),
  };
}

export function seedAdminState(): AdminState {
  const store = seedCompanyStore();
  return { ...store, platform: seedPlatform(store) };
}
