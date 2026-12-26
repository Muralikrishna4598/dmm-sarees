import { supabase } from "@/integrations/supabase/client";
import type { Appointment, Order, OrderBuyer, OrderNotifications, OrderStatus } from "@/lib/store";

/**
 * CLOUD LEDGER — orders, slots and returns for the signed-in buyer.
 *
 * Every read and write goes through the browser client, so row-level security
 * scopes it to `auth.uid()`: one wholesaler can never see another's ledger.
 */

/* ------------------------------------------------------------------- types */

type QueryResult<T> = { data: T | null; error: { message: string } | null };

interface Query<T> extends PromiseLike<QueryResult<T>> {
  select(columns?: string): Query<T>;
  single(): PromiseLike<QueryResult<T>>;
  order(column: string, options?: { ascending?: boolean }): Query<T>;
  eq(column: string, value: unknown): Query<T>;
  delete(): Query<T>;
  upsert(row: unknown, options?: { onConflict?: string }): Query<T>;
  insert(rows: unknown): Query<T>;
}

interface CloudDb {
  from(table: string): Query<unknown>;
}

/**
 * The generated Database types are rewritten after every migration, so the
 * client is narrowed here instead of fighting the jsonb column types.
 */
const db = supabase as unknown as CloudDb;

interface LineRow {
  saree_id: string;
  name: string;
  image: string;
  color: string;
  mode: "pieces" | "bundle";
  units: number;
  pieces: number;
  unit_price: number;
  line_total: number;
  position: number;
}

interface EventRow {
  label: string;
  note: string | null;
  happened_at: string;
  position: number;
}

interface ReturnRow {
  code: string;
  saree_id: string;
  name: string;
  reason: string;
  note: string;
  status: "requested" | "approved" | "pickup" | "refunded";
  refund: number;
  created_at: string;
}

interface OrderRow {
  id: string;
  code: string;
  buyer: OrderBuyer | null;
  subtotal: number;
  bulk_savings: number;
  gst: number;
  shipping: number;
  total: number;
  advance: number;
  video_packing_fee: number;
  packaging: "video" | "plain" | null;
  status: OrderStatus;
  slot_date: string | null;
  slot_time: string | null;
  slot_mode: "video" | "visit" | null;
  packing_slot_date: string | null;
  packing_slot_time: string | null;
  payment: Order["payment"] | null;
  tracking: Order["tracking"];
  notifications: OrderNotifications | null;
  custom_values: Record<string, string> | null;
  assigned_employee_id: string | null;
  created_at: string;
  order_lines?: LineRow[];
  order_events?: EventRow[];
  order_returns?: ReturnRow[];
}

interface AppointmentRow {
  code: string;
  order_code: string;
  slot_date: string;
  slot_time: string;
  mode: "video" | "visit";
  name: string;
  phone: string;
  notes: string;
  status: "booked" | "completed" | "cancelled";
  created_at: string;
}

/* ----------------------------------------------------------------- mapping */

function mapOrder(row: OrderRow): Order {
  const lines = [...(row.order_lines ?? [])]
    .sort((a, b) => a.position - b.position)
    .map((line) => ({
      sareeId: line.saree_id,
      name: line.name,
      image: line.image,
      color: line.color,
      mode: line.mode,
      units: line.units,
      pieces: line.pieces,
      unitPrice: line.unit_price,
      lineTotal: line.line_total,
    }));

  const events = [...(row.order_events ?? [])]
    .sort((a, b) => a.position - b.position)
    .map((event) => ({
      label: event.label,
      at: event.happened_at,
      ...(event.note ? { note: event.note } : {}),
    }));

  const returns = [...(row.order_returns ?? [])]
    .sort((a, b) => (a.created_at < b.created_at ? 1 : -1))
    .map((item) => ({
      id: item.code,
      sareeId: item.saree_id,
      name: item.name,
      reason: item.reason,
      note: item.note,
      status: item.status,
      createdAt: item.created_at,
      refund: item.refund,
    }));

  return {
    id: row.code,
    createdAt: row.created_at,
    lines,
    buyer: row.buyer ?? {
      business: "",
      contact: "",
      phone: "",
      email: "",
      gst: "",
      address: "",
      city: "",
      state: "",
      pincode: "",
    },
    subtotal: row.subtotal,
    bulkSavings: row.bulk_savings,
    gst: row.gst,
    shipping: row.shipping,
    total: row.total,
    slot:
      row.slot_date && row.slot_time
        ? { date: row.slot_date, time: row.slot_time, mode: row.slot_mode ?? "video" }
        : null,
    packingSlot:
      row.packing_slot_date && row.packing_slot_time
        ? { date: row.packing_slot_date, time: row.packing_slot_time }
        : null,
    packaging: row.packaging,
    payment: row.payment ?? { status: "pending", method: "Not chosen", reference: "" },
    status: row.status,
    events,
    tracking: row.tracking ?? null,
    returns,
    advance: row.advance,
    videoPackingFee: row.video_packing_fee,
    assignedEmployeeId: row.assigned_employee_id,
    ...(row.notifications ? { notifications: row.notifications } : {}),
    customValues: row.custom_values ?? {},
  };
}

