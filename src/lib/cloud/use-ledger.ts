import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";

import { supabase } from "@/integrations/supabase/client";
import { loadAppointments, loadOrders, saveAppointments, saveOrders } from "./orders";
import type { Appointment, Order } from "@/lib/store";

/**
 * ACCOUNT LEDGER — the signed-in wholesaler's orders and viewing slots.
 *
 * Reads and writes go through the browser client, so row-level security keeps
 * one buyer's ledger invisible to every other buyer. The cart stays local; only
 * confirmed orders and booked slots are persisted here.
 */
export interface Ledger {
  orders: Order[];
  appointments: Appointment[];
  setOrders: Dispatch<SetStateAction<Order[]>>;
  setAppointments: Dispatch<SetStateAction<Appointment[]>>;
  userId: string | null;
  accountEmail: string | null;
  authReady: boolean;
  ledgerReady: boolean;
}

export function useLedger(hydrated: boolean): Ledger {
  const [orders, setOrders] = useState<Order[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [accountEmail, setAccountEmail] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [ledgerReady, setLedgerReady] = useState(false);
  const warnedRef = useRef(false);

  const warnOnce = useCallback((message: string) => {
    if (warnedRef.current) return;
    warnedRef.current = true;
    console.error("[Cloud ledger]", message);
  }, []);

  const pull = useCallback(async () => {
    try {
      const [cloudOrders, cloudAppointments] = await Promise.all([
        loadOrders(),
        loadAppointments(),
      ]);
      setOrders(cloudOrders);
      setAppointments(cloudAppointments);
    } catch (error) {
      warnOnce(error instanceof Error ? error.message : "Could not load your ledger");
    } finally {
      setLedgerReady(true);
    }
  }, [warnOnce]);

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      const { data } = await supabase.auth.getSession();
      if (cancelled) return;
      const user = data.session?.user ?? null;
      setUserId(user?.id ?? null);
      setAccountEmail(user?.email ?? null);
      setAuthReady(true);
      if (user) await pull();
      else setLedgerReady(true);
    })();

    const { data: subscription } = supabase.auth.onAuthStateChange((event, session) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT") return;
      const user = session?.user ?? null;
      setUserId(user?.id ?? null);
      setAccountEmail(user?.email ?? null);
      if (!user) {
        setOrders([]);
        setAppointments([]);
        setLedgerReady(false);
        return;
      }
      void pull();
    });

    return () => {
      cancelled = true;
      subscription.subscription.unsubscribe();
    };
  }, [pull]);

  /* Push local changes back into the account ledger. */
  useEffect(() => {
    if (!hydrated || !ledgerReady || !userId) return;
    const timer = setTimeout(() => {
      void saveOrders(orders).catch((error: unknown) =>
        warnOnce(error instanceof Error ? error.message : "Could not save your order"),
      );
    }, 400);
    return () => clearTimeout(timer);
  }, [orders, hydrated, ledgerReady, userId, warnOnce]);

  useEffect(() => {
    if (!hydrated || !ledgerReady || !userId) return;
    const timer = setTimeout(() => {
      void saveAppointments(appointments).catch((error: unknown) =>
        warnOnce(error instanceof Error ? error.message : "Could not save your slot"),
      );
    }, 400);
    return () => clearTimeout(timer);
  }, [appointments, hydrated, ledgerReady, userId, warnOnce]);

  return {
    orders,
    appointments,
    setOrders,
    setAppointments,
    userId,
    accountEmail,
    authReady,
    ledgerReady,
  };
}
