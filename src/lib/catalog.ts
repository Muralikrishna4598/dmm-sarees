export type SareeTag = "best-seller" | "new-arrival" | "limited";

export interface Saree {
  id: string;
  slug: string;
  name: string;
  weaverId: string;
  weaver: string;
  village: string;
  fabric: string;
  color: string;
  colorHex: string;
  border: string;
  zari: string;
  weightGrams: number;
  pricePerPiece: number;
  mrpPerPiece: number;
  bundleSize: number;
  bundleDiscountPct: number;
  images: string[];
  tags: SareeTag[];
  stockPieces: number;
  description: string;
  pallu: string;
  blouse: string;
  rating: number;
  reviews: number;
  soldThisMonth: number;
  weaveDays: number;
}

export type BuyMode = "pieces" | "bundle";

export const IMAGES = {
  hero: "https://vibe.filesafe.space/1798285505553237691/assets/e92e8c3f-c45e-41c9-a6d2-47c2fe8d57e4.png",
  maroon:
    "https://vibe.filesafe.space/1798285505553237691/assets/b2da89c9-4181-4b5c-9529-2429df33f922.png",
  teal: "https://vibe.filesafe.space/1798285505553237691/assets/5fd65a9a-77b4-4126-80a5-9009c63a64f7.png",
  emerald:
    "https://vibe.filesafe.space/1798285505553237691/assets/d7745dbc-7e32-478a-a551-885d7073bcda.png",
  magenta:
    "https://vibe.filesafe.space/1798285505553237691/assets/3ea01b4f-5ee6-4db1-84e8-b7b2601ee1fc.png",
  ivory:
    "https://vibe.filesafe.space/1798285505553237691/assets/b4d7a149-bc65-4af7-9ef5-c41774a8441a.png",
  indigo:
    "https://vibe.filesafe.space/1798285505553237691/assets/a54158bf-4e4d-4c60-86f6-3b5352e719a1.png",
  loom: "https://vibe.filesafe.space/1798285505553237691/assets/d8362ff4-040c-4c1d-a144-2a2cb9fb614f.png",
} as const;

