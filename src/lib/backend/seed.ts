import { EMPLOYEES, SAREES, SUPPLIERS, WEAVERS } from "@/lib/catalog";

import { formatSku } from "./sku";

import type {
  AdminPermissions,
  AdminProduct,
  BrandConfig,
  BundlePack,
  CategoryDef,
  ColorDef,
  Coupon,
  Employee,
  Enquiry,
  Party,
  PreOrder,
  PricingStrategy,
  PurchaseOrder,
  SlotConfig,
  StoreSettings,
  StorefrontModules,
} from "./schema";

/**
 * BACKEND SEED — deterministic on purpose.
 *
 * No `Date.now()` and no `Math.random()` at module scope: the same seed must
 * render on the server and on the first client paint, otherwise the storefront
 * hydration mismatches. Live records created in the dashboard get their ids and
 * timestamps inside event handlers instead.
 */

const COSTS: Record<string, [bare: number, freight: number, other: number]> = {
  "dsp-101": [3550, 70, 110],
  "dsp-102": [3900, 70, 110],
  "dsp-103": [4800, 80, 120],
  "dsp-104": [3050, 60, 90],
  "dsp-105": [5350, 90, 130],
  "dsp-106": [4250, 70, 110],
  "dsp-107": [2900, 55, 85],
  "dsp-108": [3400, 65, 95],
  "dsp-109": [4400, 75, 115],
  "dsp-110": [3250, 60, 95],
  "dsp-111": [5100, 85, 125],
  "dsp-112": [3800, 70, 105],
};

export function seedCategories(): CategoryDef[] {
  return [
    {
      id: "cat-silk",
      name: "Dharmavaram Silk",
      prefix: "DMM-SILK",
      nextNumber: SAREES.length + 1,
      padding: 7,
      defaultGstPct: 5,
      defaultBundleSize: 6,
      description: "Pure 3-ply and 4-ply silk woven in Dharmavaram, tested gold zari.",
      active: true,
    },
    {
      id: "cat-soft",
      name: "Soft Silk",
      prefix: "DMM-SFSK",
      nextNumber: 1,
      padding: 7,
      defaultGstPct: 5,
      defaultBundleSize: 6,
      description: "Lighter soft-silk drape for daily and gifting trade.",
      active: true,
    },
    {
      id: "cat-venkatagiri",
      name: "Venkatagiri Cotton",
      prefix: "DMM-VKCT",
      nextNumber: 1,
      padding: 7,
      defaultGstPct: 5,
      defaultBundleSize: 12,
      description: "Fine-count cotton with jamdani butta, sold by the dozen.",
      active: true,
    },
    {
      id: "cat-fancy",
      name: "Fancy Border",
      prefix: "DMM-FNCY",
      nextNumber: 1,
      padding: 7,
      defaultGstPct: 12,
      defaultBundleSize: 6,
      description: "Contrast border and heavy pallu pieces for festive counters.",
      active: true,
    },
  ];
}

export function seedProducts(): AdminProduct[] {
  const silk = seedCategories()[0]!;
  return SAREES.map((saree, index) => {
    const [bare, freight, other] = COSTS[saree.id] ?? [
      Math.round(saree.pricePerPiece * 0.72),
      65,
      100,
    ];
    return {
      ...saree,
      code: `DLH-${saree.id.replace("dsp-", "")}`,
      categoryId: silk.id,
      sku: formatSku(silk.prefix, index + 1, silk.padding),
      active: true,
      bareCost: bare,
      freightPerPiece: freight,
      otherCostPerPiece: other,
      gstPct: 5,
      sellMode: "both" as const,
      customValues: {},
    };
  });
}

export function seedBundlePacks(): BundlePack[] {
  return [
    {
      id: "bp-01",
      name: "Temple Border Wedding Pack",
      code: "PACK-TB6",
      sareeIds: ["dsp-101", "dsp-103", "dsp-105"],
      piecesPerDesign: 2,
      active: true,
      notes: "Six pieces across three temple-border designs — the counter's best mover.",
    },
    {
      id: "bp-02",
      name: "Muhurtham Ivory Pack",
      code: "PACK-MI4",
      sareeIds: ["dsp-107", "dsp-109"],
      piecesPerDesign: 2,
      active: true,
      notes: "Four ivory pieces for muhurtham counters.",
    },
  ];
}