function orderRow(order: Order) {
  return {
    code: order.id,
    buyer: order.buyer,
    subtotal: order.subtotal,
    bulk_savings: order.bulkSavings,
    gst: order.gst,
    shipping: order.shipping,
    total: order.total,
    advance: order.advance ?? 0,
    video_packing_fee: order.videoPackingFee ?? 0,
    packaging: order.packaging,
    status: order.status,
    slot_date: order.slot?.date ?? null,
    slot_time: order.slot?.time ?? null,
    slot_mode: order.slot?.mode ?? null,
    packing_slot_date: order.packingSlot?.date ?? null,
    packing_slot_time: order.packingSlot?.time ?? null,
    payment: order.payment,
    tracking: order.tracking,
    notifications: order.notifications ?? null,
    custom_values: order.customValues ?? {},
    assigned_employee_id: order.assignedEmployeeId ?? null,
    created_at: order.createdAt,
    updated_at: new Date().toISOString(),
  };
}

/* ------------------------------------------------------------------- reads */

export async function loadOrders(): Promise<Order[]> {
  const { data, error } = await db
    .from("orders")
    .select("*, order_lines(*), order_events(*), order_returns(*)")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return ((data ?? []) as OrderRow[]).map(mapOrder);
}

export async function loadAppointments(): Promise<Appointment[]> {
  const { data, error } = await db
    .from("appointments")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return ((data ?? []) as AppointmentRow[]).map((row) => ({
    id: row.code,
    date: row.slot_date,
    time: row.slot_time,
    mode: row.mode,
    orderId: row.order_code,
    name: row.name,
    phone: row.phone,
    notes: row.notes,
    status: row.status,
    createdAt: row.created_at,
  }));
}

/* ------------------------------------------------------------------ writes */

/** Upsert one order and replace its lines, timeline and claims. */
async function saveOrder(order: Order): Promise<void> {
  const { data, error } = await db
    .from("orders")
    .upsert(orderRow(order), { onConflict: "user_id,code" })
    .select("id")
    .single();
  if (error) throw new Error(error.message);

  const row = data as { id: string } | null;
  if (!row) throw new Error("Order could not be saved");

  await db.from("order_lines").delete().eq("order_id", row.id);
  await db.from("order_events").delete().eq("order_id", row.id);
  await db.from("order_returns").delete().eq("order_id", row.id);

  if (order.lines.length > 0) {
    const { error: lineError } = await db.from("order_lines").insert(
      order.lines.map((line, index) => ({
        order_id: row.id,
        saree_id: line.sareeId,
        name: line.name,
        image: line.image,
        color: line.color,
        mode: line.mode,
        units: line.units,
        pieces: line.pieces,
        unit_price: line.unitPrice,
        line_total: line.lineTotal,
        position: index,
      })),
    );
    if (lineError) throw new Error(lineError.message);
  }

  if (order.events.length > 0) {
    const { error: eventError } = await db.from("order_events").insert(
      order.events.map((event, index) => ({
        order_id: row.id,
        label: event.label,
        note: event.note ?? null,
        happened_at: event.at,
        position: index,
      })),
    );
    if (eventError) throw new Error(eventError.message);
  }

  if (order.returns.length > 0) {
    const { error: returnError } = await db.from("order_returns").insert(
      order.returns.map((item) => ({
        order_id: row.id,
        code: item.id,
        saree_id: item.sareeId,
        name: item.name,
        reason: item.reason,
        note: item.note,
        status: item.status,
        refund: item.refund,
        created_at: item.createdAt,
      })),
    );
    if (returnError) throw new Error(returnError.message);
  }
}

export async function saveOrders(orders: Order[]): Promise<void> {
  for (const order of orders) {
    await saveOrder(order);
  }
}

export async function saveAppointments(appointments: Appointment[]): Promise<void> {
  if (appointments.length === 0) return;
  const { error } = await db.from("appointments").upsert(
    appointments.map((item) => ({
      code: item.id,
      order_code: item.orderId,
      slot_date: item.date,
      slot_time: item.time,
      mode: item.mode,
      name: item.name,
      phone: item.phone,
      notes: item.notes,
      status: item.status,
      created_at: item.createdAt,
    })),
    { onConflict: "user_id,code" },
  );
  if (error) throw new Error(error.message);
}

/* ---------------------------------------------------------------- profile */

export interface BuyerProfile {
  business: string;
  contact: string;
  phone: string;
  gstin: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
}

export async function loadProfile(userId: string): Promise<BuyerProfile | null> {
  const { data, error } = await db.from("profiles").select("*").eq("id", userId).single();
  if (error) return null;
  const row = data as (BuyerProfile & { id: string }) | null;
  if (!row) return null;
  return {
    business: row.business,
    contact: row.contact,
    phone: row.phone,
    gstin: row.gstin,
    address: row.address,
    city: row.city,
    state: row.state,
    pincode: row.pincode,
  };
}

export async function saveProfile(userId: string, profile: BuyerProfile): Promise<void> {
  const { error } = await db
    .from("profiles")
    .upsert({ id: userId, ...profile, updated_at: new Date().toISOString() });
  if (error) throw new Error(error.message);
}
