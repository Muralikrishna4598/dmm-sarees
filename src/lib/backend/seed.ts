import { EMPLOYEES, SAREES, SUPPLIERS, WEAVERS } from "@/lib/catalog";

import type {
  AdminProduct,
  AdminState,
  ColorDef,
  Employee,
  Enquiry,
  Party,
  PreOrder,
  PurchaseOrder,
  StoreSettings,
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

export function seedProducts(): AdminProduct[] {
  return SAREES.map((saree) => {
    const [bare, freight, other] = COSTS[saree.id] ?? [
      Math.round(saree.pricePerPiece * 0.72),
      65,
      100,
    ];
    return {
      ...saree,
      code: `DLH-${saree.id.replace("dsp-", "")}`,
      active: true,
      bareCost: bare,
      freightPerPiece: freight,
      otherCostPerPiece: other,
      gstPct: 5,
      customValues: {},
    };
  });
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

export function seedSettings(): StoreSettings {
  return {
    storeName: "Dharmavaram Loom House",
    tagline: "Silk sarees · since 1978",
    phone: "+91 90000 11221",
    email: "wholesale@dharmavaramloomhouse.in",
    gstin: "37ABCDE1234F1Z5",
    address: "Loom House, 14 Silk Market Road, Dharmavaram, Andhra Pradesh 515671",

    minOrderPieces: 6,
    allowPieces: true,
    allowBundles: true,
    defaultBuyMode: "pieces",
    defaultBundleSize: 6,
    showStock: true,
    showWeaver: true,

    gstEnabled: true,
    gstRatePct: 5,
    pricesIncludeGst: false,
    freeShippingAbove: 25000,
    shippingFlat: 850,

    paymentMethods: [
      { id: "upi", label: "UPI", enabled: true, note: "GPay, PhonePe, Paytm" },
      { id: "card", label: "Card", enabled: true, note: "Credit & debit, 2% MDR absorbed" },
      { id: "netbanking", label: "Netbanking", enabled: true, note: "All major banks" },
      { id: "neft", label: "NEFT / RTGS", enabled: true, note: "Manual verification in 1 hour" },
      { id: "cod", label: "Cash on delivery", enabled: false, note: "Not offered to new accounts" },
    ],
    codEnabled: false,
    codMaxValue: 15000,
    advanceRequiredPct: 30,

    videoPackingEnabled: true,
    videoPackingFee: 0,
    slotVideoEnabled: true,
    slotVisitEnabled: true,
    /* 30-minute slots, 10:00–19:00 IST, lunch 13:00–14:00, no Sundays. */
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
      "05:00 – 05:30 PM",
      "05:30 – 06:00 PM",
      "06:00 – 06:30 PM",
      "06:30 – 07:00 PM",
    ],

    notifySms: true,
    notifyEmail: true,
    notifyWhatsapp: true,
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
  };
}

export function seedAdminState(): AdminState {
  return {
    settings: seedSettings(),
    products: seedProducts(),
    colors: seedColors(),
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