export function seedColors(): ColorDef[] {
  const seen = new Map<string, string>();
  for (const saree of SAREES) {
    if (!seen.has(saree.color)) seen.set(saree.color, saree.colorHex);
  }
  const palette: ColorDef[] = Array.from(seen.entries()).map(([name, hex], i) => ({
    id: `cl-${String(i + 1).padStart(2, "0")}`,
    name,
    hex,
    active: true,
  }));
  palette.push(
    { id: "cl-90", name: "Mustard Gold", hex: "#c99a2e", active: false },
    { id: "cl-91", name: "Sandal", hex: "#d8c3a5", active: false },
  );
  return palette;
}

export function seedParties(): Party[] {
  const weavers: Party[] = WEAVERS.map((w) => ({
    id: w.id,
    name: w.name,
    companyName: "",
    gstin: "",
    phone: w.phone,
    email: "",
    address: `${w.cluster}, ${w.village}`,
    city: w.village,
    state: "Andhra Pradesh",
    pincode: "515671",
    materials: "Pure silk sarees",
    looms: w.looms,
    specialty: w.specialty,
    rating: w.rating,
    contactEmployeeId: w.id === "wv-04" ? "emp-04" : w.id === "wv-02" ? "emp-02" : "emp-01",
    active: true,
    notes: `Weaving with the house since ${w.since}. Paid per accepted piece.`,
  }));

  const supplierMeta: Record<string, { gstin: string; address: string; state: string }> = {
    "sup-01": {
      gstin: "24AABCS1429P1ZQ",
      address: "18 Ring Road, Sachin GIDC",
      state: "Gujarat",
    },
    "sup-02": {
      gstin: "29AAGCK7781M1Z4",
      address: "Plot 6, Silk Twisting Estate",
      state: "Karnataka",
    },
    "sup-03": {
      gstin: "33AAECV5521L1Z8",
      address: "44 Dye House Lane, Tirupur",
      state: "Tamil Nadu",
    },
    "sup-04": {
      gstin: "29AAJCA9930R1Z2",
      address: "12 Packaging Park, Peenya",
      state: "Karnataka",
    },
  };

  const suppliers: Party[] = SUPPLIERS.map((s) => {
    const meta = supplierMeta[s.id] ?? { gstin: "", address: s.city, state: "Karnataka" };
    return {
      id: s.id,
      name: s.name,
      companyName: s.name,
      gstin: meta.gstin,
      phone: "+91 80 4000 1200",
      email: `sales@${s.name.toLowerCase().replace(/[^a-z]+/g, "")}.in`,
      address: meta.address,
      city: s.city,
      state: meta.state,
      pincode: "560001",
      materials: s.material,
      looms: 0,
      specialty: s.material,
      rating: s.reliability / 20,
      contactEmployeeId: s.id === "sup-02" ? "emp-02" : "emp-01",
      active: true,
      notes: `Lead time ${s.leadTimeDays} days · ${s.rate}`,
    };
  });

  return [...weavers, ...suppliers];
}

export function seedEmployees(): Employee[] {
  return EMPLOYEES.map((e) => ({
    id: e.id,
    name: e.name,
    role: e.role,
    phone: e.phone,
    email: `${e.name.split(" ")[0]!.toLowerCase()}@dharmavaramloomhouse.in`,
    salary: e.salary,
    joined: e.joined,
    status: e.status,
    attendance: e.attendance,
    canTakeVideoCalls: e.id !== "emp-03",
    handlesPartyIds: e.weavers,
  }));
}

export function seedPurchaseOrders(): PurchaseOrder[] {
  return [
    {
      id: "PO-2401",
      supplierId: "sup-01",
      material: "Tested gold zari",
      quantity: 12,
      unit: "kg",
      rate: 4150,
      gstPct: 5,
      expectedAt: "2026-12-29",
      status: "sent",
      employeeId: "emp-01",
      notes: "For the January temple-border batch.",
    },
    {
      id: "PO-2402",
      supplierId: "sup-02",
      material: "3-ply silk yarn",
      quantity: 40,
      unit: "kg",
      rate: 3280,
      gstPct: 5,
      expectedAt: "2027-01-04",
      status: "draft",
      employeeId: "emp-02",
      notes: "Split delivery — 20 kg first.",
    },
    {
      id: "PO-2403",
      supplierId: "sup-04",
      material: "Muslin bags & boxes",
      quantity: 500,
      unit: "unit",
      rate: 38,
      gstPct: 12,
      expectedAt: "2026-12-27",
      status: "received",
      employeeId: "emp-03",
      notes: "Received in full, checked by dispatch.",
    },
  ];
}

