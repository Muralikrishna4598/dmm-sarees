/* eslint-disable @typescript-eslint/no-explicit-any */
import { supabase } from "@/integrations/supabase/client";
import type { Order, OrderStatus } from "@/lib/store";

import { loadOrders } from "./orders";

/**
 * ORDER DESK — admin-side reads and writes.
 *
 * The buyer ledger (`useLedger`) is scoped to one account and auto-saves, so
 * the desk never uses it: an admin reading every order through the ledger would
 * write other buyers' rows back under their own id. These calls read through
 * the admin RLS policy and patch single rows by order code.
 */

const db = supabase as any;

export async function loadDeskOrders(): Promise<Order[]> {
  return loadOrders();
}

async function orderIdFor(code: string): Promise<string | null> {
  const { data } = await db.from("orders").select("id").eq("code", code).maybeSingle();
  return data ? String((data as { id: string }).id) : null;
}

async function addEvent(code: string, label: string, note?: string): Promise<void> {
  const orderId = await orderIdFor(code);
  if (!orderId) return;
  await db.from("order_events").insert({
    order_id: orderId,
    label,
    note: note ?? null,
    happened_at: new Date().toISOString(),
    position: Math.floor(Date.now() / 1000),
  });
}

export async function setOrderStatus(
  code: string,
  status: OrderStatus,
  note?: string,
): Promise<void> {
  const { error } = await db
    .from("orders")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("code", code);
  if (error) throw new Error(error.message);
  await addEvent(code, `Status set to ${status}`, note);
}

export async function assignSlotHost(code: string, employeeId: string | null): Promise<void> {
  const { error } = await db
    .from("orders")
    .update({ assigned_employee_id: employeeId, updated_at: new Date().toISOString() })
    .eq("code", code);
  if (error) throw new Error(error.message);
}

export async function recordPayment(
  code: string,
  payment: { status: string; method: string; reference: string; paidAt?: string },
  advance: number,
): Promise<void> {
  const { error } = await db
    .from("orders")
    .update({ payment, advance, updated_at: new Date().toISOString() })
    .eq("code", code);
  if (error) throw new Error(error.message);
  await addEvent(code, `Payment ${payment.status} · ${payment.method}`, payment.reference);
}

export async function dispatchOrder(
  code: string,
  courier: string,
  awb: string,
  eta: string,
): Promise<void> {
  const { error } = await db
    .from("orders")
    .update({
      status: "shipped",
      tracking: { courier, awb, eta },
      updated_at: new Date().toISOString(),
    })
    .eq("code", code);
  if (error) throw new Error(error.message);
  await addEvent(code, `Shipped · ${courier}`, `AWB ${awb}`);
}

export async function setPackingChoice(code: string, packaging: "video" | "plain"): Promise<void> {
  const { error } = await db
    .from("orders")
    .update({ packaging, updated_at: new Date().toISOString() })
    .eq("code", code);
  if (error) throw new Error(error.message);
  await addEvent(code, packaging === "video" ? "Packing with video" : "Standard packing");
}
