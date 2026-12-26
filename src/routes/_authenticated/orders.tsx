import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CalendarClock, Package, RotateCcw, Truck, Video } from "lucide-react";

import { StatusBadge, ToneBadge } from "@/components/order-status";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatDate, inr } from "@/lib/format";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/_authenticated/orders")({
  head: () => ({
    meta: [
      { title: "Orders, Returns & Slots — Wholesale Account" },
      {
        name: "description",
        content:
          "Track every wholesale saree order, follow packing and dispatch, manage damage-only returns and review your booked viewing slots.",
      },
      { property: "og:title", content: "Orders, Returns & Slots — Wholesale Account" },
      {
        property: "og:description",
        content: "Order tracking, packing status, returns and viewing slots in one place.",
      },
    ],
  }),
  component: OrdersPage,
});

const RETURN_TONE: Record<string, string> = {
  requested: "border-clay/30 bg-clay/10 text-clay",
  approved: "border-gold/40 bg-gold-soft text-accent-foreground",
  pickup: "border-primary/30 bg-primary/10 text-primary",
  refunded: "border-leaf/30 bg-leaf/10 text-leaf",
};

function OrdersPage() {
  const { orders, hydrated } = useStore();

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 text-sm text-muted-foreground">
        Loading orders…
      </div>
    );
  }

  const allReturns = orders.flatMap((o) =>
    o.returns.map((r) => ({ ...r, orderId: o.id, orderStatus: o.status })),
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
      <p className="eyebrow text-clay">Wholesale account</p>
      <h1 className="mt-2 font-display text-3xl sm:text-4xl">Orders & returns</h1>
      <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
        Every order, its packing choice, the courier link and any damage claim — in one ledger.
      </p>

      <Tabs defaultValue="orders" className="mt-6">
        <TabsList className="h-auto w-full justify-start gap-1 rounded-sm bg-secondary/60 p-1 sm:w-auto">
          <TabsTrigger value="orders" className="rounded-sm px-3 py-1.5 text-[13px]">
            Orders ({orders.length})
          </TabsTrigger>
          <TabsTrigger value="returns" className="rounded-sm px-3 py-1.5 text-[13px]">
            Returns ({allReturns.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="orders" className="mt-5">
          {orders.length === 0 ? (
            <EmptyState
              title="No orders yet"
              body="Once you confirm a wholesale order it appears here with packing and dispatch updates."
            />
          ) : (
            <div className="space-y-3">
              {orders.map((order) => (
                <article
                  key={order.id}
                  className="rounded-sm border border-border bg-card p-4 transition-shadow hover:shadow-[0_18px_40px_-32px_oklch(0.35_0.1_25/0.6)]"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-display text-lg">{order.id}</p>
                        <StatusBadge status={order.status} />
                        <ToneBadge
                          label={order.payment.status === "paid" ? "Paid" : "Payment pending"}
                          tone={
                            order.payment.status === "paid"
                              ? "border-leaf/30 bg-leaf/10 text-leaf"
                              : "border-destructive/30 bg-destructive/10 text-destructive"
                          }
                        />
                      </div>
                      <p className="mt-1 text-[12px] text-muted-foreground">
                        Placed {formatDate(order.createdAt)} · {order.lines.length} designs ·{" "}
                        {order.lines.reduce((a, l) => a + l.pieces, 0)} pieces
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="tabular font-display text-xl">{inr(order.total)}</p>
                      <p className="text-[11px] text-muted-foreground">incl. GST</p>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {order.lines.slice(0, 5).map((line) => (
                      <img
                        key={line.sareeId}
                        src={line.image}
                        alt={line.name}
                        loading="lazy"
                        className="size-12 rounded-sm border border-border object-cover"
                      />
                    ))}
                    {order.lines.length > 5 && (
                      <span className="grid size-12 place-items-center rounded-sm border border-border text-[11px] text-muted-foreground">
                        +{order.lines.length - 5}
                      </span>
                    )}
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11.5px] text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <Package className="size-3.5 text-clay" />
                      {order.packaging === "video"
                        ? "Packing with video"
                        : order.packaging === "plain"
                          ? "Standard packing"
                          : "Packing choice pending"}
                    </span>
                    {order.slot && (
                      <span className="flex items-center gap-1.5">
                        <CalendarClock className="size-3.5 text-clay" />
                        Slot {formatDate(order.slot.date)} · {order.slot.time}
                      </span>
                    )}
                    {order.tracking && (
                      <span className="flex items-center gap-1.5">
                        <Truck className="size-3.5 text-clay" />
                        {order.tracking.courier} · {order.tracking.awb}
                      </span>
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <Button asChild size="sm" className="rounded-sm">
                      <Link to="/orders/$orderId" params={{ orderId: order.id }}>
                        View order <ArrowRight className="size-3.5" />
                      </Link>
                    </Button>
                    {order.tracking && (
                      <Button asChild size="sm" variant="outline" className="rounded-sm">
                        <Link to="/track/$orderId" params={{ orderId: order.id }}>
                          <Truck className="size-3.5" /> Track shipment
                        </Link>
                      </Button>
                    )}
                    {order.packaging === null && (
                      <Button asChild size="sm" variant="ghost" className="rounded-sm">
                        <Link to="/orders/$orderId" params={{ orderId: order.id }}>
                          <Video className="size-3.5" /> Choose packing
                        </Link>
                      </Button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="returns" className="mt-5">
          {allReturns.length === 0 ? (
            <EmptyState
              title="No return claims"
              body="Returns are accepted only for genuine weaving or transit damage, reported within 7 days of delivery with photos."
            />
          ) : (
            <div className="space-y-3">
              {allReturns.map((r) => (
                <article key={r.id} className="rounded-sm border border-border bg-card p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-display text-base">{r.id}</p>
                        <ToneBadge label={r.status} tone={RETURN_TONE[r.status] ?? ""} />
                      </div>
                      <p className="mt-1 text-[13px] font-medium">{r.name}</p>
                      <p className="text-[12px] text-muted-foreground">
                        Order {r.orderId} · {r.reason}
                      </p>
                      {r.note && (
                        <p className="mt-1 text-[12px] text-muted-foreground">“{r.note}”</p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="tabular text-[15px] font-semibold">{inr(r.refund)}</p>
                      <p className="text-[11px] text-muted-foreground">estimated credit</p>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center gap-2 text-[11px] text-muted-foreground">
                    <RotateCcw className="size-3.5 text-clay" />
                    Raised {formatDate(r.createdAt)} · pickup arranged after approval
                  </div>
                </article>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-sm border border-dashed border-border p-10 text-center">
      <p className="font-display text-xl">{title}</p>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">{body}</p>
      <Button asChild className="mt-5 rounded-sm">
        <Link to="/shop">Browse the loom</Link>
      </Button>
    </div>
  );
}