export function seedPreOrders(): PreOrder[] {
  return [
    {
      id: "PRE-118",
      business: "Kumaran Silks",
      contact: "R. Kumaran",
      phone: "+91 98430 77120",
      email: "buy@kumaransilks.in",
      pieces: 48,
      budgetPerPiece: 4600,
      colors: "Oxblood Maroon, Deep Maroon",
      neededBy: "2027-01-18",
      notes: "Wedding season stock. Wants 8 bundles of the temple border, same warp.",
      status: "quoted",
      employeeId: "emp-01",
      createdAt: "2026-12-18",
    },
    {
      id: "PRE-119",
      business: "Vastra Bhandar",
      contact: "Sneha Kulkarni",
      phone: "+91 98220 44119",
      email: "sneha@vastrabhandar.in",
      pieces: 24,
      budgetPerPiece: 5200,
      colors: "Emerald Green, Royal Indigo",
      neededBy: "2027-02-02",
      notes: "Not on the website — asked for a 4-ply emerald with a copper border.",
      status: "new",
      employeeId: "emp-04",
      createdAt: "2026-12-23",
    },
  ];
}

export function seedEnquiries(): Enquiry[] {
  return [
    {
      id: "ENQ-501",
      type: "wholesaler",
      name: "Ayesha Rahman",
      company: "Rahman Textiles",
      phone: "+91 90040 22118",
      email: "ayesha@rahmantextiles.in",
      message: "Looking for 60 pieces of ivory muhurtham sarees for a Hyderabad counter.",
      status: "new",
      employeeId: "",
      createdAt: "2026-12-24",
    },
    {
      id: "ENQ-502",
      type: "supplier",
      name: "Mahesh Patel",
      company: "Patel Zari Mills",
      phone: "+91 99250 30012",
      email: "mahesh@patelzari.in",
      message: "We supply tested half-fine zari at ₹3,980/kg. Can send samples to Dharmavaram.",
      status: "contacted",
      employeeId: "emp-02",
      createdAt: "2026-12-21",
    },
    {
      id: "ENQ-503",
      type: "wholesaler",
      name: "Farida Sait",
      company: "Sait Silk House",
      phone: "+91 94470 88210",
      email: "farida@saitsilks.in",
      message: "Do you take pre-orders for a colour that is not on the site? Need 30 pieces.",
      status: "converted",
      employeeId: "emp-04",
      createdAt: "2026-12-15",
    },
  ];
}

export function seedBrand(): BrandConfig {
  return { logoUrl: "", showLogo: false, showName: true, markText: "D" };
}

export function seedSlotConfig(): SlotConfig {
  return {
    startHour: 10,
    endHour: 19,
    durationMinutes: 30,
    lunchStartHour: 13,
    lunchEndHour: 14,
    workingDays: [1, 2, 3, 4, 5, 6],
    leadHours: 2,
    maxPerSlot: 1,
    horizonDays: 14,
  };
}

export function seedPricingStrategy(): PricingStrategy {
  return {
    minMarginPct: 18,
    roundTo: 50,
    volumeTiers: [
      { minPieces: 12, discountPct: 2 },
      { minPieces: 24, discountPct: 4 },
      { minPieces: 48, discountPct: 6 },
    ],
    maxTotalDiscountPct: 45,
    alertBelowMarginPct: 20,
  };
}

export function seedCoupons(): Coupon[] {
  return [
    {
      id: "cp-01",
      code: "WELCOME5",
      label: "First order with the house",
      kind: "percent",
      value: 5,
      minOrderValue: 25000,
      maxDiscount: 4000,
      maxMarginSharePct: 40,
      usageLimit: 100,
      used: 12,
      active: true,
      expiresAt: "2027-03-31",
    },
    {
      id: "cp-02",
      code: "FESTIVE2000",
      label: "Wedding season flat off",
      kind: "flat",
      value: 2000,
      minOrderValue: 40000,
      maxDiscount: 2000,
      maxMarginSharePct: 35,
      usageLimit: 50,
      used: 8,
      active: true,
      expiresAt: "2027-01-31",
    },
    {
      id: "cp-03",
      code: "BULK8",
      label: "48-piece counter restock",
      kind: "percent",
      value: 8,
      minOrderValue: 100000,
      maxDiscount: 12000,
      maxMarginSharePct: 50,
      usageLimit: 0,
      used: 3,
      active: false,
      expiresAt: "",
    },
  ];
}

