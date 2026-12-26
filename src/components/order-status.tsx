import { Check } from "lucide-react";

import { formatDateTime } from "@/lib/format";
import type { OrderEvent, OrderStatus } from "@/lib/store";

const ORDER_TONE: Record<OrderStatus, string> = {
  confirmed: "border-border bg-secondary text-secondary-foreground",
  packing: "border-clay/30 bg-clay/10 text-clay",
  packed: "border-gold/40 bg-gold-soft text-accent-foreground",
  shipped: "border-primary/30 bg-primary/10 text-primary",
  delivered: "border-leaf/30 bg-leaf/10 text-leaf",
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  const label =
    status === "confirmed"
      ? "Confirmed"
      : status === "packing"
        ? "Packing"
        : status === "packed"
          ? "Packed"
          : status === "shipped"
            ? "Shipped"
            : "Delivered";
  return (
    <span
      className={`inline-flex items-center rounded-sm border px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase ${ORDER_TONE[status]}`}
    >
      {label}
    </span>
  );
}

export function ToneBadge({ label, tone }: { label: string; tone: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-sm border px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase ${tone}`}
    >
      {label}
    </span>
  );
}

export function OrderTimeline({ events }: { events: OrderEvent[] }) {
  return (
    <ol className="relative space-y-4 border-l border-border pl-5">
      {events.map((event, i) => {
        const last = i === events.length - 1;
        return (
          <li key={`${event.label}-${event.at}`} className="relative">
            <span
              className={[
                "absolute top-0.5 -left-[26px] grid size-3.5 place-items-center rounded-full border",
                last
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card",
              ].join(" ")}
            >
              {last && <Check className="size-2" />}
            </span>
            <p className="text-[13px] font-medium text-foreground">{event.label}</p>
            <p className="text-[11px] text-muted-foreground">{formatDateTime(event.at)}</p>
            {event.note && <p className="mt-0.5 text-[11px] text-clay">{event.note}</p>}
          </li>
        );
      })}
    </ol>
  );
}
