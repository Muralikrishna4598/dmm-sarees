import { Link } from "@tanstack/react-router";
import { CalendarClock, Check, MapPin, Video, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { ToneBadge } from "@/components/order-status";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatDate, inr } from "@/lib/format";
import { isThirtyMinuteSlot, slotIsDone, slotIsUpcoming } from "@/lib/slots";
import { slotDays, useStore, type Order } from "@/lib/store";

/**
 * Viewing-slot rules for one order:
 * one slot only, a single 30-minute window, advance mandatory before it,
 * reschedule only while the slot is still ahead.
 */

export interface SlotFacts {
  requiredAdvance: number;
  advanceReceived: number;
  advanceOk: boolean;
  slotDone: boolean;
  slotUpcoming: boolean;
}

export function slotFacts(order: Order, advanceRequiredPct: number): SlotFacts {
  const requiredAdvance = Math.round((order.total * advanceRequiredPct) / 100);
  const advanceReceived = order.payment.status === "paid" ? order.total : (order.advance ?? 0);
  return {
    requiredAdvance,
    advanceReceived,
    advanceOk: requiredAdvance === 0 || advanceReceived >= requiredAdvance,
    slotDone: slotIsDone(order.slot),
    slotUpcoming: slotIsUpcoming(order.slot),
  };
}

export interface SlotCheck {
  ok: boolean;
  label: string;
  note: string;
}

export function slotChecks(
  order: Order,
  facts: SlotFacts,
  settings: { slotVideoEnabled: boolean; slotVisitEnabled: boolean },
): SlotCheck[] {
  if (!order.slot) return [];
  return [
    {
      ok: true,
      label: "One slot on this order",
      note: "A reschedule moves it — a second slot is never added.",
    },
    {
      ok: isThirtyMinuteSlot(order.slot.time),
      label: "Single 30-minute window",
      note: order.slot.time,
    },
    {
      ok: facts.advanceOk,
      label: "Advance received",
      note: facts.advanceOk
        ? `${inr(facts.advanceReceived)} received`
        : `${inr(Math.max(0, facts.requiredAdvance - facts.advanceReceived))} still due`,
    },
    {
      ok: !facts.slotDone,
      label: "Slot still ahead",
      note: facts.slotDone ? "This slot has already run" : formatDate(order.slot.date),
    },
    {
      ok: order.slot.mode === "video" ? settings.slotVideoEnabled : settings.slotVisitEnabled,
      label: "Mode enabled by the house",
      note: order.slot.mode === "video" ? "Video call" : "Showroom visit",
    },
  ];
}

