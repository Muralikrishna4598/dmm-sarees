import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { useAdmin } from "./backend/store";
import type { StoreSettings } from "./backend/schema";
import { useLedger } from "./cloud/use-ledger";
import { piecesPerUnit, unitPrice, type BuyMode, type Saree } from "./catalog";
import { slotIsDone, thirtyMinuteSlots } from "./slots";

export interface CartLine {
  sareeId: string;
  mode: BuyMode;
  units: number;
}

export interface CartItem extends CartLine {
  saree: Saree;
  pieces: number;
  unitPrice: number;
  lineTotal: number;
  listTotal: number;
}

export interface OrderBuyer {
  business: string;
  contact: string;
  phone: string;
  email: string;
  gst: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
}

export interface OrderLine {
  sareeId: string;
  name: string;
  image: string;
  color: string;
  mode: BuyMode;
  units: number;
  pieces: number;
  unitPrice: number;
  lineTotal: number;
}

export type OrderStatus = "confirmed" | "packing" | "packed" | "shipped" | "delivered";

export interface OrderEvent {
  label: string;
  at: string;
  note?: string;
}

export interface ReturnRequest {
  id: string;
  sareeId: string;
  name: string;
  reason: string;
  note: string;
  status: "requested" | "approved" | "pickup" | "refunded";
  createdAt: string;
  refund: number;
}

export interface OrderNotifications {
  sms: boolean;
  email: boolean;
  whatsapp: boolean;
}

export interface Order {
  id: string;
  createdAt: string;
  lines: OrderLine[];
  buyer: OrderBuyer;
  subtotal: number;
  bulkSavings: number;
  gst: number;
  shipping: number;
  total: number;
  /** Exactly one viewing slot per order. A reschedule replaces it. */
  slot: { date: string; time: string; mode: "video" | "visit" } | null;
  /** Packing-video slot — booked separately from the viewing slot. */
  packingSlot?: { date: string; time: string } | null;
  packaging: "video" | "plain" | null;
  payment: { status: "paid" | "pending"; method: string; reference: string; paidAt?: string };
  status: OrderStatus;
  events: OrderEvent[];
  tracking: { courier: string; awb: string; eta: string } | null;
  returns: ReturnRequest[];
  /** Amount received up front, per the house advance rule. */
  advance?: number;
  /** Charged when the buyer asks for video-verified packing. */
  videoPackingFee?: number;
  /** Team member hosting the video call / packing video. */
  assignedEmployeeId?: string | null;
  notifications?: OrderNotifications;
  customValues?: Record<string, string>;
}

export interface Appointment {
  id: string;
  date: string;
  time: string;
  mode: "video" | "visit";
  orderId: string;
  name: string;
  phone: string;
  notes: string;
  status: "booked" | "completed" | "cancelled";
  createdAt: string;
}

/** The cart is a browser draft; orders and slots live in the buyer's account. */
const CART_KEY = "dsp.cart.v1";

/** Fallbacks only — the live values come from the control room. */
export const GST_RATE = 0.05;
export const FREE_SHIPPING_ABOVE = 25000;
export const SHIPPING_FLAT = 850;

/**
 * Viewing slots: 30 minutes each, 10:00–19:00 IST, closed 13:00–14:00 for lunch.
 * No Sunday slots — the house is shut.
 */
export const SLOT_TIMES = [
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
];

export const SLOT_HOURS_NOTE =
  "Mon–Sat, 10:00 am – 7:00 pm IST · closed 1–2 pm for lunch · no Sunday slots";

export interface SlotDay {
  iso: string;
  day: string;
  date: string;
}

/** The next `count` bookable days, skipping Sundays. */
export function slotDays(count: number): SlotDay[] {
  const out: SlotDay[] = [];
  const cursor = new Date();
  while (out.length < count) {
    if (cursor.getDay() !== 0) {
      out.push({
        iso: `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, "0")}-${String(
          cursor.getDate(),
        ).padStart(2, "0")}`,
        day: cursor.toLocaleDateString("en-IN", { weekday: "short" }),
        date: cursor.toLocaleDateString("en-IN", { day: "2-digit", month: "short" }),
      });
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  return out;
}

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or blocked — demo data stays in memory */
  }
}