export const SAREES: Saree[] = [
  {
    id: "dsp-101",
    slug: "kalyani-oxblood-temple",
    name: "Kalyani Oxblood Temple",
    weaverId: "wv-01",
    weaver: "Lakshmi Devi",
    village: "Dharmavaram",
    fabric: "Pure silk · 3-ply",
    color: "Oxblood Maroon",
    colorHex: "#6d1a24",
    border: 'Broad 9" gold temple border',
    zari: "Tested 2g gold zari",
    weightGrams: 720,
    pricePerPiece: 4850,
    mrpPerPiece: 6400,
    bundleSize: 6,
    bundleDiscountPct: 8,
    images: [IMAGES.maroon, IMAGES.ivory, IMAGES.loom],
    tags: ["best-seller"],
    stockPieces: 148,
    description:
      "Our house classic. A deep oxblood body in 3-ply silk with a broad temple border worked in tested gold zari — the saree most of our retailers reorder every season.",
    pallu: "Korvai pallu with rudraksha motifs",
    blouse: "0.8 m contrast blouse piece",
    rating: 4.9,
    reviews: 214,
    soldThisMonth: 96,
    weaveDays: 12,
  },
  {
    id: "dsp-102",
    slug: "neelambari-peacock-check",
    name: "Neelambari Peacock Check",
    weaverId: "wv-02",
    weaver: "Ramanamma",
    village: "Venkatagiri",
    fabric: "Pure silk · 3-ply",
    color: "Peacock Teal",
    colorHex: "#0f5a63",
    border: "Mustard contrast border",
    zari: "Half-fine silver-gilt zari",
    weightGrams: 690,
    pricePerPiece: 5200,
    mrpPerPiece: 6900,
    bundleSize: 6,
    bundleDiscountPct: 8,
    images: [IMAGES.teal, IMAGES.indigo, IMAGES.loom],
    tags: ["new-arrival"],
    stockPieces: 92,
    description:
      "A checked teal body lifted by a mustard contrast border. Woven on a pit loom over eleven days, this is the piece buyers photograph most at our viewing room.",
    pallu: "Peacock-and-vine pallu",
    blouse: "0.8 m mustard blouse piece",
    rating: 4.8,
    reviews: 87,
    soldThisMonth: 61,
    weaveDays: 11,
  },
  {
    id: "dsp-103",
    slug: "vanam-emerald-mango",
    name: "Vanam Emerald Mango",
    weaverId: "wv-03",
    weaver: "Srinivas Rao",
    village: "Dharmavaram",
    fabric: "Pure silk · 4-ply",
    color: "Emerald Green",
    colorHex: "#14563c",
    border: "Antique gold zari border",
    zari: "Tested 3g gold zari",
    weightGrams: 780,
    pricePerPiece: 6400,
    mrpPerPiece: 8600,
    bundleSize: 4,
    bundleDiscountPct: 6,
    images: [IMAGES.emerald, IMAGES.ivory, IMAGES.loom],
    tags: ["best-seller"],
    stockPieces: 64,
    description:
      "Heavier 4-ply emerald silk with a mango-motif pallu in antique zari. A bridal-adjacent piece that sells at premium counters without discounting.",
    pallu: "Mango (paisley) pallu, korvai joint",
    blouse: "0.8 m gold blouse piece",
    rating: 4.9,
    reviews: 156,
    soldThisMonth: 44,
    weaveDays: 16,
  },
  {
    id: "dsp-104",
    slug: "rukmini-magenta-zari",
    name: "Rukmini Magenta Zari",
    weaverId: "wv-04",
    weaver: "Padmavathi",
    village: "Punganur",
    fabric: "Pure silk · 3-ply",
    color: "Magenta Pink",
    colorHex: "#a01f5c",
    border: "Silver & gold dual border",
    zari: "Half-fine zari",
    weightGrams: 660,
    pricePerPiece: 4200,
    mrpPerPiece: 5600,
    bundleSize: 6,
    bundleDiscountPct: 10,
    images: [IMAGES.magenta, IMAGES.maroon, IMAGES.loom],
    tags: [],
    stockPieces: 210,
    description:
      "The volume seller for festive counters. Bright magenta with a dual silver-gold border, priced so retailers keep a healthy margin at ₹6,999 MRP.",
    pallu: "Butta pallu with zari stripes",
    blouse: "0.8 m magenta blouse piece",
    rating: 4.7,
    reviews: 302,
    soldThisMonth: 128,
    weaveDays: 9,
  },
  {
    id: "dsp-105",
    slug: "kashi-ivory-brocade",
    name: "Kashi Ivory Brocade",
    weaverId: "wv-05",
    weaver: "Anitha Bai",
    village: "Madanapalle",
    fabric: "Pure silk · 4-ply",
    color: "Ivory Cream",
    colorHex: "#efe3cd",
    border: "Purple & gold zari border",
    zari: "Tested 3g gold zari",
    weightGrams: 810,
    pricePerPiece: 7100,
    mrpPerPiece: 9400,
    bundleSize: 4,
    bundleDiscountPct: 6,
    images: [IMAGES.ivory, IMAGES.magenta, IMAGES.loom],
    tags: ["new-arrival", "limited"],
    stockPieces: 38,
    description:
      "An ivory brocade body with fine gold butta all over and a deep purple border. Woven to order in small lots — 38 pieces in the current batch.",
    pallu: "Brocade pallu with gold butta",
    blouse: "0.8 m purple blouse piece",
    rating: 5,
    reviews: 41,
    soldThisMonth: 22,
    weaveDays: 18,
  },
  {
    id: "dsp-106",
    slug: "rajarani-indigo-peacock",
    name: "Rajarani Indigo Peacock",
    weaverId: "wv-03",
    weaver: "Srinivas Rao",
    village: "Dharmavaram",
    fabric: "Pure silk · 3-ply",
    color: "Royal Indigo",
    colorHex: "#1d2f63",
    border: "Copper-gold zari border",
    zari: "Tested 2g gold zari",
    weightGrams: 700,
    pricePerPiece: 5650,
    mrpPerPiece: 7400,
    bundleSize: 6,
    bundleDiscountPct: 8,
    images: [IMAGES.indigo, IMAGES.teal, IMAGES.loom],
    tags: [],
    stockPieces: 118,
    description:
      "Indigo body with a copper-gold border and a peacock pallu. A strong evening-wear seller in metro retail counters.",
    pallu: "Peacock pallu with copper zari",
    blouse: "0.8 m indigo blouse piece",
    rating: 4.8,
    reviews: 74,
    soldThisMonth: 53,
    weaveDays: 13,
  },
  {
    id: "dsp-107",
    slug: "dharmavaram-classic-maroon",
    name: "Dharmavaram Classic Maroon",
    weaverId: "wv-01",
    weaver: "Lakshmi Devi",
    village: "Dharmavaram",
    fabric: "Pure silk · 2-ply",
    color: "Deep Maroon",
    colorHex: "#5c1a1a",
    border: "Narrow gold zari border",
    zari: "Half-fine zari",
    weightGrams: 620,
    pricePerPiece: 3950,
    mrpPerPiece: 5200,
    bundleSize: 8,
    bundleDiscountPct: 12,
    images: [IMAGES.maroon, IMAGES.emerald, IMAGES.loom],
    tags: ["best-seller"],
    stockPieces: 260,
    description:
      "The entry price point that keeps counters full. Classic maroon with a narrow gold border — our highest-volume line, always in stock.",
    pallu: "Plain zari pallu",
    blouse: "0.8 m maroon blouse piece",
    rating: 4.6,
    reviews: 388,
    soldThisMonth: 176,
    weaveDays: 7,
  },
  {
    id: "dsp-108",
    slug: "kanchi-teal-check",
    name: "Kanchi Teal Check",
    weaverId: "wv-02",
    weaver: "Ramanamma",
    village: "Venkatagiri",
    fabric: "Pure silk · 3-ply",
    color: "Deep Teal",
    colorHex: "#0d4f52",
    border: "Gold tissue border",
    zari: "Tested 2g gold zari",
    weightGrams: 675,
    pricePerPiece: 4600,
    mrpPerPiece: 6100,
    bundleSize: 6,
    bundleDiscountPct: 9,
    images: [IMAGES.teal, IMAGES.ivory, IMAGES.loom],
    tags: ["new-arrival"],
    stockPieces: 84,
    description:
      "A quieter teal with a gold tissue border — the piece buyers pick for day weddings and gifting.",
    pallu: "Tissue pallu with zari checks",
    blouse: "0.8 m teal blouse piece",
    rating: 4.7,
    reviews: 58,
    soldThisMonth: 39,
    weaveDays: 10,
  },
  {
    id: "dsp-109",
    slug: "harini-emerald-gold",
    name: "Harini Emerald Gold",
    weaverId: "wv-04",
    weaver: "Padmavathi",
    village: "Punganur",
    fabric: "Pure silk · 3-ply",
    color: "Bottle Green",
    colorHex: "#1c5c3f",
    border: "Broad gold zari border",
    zari: "Tested 2g gold zari",
    weightGrams: 730,
    pricePerPiece: 5900,
    mrpPerPiece: 7800,
    bundleSize: 6,
    bundleDiscountPct: 8,
    images: [IMAGES.emerald, IMAGES.indigo, IMAGES.loom],
    tags: [],
    stockPieces: 96,
    description:
      "Bottle green with a broad gold border and fine vine butta. Reliable festive stock with a 32% retail margin at MRP.",
    pallu: "Vine butta pallu",
    blouse: "0.8 m green blouse piece",
    rating: 4.8,
    reviews: 112,
    soldThisMonth: 67,
    weaveDays: 12,
  },
  {
    id: "dsp-110",
    slug: "meenakshi-magenta-silk",
    name: "Meenakshi Magenta Silk",
    weaverId: "wv-05",
    weaver: "Anitha Bai",
    village: "Madanapalle",
    fabric: "Pure silk · 3-ply",
    color: "Rose Magenta",
    colorHex: "#b02a63",
    border: "Gold rudraksha border",
    zari: "Half-fine zari",
    weightGrams: 655,
    pricePerPiece: 4450,
    mrpPerPiece: 5900,
    bundleSize: 6,
    bundleDiscountPct: 10,
    images: [IMAGES.magenta, IMAGES.ivory, IMAGES.loom],
    tags: ["best-seller"],
    stockPieces: 174,
    description:
      "Rose magenta with a rudraksha-motif border. A dependable repeat order for wedding-season retail.",
    pallu: "Rudraksha pallu",
    blouse: "0.8 m rose blouse piece",
    rating: 4.7,
    reviews: 197,
    soldThisMonth: 104,
    weaveDays: 9,
  },
  {
    id: "dsp-111",
    slug: "sita-ivory-gold",
    name: "Sita Ivory Gold",
    weaverId: "wv-01",
    weaver: "Lakshmi Devi",
    village: "Dharmavaram",
    fabric: "Pure silk · 4-ply",
    color: "Warm Ivory",
    colorHex: "#e8dcc4",
    border: "Gold tissue border",
    zari: "Tested 3g gold zari",
    weightGrams: 795,
    pricePerPiece: 6800,
    mrpPerPiece: 8900,
    bundleSize: 4,
    bundleDiscountPct: 6,
    images: [IMAGES.ivory, IMAGES.emerald, IMAGES.loom],
    tags: ["limited"],
    stockPieces: 44,
    description:
      "An ivory 4-ply silk with gold tissue border, woven for muhurtham gifting. Small batch, hand-finished fall and pico included.",
    pallu: "Gold tissue pallu",
    blouse: "0.8 m ivory blouse piece",
    rating: 4.9,
    reviews: 63,
    soldThisMonth: 28,
    weaveDays: 17,
  },
  {
    id: "dsp-112",
    slug: "bala-indigo-copper",
    name: "Bala Indigo Copper",
    weaverId: "wv-02",
    weaver: "Ramanamma",
    village: "Venkatagiri",
    fabric: "Pure silk · 3-ply",
    color: "Midnight Indigo",
    colorHex: "#233a6b",
    border: "Copper zari border",
    zari: "Half-fine copper zari",
    weightGrams: 685,
    pricePerPiece: 5100,
    mrpPerPiece: 6700,
    bundleSize: 6,
    bundleDiscountPct: 8,
    images: [IMAGES.indigo, IMAGES.maroon, IMAGES.loom],
    tags: ["new-arrival"],
    stockPieces: 76,
    description:
      "Midnight indigo with a copper zari border — a modern counter piece that photographs beautifully under warm light.",
    pallu: "Copper stripe pallu",
    blouse: "0.8 m indigo blouse piece",
    rating: 4.8,
    reviews: 49,
    soldThisMonth: 34,
    weaveDays: 11,
  },
];