export function OrderSummaryCard({ order }: { order: Order }) {
  const { settings } = useStore();
  const facts = slotFacts(order, settings.advanceRequiredPct);
  const checks = slotChecks(order, facts, settings);
  const allGood = checks.length > 0 && checks.every((c) => c.ok);
  const [checked, setChecked] = useState(false);
  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const pieces = order.lines.reduce((a, l) => a + l.pieces, 0);
  const balanceDue = Math.max(0, order.total - (order.advance ?? 0));

  return (
    <section className="rounded-sm border border-border bg-card p-4">
      <h2 className="font-display text-lg">Order summary</h2>
      <dl className="mt-3 grid gap-x-6 gap-y-1.5 text-[12.5px] sm:grid-cols-2">
        <div className="flex justify-between">
          <dt className="text-muted-foreground">Designs / pieces</dt>
          <dd className="tabular">
            {order.lines.length} / {pieces} pcs
          </dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-muted-foreground">Subtotal</dt>
          <dd className="tabular">{inr(order.subtotal)}</dd>
        </div>
        {order.bulkSavings > 0 && (
          <div className="flex justify-between text-leaf">
            <dt>Bulk saving</dt>
            <dd className="tabular">− {inr(order.bulkSavings)}</dd>
          </div>
        )}
        <div className="flex justify-between">
          <dt className="text-muted-foreground">GST</dt>
          <dd className="tabular">{inr(order.gst)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-muted-foreground">Freight</dt>
          <dd className="tabular">{order.shipping === 0 ? "Free" : inr(order.shipping)}</dd>
        </div>
        <div className="flex justify-between font-semibold">
          <dt>Total</dt>
          <dd className="tabular">{inr(order.total)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-muted-foreground">Advance received</dt>
          <dd className="tabular">{inr(facts.advanceReceived)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-muted-foreground">Balance after slot</dt>
          <dd className="tabular">{inr(balanceDue)}</dd>
        </div>
      </dl>

      <div className="mt-3 flex flex-wrap gap-2">
        <Button
          size="sm"
          className="rounded-sm"
          onClick={() => {
            setChecked(true);
            if (!order.slot) {
              toast.error("No slot on this order", {
                description: "Book one 30-minute slot before the desk can host it.",
              });
              return;
            }
            if (allGood) {
              toast.success("Slot checks out", {
                description: `${formatDate(order.slot.date)} · ${order.slot.time}`,
              });
            } else {
              toast.error("Slot needs attention", {
                description: "Clear the red lines below before the slot.",
              });
            }
          }}
        >
          <CalendarClock className="size-3.5" /> Check slot
        </Button>
        {order.slot && facts.slotUpcoming && (
          <Button
            size="sm"
            variant="outline"
            className="rounded-sm"
            onClick={() => setRescheduleOpen(true)}
          >
            Reschedule slot
          </Button>
        )}
      </div>

      {checked && (
        <div className="mt-3 rounded-sm border border-border bg-secondary/40 p-3">
          {order.slot ? (
            <>
              <p className="text-[12px] font-semibold">
                Slot check · {formatDate(order.slot.date)} · {order.slot.time}
              </p>
              <ul className="mt-2 space-y-1.5">
                {checks.map((c) => (
                  <li key={c.label} className="flex items-start gap-2 text-[11.5px]">
                    {c.ok ? (
                      <Check className="mt-0.5 size-3.5 shrink-0 text-leaf" />
                    ) : (
                      <X className="mt-0.5 size-3.5 shrink-0 text-destructive" />
                    )}
                    <span className={c.ok ? "text-foreground" : "text-destructive"}>
                      {c.label}
                      <span className="text-muted-foreground"> · {c.note}</span>
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
                {allGood
                  ? "Slot confirmed. Nothing else is needed before the call."
                  : "The desk cannot host an unconfirmed slot — clear the red lines first."}
              </p>
            </>
          ) : (
            <p className="text-[12px] text-muted-foreground">
              No slot on this order yet. Book one 30-minute slot — video call or showroom visit.
              Advance is mandatory before the slot.
            </p>
          )}
        </div>
      )}

      <RescheduleSlotDialog order={order} open={rescheduleOpen} onOpenChange={setRescheduleOpen} />
    </section>
  );
}

export function ViewingSlotCard({ order }: { order: Order }) {
  const { settings } = useStore();
  const facts = slotFacts(order, settings.advanceRequiredPct);
  const [rescheduleOpen, setRescheduleOpen] = useState(false);

  return (
    <section className="rounded-sm border border-border bg-card p-4">
      <div className="flex items-center gap-2">
        <CalendarClock className="size-4 text-clay" />
        <h2 className="font-display text-base">Viewing slot</h2>
      </div>
      {order.slot ? (
        <div className="mt-2">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-[13px] font-medium">
              {formatDate(order.slot.date)} · {order.slot.time}
            </p>
            <ToneBadge
              label={
                facts.slotDone ? "Completed" : facts.advanceOk ? "Confirmed" : "Advance pending"
              }
              tone={
                facts.slotDone
                  ? "border-border bg-secondary/60 text-muted-foreground"
                  : facts.advanceOk
                    ? "border-leaf/30 bg-leaf/10 text-leaf"
                    : "border-destructive/30 bg-destructive/10 text-destructive"
              }
            />
          </div>
          <p className="text-[11.5px] text-muted-foreground">
            {order.slot.mode === "video"
              ? "Video call on WhatsApp — link sent 15 minutes before."
              : "Showroom visit · Loom House, Dharmavaram."}
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground">One 30-minute slot per order.</p>

          {!facts.advanceOk && (
            <p className="mt-2 rounded-sm bg-destructive/10 p-2 text-[11.5px] leading-relaxed text-destructive">
              Advance of {inr(Math.max(0, facts.requiredAdvance - facts.advanceReceived))} is
              mandatory before the slot. The desk will not host it otherwise.
            </p>
          )}

          {facts.slotUpcoming ? (
            <Button
              size="sm"
              variant="outline"
              className="mt-3 rounded-sm"
              onClick={() => setRescheduleOpen(true)}
            >
              Reschedule
            </Button>
          ) : (
            <p className="mt-3 text-[11px] text-muted-foreground">
              This slot has already run — rescheduling is closed.
            </p>
          )}
        </div>
      ) : (
        <div className="mt-2">
          <p className="text-[12px] text-muted-foreground">No slot booked for this order.</p>
          <Button asChild size="sm" className="mt-3 rounded-sm">
            <Link to="/appointments">Book a slot</Link>
          </Button>
        </div>
      )}

      <RescheduleSlotDialog order={order} open={rescheduleOpen} onOpenChange={setRescheduleOpen} />
    </section>
  );
}

function RescheduleSlotDialog({
  order,
  open,
  onOpenChange,
}: {
  order: Order;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { slotTimes, rescheduleSlot } = useStore();
  const days = slotDays(7);
  const [date, setDate] = useState(order.slot?.date ?? days[0]?.iso ?? "");
  const [time, setTime] = useState(order.slot?.time ?? slotTimes[0] ?? "");
  const [mode, setMode] = useState<"video" | "visit">(order.slot?.mode ?? "video");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-sm">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">Reschedule the viewing slot</DialogTitle>
          <DialogDescription>
            One 30-minute slot per order. Moving it replaces the current slot — a second slot is
            never added. Rescheduling closes once the slot starts.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setMode("video")}
              className={[
                "rounded-sm border p-2.5 text-left text-[12.5px] transition-colors",
                mode === "video"
                  ? "border-primary bg-secondary/70 font-semibold"
                  : "border-border hover:border-primary/40",
              ].join(" ")}
            >
              <Video className="mb-1 size-3.5 text-clay" /> Video call · 30 min
            </button>
            <button
              type="button"
              onClick={() => setMode("visit")}
              className={[
                "rounded-sm border p-2.5 text-left text-[12.5px] transition-colors",
                mode === "visit"
                  ? "border-primary bg-secondary/70 font-semibold"
                  : "border-border hover:border-primary/40",
              ].join(" ")}
            >
              <MapPin className="mb-1 size-3.5 text-clay" /> Showroom visit
            </button>
          </div>
          <div>
            <Label className="text-[11px] uppercase">Date</Label>
            <Select value={date} onValueChange={setDate}>
              <SelectTrigger className="mt-1.5 rounded-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {days.map((d) => (
                  <SelectItem key={d.iso} value={d.iso}>
                    {d.day} {d.date}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-[11px] uppercase">Time (IST)</Label>
            <Select value={time} onValueChange={setTime}>
              <SelectTrigger className="mt-1.5 rounded-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {slotTimes.map((t) => (
                  <SelectItem key={t} value={t}>
                    {t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button
            className="w-full rounded-sm"
            onClick={() => {
              if (!date || !time) return;
              rescheduleSlot(order.id, { date, time, mode });
              onOpenChange(false);
              toast.success("Slot moved", { description: `${formatDate(date)} · ${time}` });
            }}
          >
            Move slot
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