function newId(prefix: string): string {
  return `${prefix}-${Math.floor(10000 + Math.random() * 89999)}`;
}

interface StoreValue {
  hydrated: boolean;
  /** The signed-in wholesaler, or null while browsing as a guest. */
  userId: string | null;
  accountEmail: string | null;
  authReady: boolean;
  settings: StoreSettings;
  minPieces: number;
  slotTimes: string[];
  cart: CartItem[];
  cartCount: number;
  cartPieces: number;
  subtotal: number;
  bulkSavings: number;
  gst: number;
  shipping: number;
  total: number;
  addToCart: (sareeId: string, mode: BuyMode, units: number) => void;
  setUnits: (sareeId: string, mode: BuyMode, units: number) => void;
  removeLine: (sareeId: string, mode: BuyMode) => void;
  clearCart: () => void;
  orders: Order[];
  placeOrder: (input: {
    buyer: OrderBuyer;
    slot: Order["slot"];
    payment: Order["payment"];
    /** Optional money taken up front. Zero means "pay after the viewing slot". */
    advancePaid?: number;
    videoPacking?: boolean;
    notifications?: OrderNotifications;
    customValues?: Record<string, string>;
  }) => Order;
  updateOrder: (id: string, patch: Partial<Order>) => void;
  setPackaging: (id: string, packaging: "video" | "plain") => void;
  setPackingSlot: (orderId: string, slot: { date: string; time: string } | null) => void;
  rescheduleSlot: (
    orderId: string,
    slot: { date: string; time: string; mode: "video" | "visit" },
  ) => void;
  requestReturn: (orderId: string, sareeId: string, reason: string, note: string) => void;
  appointments: Appointment[];
  bookAppointment: (input: Omit<Appointment, "id" | "createdAt" | "status">) => Appointment;
  cancelAppointment: (id: string) => void;
}

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const { settings, products } = useAdmin();
  const [hydrated, setHydrated] = useState(false);
  const [lines, setLines] = useState<CartLine[]>([]);
  const { orders, appointments, setOrders, setAppointments, userId, accountEmail, authReady } =
    useLedger(hydrated);

  /* The cart is a browser draft; the ledger belongs to the signed-in account. */
  useEffect(() => {
    setLines(readJson<CartLine[]>(CART_KEY, []));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) writeJson(CART_KEY, lines);
  }, [lines, hydrated]);

  const cart = useMemo<CartItem[]>(() => {
    return lines.flatMap((line) => {
      const saree = products.find((p) => p.id === line.sareeId);
      if (!saree) return [];
      const pieces = piecesPerUnit(saree, line.mode) * line.units;
      const price = unitPrice(saree, line.mode);
      return [
        {
          ...line,
          saree,
          pieces,
          unitPrice: price,
          lineTotal: price * line.units,
          listTotal: saree.pricePerPiece * pieces,
        },
      ];
    });
  }, [lines, products]);

  const subtotal = cart.reduce((a, i) => a + i.lineTotal, 0);
  const bulkSavings = cart.reduce((a, i) => a + (i.listTotal - i.lineTotal), 0);
  const gst =
    settings.gstEnabled && !settings.pricesIncludeGst
      ? Math.round((subtotal * settings.gstRatePct) / 100)
      : 0;
  const shipping =
    subtotal === 0 || subtotal >= settings.freeShippingAbove ? 0 : settings.shippingFlat;
  const total = subtotal + gst + shipping;

  const addToCart = useCallback((sareeId: string, mode: BuyMode, units: number) => {
    setLines((prev) => {
      const existing = prev.find((l) => l.sareeId === sareeId && l.mode === mode);
      if (existing) {
        return prev.map((l) =>
          l.sareeId === sareeId && l.mode === mode
            ? { ...l, units: Math.min(99, l.units + units) }
            : l,
        );
      }
      return [...prev, { sareeId, mode, units }];
    });
  }, []);

  const setUnits = useCallback((sareeId: string, mode: BuyMode, units: number) => {
    setLines((prev) =>
      units <= 0
        ? prev.filter((l) => !(l.sareeId === sareeId && l.mode === mode))
        : prev.map((l) =>
            l.sareeId === sareeId && l.mode === mode
              ? { ...l, units: Math.min(99, Math.max(1, units)) }
              : l,
          ),
    );
  }, []);

  const removeLine = useCallback((sareeId: string, mode: BuyMode) => {
    setLines((prev) => prev.filter((l) => !(l.sareeId === sareeId && l.mode === mode)));
  }, []);

  const clearCart = useCallback(() => setLines([]), []);

  const placeOrder = useCallback<StoreValue["placeOrder"]>(
    ({ buyer, slot, payment, advancePaid, videoPacking, notifications, customValues }) => {
      const orderLines: OrderLine[] = cart.map((i) => ({
        sareeId: i.sareeId,
        name: i.saree.name,
        image: i.saree.images[0] ?? "",
        color: i.saree.color,
        mode: i.mode,
        units: i.units,
        pieces: i.pieces,
        unitPrice: i.unitPrice,
        lineTotal: i.lineTotal,
      }));
      const now = new Date().toISOString();
      const packingFee = videoPacking ? settings.videoPackingFee : 0;
      const orderTotal = total + packingFee;
      const advance =
        payment.status === "paid"
          ? orderTotal
          : Math.min(orderTotal, Math.max(0, Math.round(advancePaid ?? 0)));
      const order: Order = {
        id: newId("DSP"),
        createdAt: now,
        lines: orderLines,
        buyer,
        subtotal,
        bulkSavings,
        gst,
        shipping,
        total: orderTotal,
        slot,
        packaging: videoPacking === undefined ? null : videoPacking ? "video" : "plain",
        payment,
        status: "confirmed",
        events: [
          { label: "Order confirmed", at: now },
          ...(payment.status === "paid" ? [{ label: "Payment received", at: now }] : []),
          ...(advance > 0 && payment.status === "pending"
            ? [
                {
                  label: `Advance received · ₹${advance.toLocaleString("en-IN")} · balance after the viewing slot`,
                  at: now,
                },
              ]
            : []),
          ...(slot
            ? [
                {
                  label: `Viewing slot booked · ${slot.mode === "video" ? "Video call" : "Showroom visit"}`,
                  at: now,
                },
              ]
            : []),
        ],
        tracking: null,
        returns: [],
        advance,
        videoPackingFee: packingFee,
        assignedEmployeeId: null,
        notifications: notifications ?? {
          sms: settings.notifySms,
          email: settings.notifyEmail,
          whatsapp: settings.notifyWhatsapp,
        },
        customValues: customValues ?? {},
      };
      setOrders((prev) => [order, ...prev]);
      setLines([]);
      return order;
    },
    [cart, subtotal, bulkSavings, gst, shipping, total, settings],
  );

  const updateOrder = useCallback((id: string, patch: Partial<Order>) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, ...patch } : o)));
  }, []);

  const setPackaging = useCallback((id: string, packaging: "video" | "plain") => {
    const now = new Date().toISOString();
    setOrders((prev) =>
      prev.map((o) =>
        o.id === id
          ? {
              ...o,
              packaging,
              status: "packing",
              events: [
                ...o.events,
                {
                  label:
                    packaging === "video"
                      ? "Packing started · video verification requested"
                      : "Packing started · standard (no video)",
                  at: now,
                },
              ],
            }
          : o,
      ),
    );
  }, []);

  const requestReturn = useCallback(
    (orderId: string, sareeId: string, reason: string, note: string) => {
      const now = new Date().toISOString();
      setOrders((prev) =>
        prev.map((o) => {
          if (o.id !== orderId) return o;
          const line = o.lines.find((l) => l.sareeId === sareeId);
          const refund = line ? Math.round(line.lineTotal * 0.92) : 0;
          const request: ReturnRequest = {
            id: newId("RET"),
            sareeId,
            name: line?.name ?? "Saree",
            reason,
            note,
            status: "requested",
            createdAt: now,
            refund,
          };
          return {
            ...o,
            returns: [request, ...o.returns],
            events: [...o.events, { label: `Return requested · ${line?.name ?? ""}`, at: now }],
          };
        }),
      );
    },
    [],
  );

  /** ONE SLOT PER ORDER — booking again for the same order reschedules it. */
  const bookAppointment = useCallback<StoreValue["bookAppointment"]>(
    (input) => {
      const now = new Date().toISOString();
      const existing = input.orderId
        ? appointments.find((a) => a.orderId === input.orderId && a.status === "booked")
        : undefined;
      const appointment: Appointment = existing
        ? { ...existing, ...input }
        : { ...input, id: newId("APT"), createdAt: now, status: "booked" };
      setAppointments((prev) =>
        existing
          ? prev.map((a) => (a.id === existing.id ? appointment : a))
          : [appointment, ...prev],
      );
      if (input.orderId) {
        setOrders((prev) =>
          prev.map((o) =>
            o.id === input.orderId
              ? { ...o, slot: { date: input.date, time: input.time, mode: input.mode } }
              : o,
          ),
        );
      }
      return appointment;
    },
    [appointments],
  );

  /** Cancel is only possible before the slot starts. */
  const cancelAppointment = useCallback(
    (id: string) => {
      const target = appointments.find((a) => a.id === id);
      if (!target || slotIsDone({ date: target.date, time: target.time })) return;
      setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, status: "cancelled" } : a)));
      if (target.orderId) {
        setOrders((prev) => prev.map((o) => (o.id === target.orderId ? { ...o, slot: null } : o)));
      }
    },
    [appointments],
  );

  /** Packing video slot — separate from the viewing slot. */
  const setPackingSlot = useCallback<StoreValue["setPackingSlot"]>((orderId, slot) => {
    const now = new Date().toISOString();
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              packingSlot: slot,
              events: [
                ...o.events,
                {
                  label: slot
                    ? `Packing video slot · ${slot.date} · ${slot.time}`
                    : "Packing video slot cleared",
                  at: now,
                },
              ],
            }
          : o,
      ),
    );
  }, []);

  /** Moving a slot replaces it — an order never holds two. */
  const rescheduleSlot = useCallback<StoreValue["rescheduleSlot"]>(
    (orderId, slot) => {
      const now = new Date().toISOString();
      const order = orders.find((o) => o.id === orderId);
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? {
                ...o,
                slot,
                events: [
                  ...o.events,
                  { label: `Slot moved · ${slot.date} · ${slot.time}`, at: now },
                ],
              }
            : o,
        ),
      );
      setAppointments((prev) => {
        const existing = prev.find((a) => a.orderId === orderId && a.status === "booked");
        if (existing) {
          return prev.map((a) =>
            a.id === existing.id ? { ...a, date: slot.date, time: slot.time, mode: slot.mode } : a,
          );
        }
        if (!order) return prev;
        return [
          {
            id: newId("APT"),
            date: slot.date,
            time: slot.time,
            mode: slot.mode,
            orderId,
            name: order.buyer.contact,
            phone: order.buyer.phone,
            notes: "Booked from the order page",
            status: "booked",
            createdAt: now,
          },
          ...prev,
        ];
      });
    },
    [orders],
  );

  const value: StoreValue = {
    hydrated,
    userId,
    accountEmail,
    authReady,
    settings,
    minPieces: settings.minOrderPieces,
    slotTimes: thirtyMinuteSlots(
      settings.slotTimes.length > 0 ? settings.slotTimes : SLOT_TIMES,
      SLOT_TIMES,
    ),
    cart,
    cartCount: cart.reduce((a, i) => a + i.units, 0),
    cartPieces: cart.reduce((a, i) => a + i.pieces, 0),
    subtotal,
    bulkSavings,
    gst,
    shipping,
    total,
    addToCart,
    setUnits,
    removeLine,
    clearCart,
    orders,
    placeOrder,
    updateOrder,
    setPackaging,
    setPackingSlot,
    rescheduleSlot,
    requestReturn,
    appointments,
    bookAppointment,
    cancelAppointment,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}

export function orderStatusLabel(status: OrderStatus): string {
  switch (status) {
    case "confirmed":
      return "Confirmed";
    case "packing":
      return "Packing";
    case "packed":
      return "Packed";
    case "shipped":
      return "Shipped";
    case "delivered":
      return "Delivered";
  }
}

export const ORDER_STEPS: OrderStatus[] = [
  "confirmed",
  "packing",
  "packed",
  "shipped",
  "delivered",
];