export function seedSettings(): StoreSettings {
  return {
    storeName: "Dharmavaram Loom House",
    tagline: "Silk sarees · since 1978",
    phone: "+91 90000 11221",
    email: "wholesale@dharmavaramloomhouse.in",
    gstin: "37ABCDE1234F1Z5",
    address: "Loom House, 14 Silk Market Road, Dharmavaram, Andhra Pradesh 515671",
    brand: seedBrand(),

    minOrderPieces: 6,
    allowPieces: true,
    allowBundles: true,
    defaultBundleSize: 6,
    showStock: true,
    showWeaver: true,

    gstEnabled: true,
    gstRatePct: 5,
    pricesIncludeGst: false,
    freeShippingAbove: 25000,
    shippingFlat: 850,
    pricing: seedPricingStrategy(),
    coupons: seedCoupons(),

    paymentMethods: [
      { id: "upi", label: "UPI", enabled: true, note: "GPay, PhonePe, Paytm", icon: "upi" },
      { id: "card", label: "Card", enabled: true, note: "Credit & debit", icon: "card" },
      { id: "netbanking", label: "Netbanking", enabled: true, note: "All major banks", icon: "bank" },
      {
        id: "neft",
        label: "NEFT / RTGS",
        enabled: true,
        note: "Manual verification in 1 hour",
        icon: "neft",
      },
      {
        id: "cod",
        label: "Cash on delivery",
        enabled: false,
        note: "Not offered to new accounts",
        icon: "cod",
      },
    ],
    codEnabled: false,
    codMaxValue: 15000,
    advanceRequiredPct: 30,

    videoPackingEnabled: true,
    videoPackingFee: 0,
    slotVideoEnabled: true,
    slotVisitEnabled: true,
    slotConfig: seedSlotConfig(),
    /* 30-minute slots, 10:00–19:00 IST. Lunch 1–2 pm and the 5–5:30 pm tea
       break are not bookable, and there are no Sunday slots. */
    slotTimes: [
      "10:00 – 10:30 AM",
      "10:30 – 11:00 AM",
      "11:00 – 11:30 AM",
      "11:30 – 12:00 PM",
      "12:00 – 12:30 PM",
      "12:30 – 01:00 PM",
      "02:00 – 02:30 PM",
      "02:30 – 03:00 PM",
      "03:00 – 03:30 PM",
      "03:30 – 04:00 PM",
      "04:00 – 04:30 PM",
      "04:30 – 05:00 PM",
      "05:30 – 06:00 PM",
      "06:00 – 06:30 PM",
      "06:30 – 07:00 PM",
    ],
    slotsPaused: false,
    slotsPausedNote: "",

    notifySms: true,
    notifyEmail: true,
    notifyWhatsapp: true,
    notifyStages: ["order", "slot", "payment", "packing", "dispatch", "delivery", "return"],
    cartReminderEnabled: true,
    cartReminderHours: 6,

    socials: [
      {
        id: "so-01",
        platform: "instagram",
        label: "Instagram",
        url: "https://instagram.com/dharmavaramloomhouse",
        enabled: true,
      },
      {
        id: "so-02",
        platform: "facebook",
        label: "Facebook",
        url: "https://facebook.com/dharmavaramloomhouse",
        enabled: false,
      },
      {
        id: "so-03",
        platform: "youtube",
        label: "YouTube",
        url: "https://youtube.com/@dharmavaramloomhouse",
        enabled: true,
      },
      {
        id: "so-04",
        platform: "whatsapp",
        label: "WhatsApp",
        url: "https://wa.me/919000011221",
        enabled: true,
      },
    ],
    socialFeedEnabled: true,
    socialFeed: [
      { id: "sf-01", platform: "instagram", type: "reel", count: 6, enabled: true },
      { id: "sf-02", platform: "instagram", type: "post", count: 12, enabled: true },
      { id: "sf-03", platform: "youtube", type: "reel", count: 3, enabled: false },
    ],

    customFields: [
      {
        id: "cf-01",
        label: "Zari purity certificate",
        type: "text",
        scope: "product",
        options: [],
        required: false,
        showOnStorefront: true,
      },
      {
        id: "cf-02",
        label: "Loom number",
        type: "text",
        scope: "product",
        options: [],
        required: false,
        showOnStorefront: false,
      },
      {
        id: "cf-03",
        label: "Delivery landmark",
        type: "text",
        scope: "order",
        options: [],
        required: false,
        showOnStorefront: false,
      },
    ],

    /* Super admin starts with everything on; the owner narrows it per role. */
    permissions: {
      editInventory: true,
      publishProducts: true,
      editPricing: false,
      viewCosts: false,
      editPayments: false,
      editStoreSettings: false,
      editTeam: false,
      manageParties: true,
      manageCategories: false,
      deleteRecords: false,
    },

    modules: {
      weaversPage: true,
      aboutPage: true,
      appointments: true,
      socialFeed: true,
      contactForm: true,
      preOrderEnquiry: true,
    },
  };
}
