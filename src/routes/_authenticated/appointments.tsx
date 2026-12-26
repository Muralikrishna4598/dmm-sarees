import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarClock, Check, Clock, MapPin, Video } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { ToneBadge } from "@/components/order-status";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { formatDate, inr } from "@/lib/format";
import { SLOT_HOURS_NOTE, firstOpenSlot, slotIsDone } from "@/lib/slots";
import { slotDays, useStore } from "@/lib/store";

export const Route = createFileRoute("/_authenticated/appointments")({
  head: () => ({
    meta: [
      { title: "Book a Saree Viewing Slot — Video or Showroom" },
      {
        name: "description",
        content:
          "Reserve one 30-minute video call or showroom visit to see the exact wholesale sarees in your order. Advance is mandatory before the slot.",
      },
      { property: "og:title", content: "Book a Saree Viewing Slot — Video or Showroom" },
      {
        property: "og:description",
        content: "One 30-minute slot per order — see the exact pieces before you pay.",
      },
    ],
  }),
  component: AppointmentsPage,
});

function AppointmentsPage() {
  const {
    orders,
    appointments,
    bookAppointment,
    cancelAppointment,
    hydrated,
    settings,
    slotTimes,
  } = useStore();
  const days = slotDays(7);
  /* Default to the next window that has not started yet. */
  const firstOpen = firstOpenSlot(days, slotTimes);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [orderId, setOrderId] = useState("none");
  const [mode, setMode] = useState<"video" | "visit">("video");
  const [date, setDate] = useState(firstOpen?.date ?? days[0]?.iso ?? "");
  const [time, setTime] = useState(firstOpen?.time ?? slotTimes[0] ?? "");
  const [notes, setNotes] = useState("");

  const valid = name.trim().length > 1 && /^[0-9+\s-]{10,15}$/.test(phone.trim());
  const linkedOrder = orderId === "none" ? undefined : orders.find((o) => o.id === orderId);
  const existingSlot = linkedOrder?.slot ?? null;
  const requiredAdvance = linkedOrder
    ? Math.round((linkedOrder.total * settings.advanceRequiredPct) / 100)
    : 0;
  const advanceReceived = linkedOrder
    ? linkedOrder.payment.status === "paid"
      ? linkedOrder.total
      : (linkedOrder.advance ?? 0)
    : 0;
  const advanceOk = requiredAdvance === 0 || advanceReceived >= requiredAdvance;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
      <p className="eyebrow text-clay">Viewing room</p>
      <h1 className="mt-2 font-display text-3xl sm:text-4xl">Book a slot to see your sarees</h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        Before you pay, we lay out the exact pieces in your order under daylight and walk you
        through the border, pallu and zari. Join by WhatsApp video, or come to the loom house in
        Dharmavaram. One 30-minute slot per order.
      </p>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1.5fr_1fr] lg:items-start">
        <section className="rounded-sm border border-border bg-card p-4 sm:p-6">
          <div className="grid gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setMode("video")}
              className={[
                "flex items-start gap-2 rounded-sm border p-3 text-left transition-colors",
                mode === "video"
                  ? "border-primary bg-secondary/70"
                  : "border-border hover:border-primary/40",
              ].join(" ")}
            >
              <Video className="mt-0.5 size-4 text-clay" />
              <span>
                <span className="block text-[13px] font-semibold">Video call</span>
                <span className="text-[11px] text-muted-foreground">WhatsApp video · 30 min</span>
              </span>
            </button>
            <button
              type="button"
              onClick={() => setMode("visit")}
              className={[
                "flex items-start gap-2 rounded-sm border p-3 text-left transition-colors",
                mode === "visit"
                  ? "border-primary bg-secondary/70"
                  : "border-border hover:border-primary/40",
              ].join(" ")}
            >
              <MapPin className="mt-0.5 size-4 text-clay" />
              <span>
                <span className="block text-[13px] font-semibold">Showroom visit</span>
                <span className="text-[11px] text-muted-foreground">Loom House, Dharmavaram</span>
              </span>
            </button>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <Label className="text-[11px] tracking-wide text-muted-foreground uppercase">
                Your name
              </Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Meena Rajan"
                className="mt-1.5 rounded-sm"
              />
            </div>
            <div>
              <Label className="text-[11px] tracking-wide text-muted-foreground uppercase">
                Mobile / WhatsApp
              </Label>
              <Input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="94430 55112"
                inputMode="tel"
                className="mt-1.5 rounded-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <Label className="text-[11px] tracking-wide text-muted-foreground uppercase">
                Link to an order (optional)
              </Label>
              <Select value={orderId} onValueChange={setOrderId}>
                <SelectTrigger className="mt-1.5 rounded-sm">
                  <SelectValue placeholder="No order — general viewing" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No order — general viewing</SelectItem>
                  {orders.map((o) => (
                    <SelectItem key={o.id} value={o.id}>
                      {o.id} · {o.lines.length} designs
                      {o.slot ? " · slot booked" : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {linkedOrder && (
            <div className="mt-4 rounded-sm border border-border bg-secondary/40 p-3 text-[11.5px] leading-relaxed">
              {existingSlot ? (
                <p className="font-medium text-foreground">
                  This order already holds one slot — {formatDate(existingSlot.date)} ·{" "}
                  {existingSlot.time}. Confirming here moves it; a second slot is never added.
                </p>
              ) : (
                <p className="font-medium text-foreground">No slot on this order yet.</p>
              )}
              <p className="mt-1 text-muted-foreground">
                {advanceOk
                  ? `Advance received (${inr(advanceReceived)}) — the slot is confirmed.`
                  : `Advance of ${inr(Math.max(0, requiredAdvance - advanceReceived))} is mandatory before the slot. The desk will not host it until it is received.`}
              </p>
            </div>
          )}

          <p className="eyebrow mt-5 text-muted-foreground">Pick a date</p>
          <div className="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-7">
            {days.map((d) => (
              <button
                key={d.iso}
                type="button"
                onClick={() => setDate(d.iso)}
                className={[
                  "rounded-sm border px-1 py-2 text-center transition-colors",
                  date === d.iso
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border hover:border-primary/40",
                ].join(" ")}
              >
                <span className="block text-[10px] uppercase opacity-70">{d.day}</span>
                <span className="tabular block text-[12px] font-semibold">{d.date}</span>
              </button>
            ))}
          </div>

          <p className="eyebrow mt-5 text-muted-foreground">Pick a time (IST)</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {slotTimes.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTime(t)}
                className={[
                  "rounded-sm border px-3 py-2 text-left text-[12.5px] transition-colors",
                  time === t
                    ? "border-primary bg-secondary/70 font-semibold"
                    : "border-border hover:border-primary/40",
                ].join(" ")}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="mt-5">
            <Label className="text-[11px] tracking-wide text-muted-foreground uppercase">
              Anything specific to show?
            </Label>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Please show the pallu close-up and the blouse piece for the emerald bundle."
              className="mt-1.5 rounded-sm"
            />
          </div>

          <Button
            className="mt-4 w-full rounded-sm"
            disabled={!valid}
            onClick={() => {
              bookAppointment({
                name,
                phone,
                orderId: orderId === "none" ? "" : orderId,
                mode,
                date,
                time,
                notes,
              });
              toast.success(existingSlot ? "Slot moved" : "Slot booked", {
                description: `${formatDate(date)} · ${time} · ${mode === "video" ? "Video call" : "Showroom"}`,
              });
              setName("");
              setPhone("");
              setNotes("");
              setOrderId("none");
            }}
          >
            <CalendarClock className="size-4" />
            {existingSlot ? "Move this order's slot" : "Confirm slot"}
          </Button>
          <p className="mt-2 text-center text-[11px] text-muted-foreground">
            Free to book. One 30-minute slot per order. Reschedule any time before the slot starts —
            never after.
          </p>
        </section>

        <aside className="space-y-4">
          <div className="rounded-sm border border-border bg-card p-4">
            <h2 className="font-display text-lg">What happens in the slot</h2>
            <ul className="mt-3 space-y-2.5 text-[12.5px] text-muted-foreground">
              {[
                "Every piece in your order is laid out and counted on camera.",
                "Border, pallu and zari are shown in daylight, close up.",
                "You can swap designs or change bundle sizes on the call.",
                "The advance is mandatory before the slot; the balance follows it.",
              ].map((line) => (
                <li key={line} className="flex gap-2">
                  <Check className="mt-0.5 size-3.5 shrink-0 text-leaf" />
                  {line}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-sm border border-border bg-card p-4">
            <h2 className="font-display text-lg">Your slots</h2>
            {!hydrated ? (
              <p className="mt-2 text-[12px] text-muted-foreground">Loading…</p>
            ) : appointments.length === 0 ? (
              <p className="mt-2 text-[12px] text-muted-foreground">
                No slots booked yet. Confirmed slots appear here and in the Orders tab.
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {appointments.map((a) => {
                  const done = slotIsDone({ date: a.date, time: a.time });
                  return (
                    <li key={a.id} className="rounded-sm bg-secondary/60 p-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-[12.5px] font-medium">
                            {formatDate(a.date)} · {a.time}
                          </p>
                          <p className="text-[11px] text-muted-foreground">
                            {a.mode === "video" ? "Video call" : "Showroom"} · {a.name}
                            {a.orderId ? ` · ${a.orderId}` : ""}
                          </p>
                        </div>
                        <ToneBadge
                          label={done && a.status === "booked" ? "completed" : a.status}
                          tone={
                            a.status === "cancelled"
                              ? "border-destructive/30 bg-destructive/10 text-destructive"
                              : done
                                ? "border-border bg-secondary/60 text-muted-foreground"
                                : "border-leaf/30 bg-leaf/10 text-leaf"
                          }
                        />
                      </div>
                      {a.status === "booked" && !done && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="mt-1 h-7 rounded-sm px-2 text-[11px]"
                          onClick={() => cancelAppointment(a.id)}
                        >
                          Cancel
                        </Button>
                      )}
                      {a.status === "booked" && done && (
                        <p className="mt-1 text-[11px] text-muted-foreground">
                          This slot has already run — it can no longer be cancelled or moved.
                        </p>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
            <Button asChild variant="ghost" size="sm" className="mt-2 rounded-sm px-0 text-[12px]">
              <Link to="/orders">See all slots in Orders</Link>
            </Button>
          </div>

          <div className="rounded-sm border border-border bg-secondary/40 p-4 text-[12px] text-muted-foreground">
            <p className="flex items-center gap-1.5 font-medium text-foreground">
              <Clock className="size-3.5 text-clay" /> Viewing hours
            </p>
            <p className="mt-1">{SLOT_HOURS_NOTE}</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
