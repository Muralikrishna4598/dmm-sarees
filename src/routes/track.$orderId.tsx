import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, Copy, MapPin, Package, ShieldCheck, Truck } from "lucide-react";
import { toast } from "sonner";

import { OrderTimeline, StatusBadge } from "@/components/order-status";
import { Button } from "@/components/ui/button";
import { formatDate, inr } from "@/lib/format";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/track/$orderId")({
  head: () => ({
    meta: [
      { title: "Track Your Saree Shipment — Shared Link" },
      {
        name: "description",
        content:
          "A shared tracking link for buyer and dispatch desk: courier, AWB, expected delivery date and every scan on the wholesale saree shipment.",
      },
      { property: "og:title", content: "Track Your Saree Shipment — Shared Link" },
      {
        property: "og:description",
        content: "Courier, AWB, ETA and every scan on the shipment — for buyer and seller.",
      },
    ],
  }),
  component: TrackPage,
});

function TrackPage() {
  const { orderId } = Route.useParams();
  const { orders, hydrated } = useStore();

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-sm text-muted-foreground">
        Loading tracking…
      </div>
    );
  }

  const order = orders.find((o) => o.id === orderId);

  if (!order) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl">Tracking link not recognised</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Ask the dispatch desk for a fresh link, or open the order from your account.
        </p>
        <Button asChild className="mt-6 rounded-sm">
          <Link to="/orders">Go to orders</Link>
        </Button>
      </div>
    );
  }

  const pieces = order.lines.reduce((a, l) => a + l.pieces, 0);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:py-12">
      <p className="eyebrow text-clay">Shared tracking link</p>
      <h1 className="mt-2 font-display text-3xl sm:text-4xl">Shipment {order.id}</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        This page is shared with the buyer and our dispatch desk — both see the same scans.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-sm border border-border bg-card p-4">
          <Truck className="size-4 text-clay" />
          <p className="mt-2 text-[11px] tracking-wide text-muted-foreground uppercase">Courier</p>
          <p className="text-[14px] font-medium">
            {order.tracking ? order.tracking.courier : "Not handed over yet"}
          </p>
          {order.tracking && (
            <p className="tabular text-[11.5px] text-muted-foreground">AWB {order.tracking.awb}</p>
          )}
        </div>
        <div className="rounded-sm border border-border bg-card p-4">
          <MapPin className="size-4 text-clay" />
          <p className="mt-2 text-[11px] tracking-wide text-muted-foreground uppercase">
            Expected delivery
          </p>
          <p className="text-[14px] font-medium">
            {order.tracking ? formatDate(order.tracking.eta) : "After dispatch"}
          </p>
          <p className="text-[11.5px] text-muted-foreground">
            {order.buyer.city}, {order.buyer.state}
          </p>
        </div>
        <div className="rounded-sm border border-border bg-card p-4">
          <Package className="size-4 text-clay" />
          <p className="mt-2 text-[11px] tracking-wide text-muted-foreground uppercase">Contents</p>
          <p className="text-[14px] font-medium">{pieces} pieces</p>
          <p className="text-[11.5px] text-muted-foreground">
            {order.lines.length} designs · {inr(order.total)}
          </p>
        </div>
      </div>

      <div className="mt-5 rounded-sm border border-border bg-card p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl">Scan history</h2>
          <StatusBadge status={order.status} />
        </div>
        <div className="mt-4">
          <OrderTimeline events={order.events} />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Button
          variant="outline"
          className="rounded-sm"
          onClick={() => {
            const url = `${window.location.origin}/track/${order.id}`;
            void navigator.clipboard?.writeText(url);
            toast.success("Link copied");
          }}
        >
          <Copy className="size-4" /> Copy this link
        </Button>
        <Button asChild variant="ghost" className="rounded-sm">
          <Link to="/orders/$orderId" params={{ orderId: order.id }}>
            Open full order
          </Link>
        </Button>
      </div>

      <div className="mt-6 flex items-start gap-2 rounded-sm border border-border bg-secondary/40 p-4 text-[12px] text-muted-foreground">
        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-leaf" />
        <p>
          <span className="font-medium text-foreground">Damage-only returns.</span> Inspect the box
          in front of the courier. Raise a claim within 7 days from the order page with photos — we
          arrange pickup and credit the pieces at the invoice rate.
        </p>
      </div>

      <div className="mt-4 flex items-center gap-2 text-[11.5px] text-muted-foreground">
        <Check className="size-3.5 text-leaf" /> Delivery accuracy 96.4% · late deliveries ship
        freight-free
      </div>
    </div>
  );
}