export interface Weaver {
  id: string;
  name: string;
  village: string;
  looms: number;
  since: number;
  specialty: string;
  rating: number;
  piecesThisMonth: number;
  pendingPayout: number;
  phone: string;
  cluster: string;
}

export const WEAVERS: Weaver[] = [
  {
    id: "wv-01",
    name: "Lakshmi Devi",
    village: "Dharmavaram",
    looms: 6,
    since: 2011,
    specialty: "Temple borders, korvai pallu",
    rating: 4.9,
    piecesThisMonth: 62,
    pendingPayout: 184000,
    phone: "+91 90000 11221",
    cluster: "Dharmavaram North",
  },
  {
    id: "wv-02",
    name: "Ramanamma",
    village: "Venkatagiri",
    looms: 4,
    since: 2014,
    specialty: "Checks, tissue borders",
    rating: 4.8,
    piecesThisMonth: 48,
    pendingPayout: 126500,
    phone: "+91 90000 33445",
    cluster: "Venkatagiri",
  },
  {
    id: "wv-03",
    name: "Srinivas Rao",
    village: "Dharmavaram",
    looms: 8,
    since: 2008,
    specialty: "4-ply bridal, mango pallu",
    rating: 4.9,
    piecesThisMonth: 74,
    pendingPayout: 246000,
    phone: "+91 90000 55667",
    cluster: "Dharmavaram South",
  },
  {
    id: "wv-04",
    name: "Padmavathi",
    village: "Punganur",
    looms: 5,
    since: 2016,
    specialty: "Volume festive lines",
    rating: 4.7,
    piecesThisMonth: 88,
    pendingPayout: 158000,
    phone: "+91 90000 77889",
    cluster: "Punganur",
  },
  {
    id: "wv-05",
    name: "Anitha Bai",
    village: "Madanapalle",
    looms: 3,
    since: 2018,
    specialty: "Brocade, ivory muhurtham",
    rating: 4.8,
    piecesThisMonth: 34,
    pendingPayout: 112000,
    phone: "+91 90000 99001",
    cluster: "Madanapalle",
  },
];

