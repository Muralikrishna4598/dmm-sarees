import { Package, Video } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatDate } from "@/lib/format";
import { firstOpenSlot, slotIsDone } from "@/lib/slots";
import { slotDays, useStore, type Order } from "@/lib/store";
import { slotFacts } from "@/components/order-detail/slot";

/**
 * Packing is a separate decision from the viewing slot:
 * the buyer picks video or standard, and a video choice books its own
 * 30-minute packing slot — never the viewing slot.
 */
export function PackingCard({ order }: { order: Order }) {
  const { settings, slotTimes, setPackaging, setPackingSlot } = useStore();
  const facts = slotFacts(order, settings.advanceRequiredPct);
  const days = slotDays(7);
  /* Default to the next window that has not started yet. */
  const firstOpen = firstOpenSlot(days, slotTimes);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const packingSlot = order.packingSlot;
  const packingSlotDone = slotIsDone(packingSlot);

  return (
    <section className="rounded-sm border border-border bg-card p-4">
      <div className="flex items-center gap-2">
        <Package className="size-4 text-clay" />
        <h2 className="font-display text-lg">Packing</h2>
      </div>

      {order.packaging === null ? (
        order.payment.status === "paid" || facts.advanceOk ? (
          <>
            <p className="mt-1 text-[12px] text-muted-foreground">
              Choose once. The packing desk starts on your choice and it cannot be switched
              afterwards.
            </p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => {
                  setPackaging(order.id, "video");
                  toast.success("Packing with video requested");
                }}
                className="rounded-sm border border-border p-3 text-left transition-colors hover:border-primary hover:bg-secondary/50"
              >
                <span className="flex items-center gap-1.5 text-[13px] font-semibold">
                  <Video className="size-3.5 text-clay" /> Pack with video
                </span>
                <span className="mt-1 block text-[11.5px] text-muted-foreground">
                  We record every piece, the count and the seal. The packing slot is booked
                  separately from your viewing slot.
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setPackaging(order.id, "plain");
                  toast.success("Standard packing selected");
                }}
                className="rounded-sm border border-border p-3 text-left transition-colors hover:border-primary hover:bg-secondary/50"
              >
                <span className="flex items-center gap-1.5 text-[13px] font-semibold">
                  <Package className="size-3.5 text-clay" /> Pack without video
                </span>
                <span className="mt-1 block text-[11.5px] text-muted-foreground">
                  Standard muslin bag and box with a piece-by-piece packing list. No packing slot is
                  needed.
                </span>
              </button>
            </div>
          </>
        ) : (
          <p className="mt-2 rounded-sm bg-secondary/60 p-3 text-[12px] leading-relaxed text-muted-foreground">
            Packing unlocks once the advance is received. The advance is mandatory before the
            viewing slot, so the packing desk waits for it.
          </p>
        )
      ) : order.packaging === "video" ? (
        <div className="mt-2 space-y-3">
          <div className="rounded-sm bg-secondary/60 p-3">
            <p className="text-[12.5px]">
              Packing with video — the clip is shared on WhatsApp before dispatch.
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              This choice is final. It cannot be switched once packing has started.
            </p>
          </div>

          <div className="rounded-sm border border-border p-3">
            <div className="flex items-center gap-1.5">
              <Video className="size-3.5 text-clay" />
              <p className="text-[12.5px] font-semibold">Packing video slot</p>
            </div>
            <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
              Separate from your viewing slot. One 30-minute window while we open, count and seal
              the box on camera.
            </p>

            {packingSlot ? (
              <div className="mt-2">
                <p className="text-[12.5px] font-medium">
                  {formatDate(packingSlot.date)} · {packingSlot.time}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {packingSlotDone
                    ? "This packing slot has already run."
                    : "Reschedule any time before it starts."}
                </p>
                {!packingSlotDone && (
                  <div className="mt-2 grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
                    <Select value={date || packingSlot.date} onValueChange={setDate}>
                      <SelectTrigger className="rounded-sm">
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
                    <Select value={time || packingSlot.time} onValueChange={setTime}>
                      <SelectTrigger className="rounded-sm">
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
                    <Button
                      size="sm"
                      variant="outline"
                      className="rounded-sm"
                      onClick={() => {
                        const nextDate = date || packingSlot.date;
                        const nextTime = time || packingSlot.time;
                        setPackingSlot(order.id, { date: nextDate, time: nextTime });
                        setDate("");
                        setTime("");
                        toast.success("Packing slot moved", {
                          description: `${formatDate(nextDate)} · ${nextTime}`,
                        });
                      }}
                    >
                      Move
                    </Button>
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-2 grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
                <Select value={date || (firstOpen?.date ?? "")} onValueChange={setDate}>
                  <SelectTrigger className="rounded-sm">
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
                <Select value={time || (firstOpen?.time ?? "")} onValueChange={setTime}>
                  <SelectTrigger className="rounded-sm">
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
                <Button
                  size="sm"
                  className="rounded-sm"
                  onClick={() => {
                    const nextDate = date || firstOpen?.date;
                    const nextTime = time || firstOpen?.time;
                    if (!nextDate || !nextTime) return;
                    setPackingSlot(order.id, { date: nextDate, time: nextTime });
                    toast.success("Packing slot booked", {
                      description: `${formatDate(nextDate)} · ${nextTime}`,
                    });
                  }}
                >
                  Book
                </Button>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="mt-2 rounded-sm bg-secondary/60 p-3">
          <p className="text-[12.5px]">
            Standard packing — piece-by-piece packing list inside the box.
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground">
            No packing video was requested, so no packing slot is needed.
          </p>
        </div>
      )}
    </section>
  );
}