export interface Employee {
  id: string;
  name: string;
  role: string;
  phone: string;
  salary: number;
  joined: string;
  weavers: string[];
  status: "active" | "on-leave";
  attendance: number;
}

export const EMPLOYEES: Employee[] = [
  {
    id: "emp-01",
    name: "Bhaskar Reddy",
    role: "Cluster supervisor",
    phone: "+91 90123 44556",
    salary: 42000,
    joined: "2016-04-11",
    weavers: ["wv-01", "wv-03"],
    status: "active",
    attendance: 96,
  },
  {
    id: "emp-02",
    name: "Sailaja Kumari",
    role: "Quality & zari testing",
    phone: "+91 90123 66778",
    salary: 36500,
    joined: "2018-08-02",
    weavers: ["wv-02", "wv-05"],
    status: "active",
    attendance: 98,
  },
  {
    id: "emp-03",
    name: "Imran Shaikh",
    role: "Packing & dispatch",
    phone: "+91 90123 88990",
    salary: 28000,
    joined: "2020-01-20",
    weavers: [],
    status: "active",
    attendance: 92,
  },
  {
    id: "emp-04",
    name: "Devi Prasad",
    role: "Weaver relations",
    phone: "+91 90123 11223",
    salary: 31000,
    joined: "2019-06-15",
    weavers: ["wv-04"],
    status: "on-leave",
    attendance: 84,
  },
];

export interface Supplier {
  id: string;
  name: string;
  material: string;
  city: string;
  leadTimeDays: number;
  rate: string;
  reliability: number;
}

export const SUPPLIERS: Supplier[] = [
  {
    id: "sup-01",
    name: "Sri Balaji Zari Works",
    material: "Tested gold zari",
    city: "Surat",
    leadTimeDays: 9,
    rate: "₹4,150 / kg",
    reliability: 97,
  },
  {
    id: "sup-02",
    name: "Karnataka Silk Twisting",
    material: "3-ply & 4-ply silk yarn",
    city: "Ramanagara",
    leadTimeDays: 6,
    rate: "₹3,280 / kg",
    reliability: 94,
  },
  {
    id: "sup-03",
    name: "Vidya Dye House",
    material: "Colour-fast dyeing",
    city: "Tirupur",
    leadTimeDays: 4,
    rate: "₹96 / saree",
    reliability: 91,
  },
  {
    id: "sup-04",
    name: "Anand Packaging Co.",
    material: "Muslin bags, boxes",
    city: "Bengaluru",
    leadTimeDays: 3,
    rate: "₹38 / unit",
    reliability: 99,
  },
];

export function getSaree(slugOrId: string): Saree | undefined {
  return SAREES.find((s) => s.slug === slugOrId || s.id === slugOrId);
}

export function piecesPerUnit(saree: Saree, mode: BuyMode): number {
  return mode === "bundle" ? saree.bundleSize : 1;
}

export function unitPrice(saree: Saree, mode: BuyMode): number {
  if (mode === "pieces") return saree.pricePerPiece;
  const gross = saree.pricePerPiece * saree.bundleSize;
  return Math.round(gross * (1 - saree.bundleDiscountPct / 100));
}

export function savingsPerUnit(saree: Saree, mode: BuyMode): number {
  return saree.pricePerPiece * piecesPerUnit(saree, mode) - unitPrice(saree, mode);
}

export const COLORS = Array.from(new Set(SAREES.map((s) => s.color)));
export const FABRICS = Array.from(new Set(SAREES.map((s) => s.fabric)));
