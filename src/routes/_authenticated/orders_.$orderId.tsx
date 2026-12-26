import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  Check,
  Copy,
  CreditCard,
  Landmark,
  MapPin,
  RotateCcw,
  Truck,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { PaymentCheckoutBlock } from "@/integrations/payments";
import { OrderSummaryCard, ViewingSlotCard, slotFacts } from "@/components/order-detail/slot";
import { PackingCard } from "@/components/order-detail/packing";
import { OrderTimeline, StatusBadge, ToneBadge } from "@/components/order-status";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { formatDate, formatDateTime, inr } from "@/lib/format";
import { ORDER_STEPS, orderStatusLabel, useStore } from "@/lib/store";

export const Route = createFileRoute("/_authenticated/orders_/$orderId")({
  head: () => ({
    meta: [
      { title: "Order Detail — Slot Check, Packing & Tracking" },
      {
        name: "description",
        content:
          "One wholesale saree order: order summary, slot check, a single 30-minute viewing slot, a separate packing video slot, dispatch and damage-only returns.",
      },
      { property: "og:title", content: "Order Detail — Slot Check, Packing & Tracking" },
      {
        property: "og:description",
        content:
          "Order summary, slot check, packing slot and tracking for a wholesale saree order.",
      },
    ],
  }),
  component: OrderDetailPage,
});

const RETURN_REASONS = [
  "Weaving defect / broken zari",
  "Colour does not match the sample",
  "Transit damage",
  "Wrong design dispatched",
  "Short quantity in the box",
];

function OrderDetailPage() {
  const { orderId } = Route.useParams();
  const { orders, hydrated, settings, requestReturn, updateOrder } = useStore();
  const [returnFor, setReturnFor] = useState<string | null>(null);
  const [reason, setReason] = useState(RETURN_REASONS[0]!);
  const [note, setNote] = useState("");
  const [payOpen, setPayOpen] = useState(false);

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 text-sm text-muted-foreground">
        Loading order…
      </div>
    );
  }

  const order = orders.find((o) => o.id === orderId);
  if (!order) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl">Order not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This order is not in this account. Check the order list.
        </p>
        <Button asChild className="mt-6 rounded-sm">
          <Link to="/orders">Back to orders</Link>
        </Button>
      </div>
    );
  }

  const stepIndex = ORDER_STEPS.indexOf(order.status);
  const pieces = order.lines.reduce((a, l) => a + l.pieces, 0);
  const facts = slotFacts(order, settings.advanceRequiredPct);
  const balanceDue = Math.max(0, order.total - (order.advance ?? 0));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
      <Link
        to="/orders"
        className="inline-flex items-center gap-1.5 text-[12px] text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="size-3.5" /> All orders
      </Link>

      <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-3xl">{order.id}</h1>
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
          <p className="mt-1 text-[12.5px] text-muted-foreground">
            Placed {formatDateTime(order.createdAt)} · {order.lines.length} designs · {pieces}{" "}
            pieces
          </p>
        </div>
        <div className="text-right">
          <p className="tabular font-display text-2xl">{inr(order.total)}</p>
          <p className="text-[11px] text-muted-foreground">incl. GST · {order.payment.method}</p>
        </div>
      </div>

      {/* Progress */}
      <div className="mt-6 grid grid-cols-5 gap-1.5">
        {ORDER_STEPS.map((s, i) => {
          const done = i <= stepIndex;
          return (
            <div key={s}>
              <div
                className={["h-1.5 rounded-full", done ? "bg-primary" : "bg-border"].join(" ")}
              />
              <p
                className={[
                  "mt-1.5 text-[10.5px] tracking-wide uppercase",
                  done ? "font-semibold text-foreground" : "text-muted-foreground",
                ].join(" ")}
              >
                {orderStatusLabel(s)}
              </p>
            </div>
          );
        })}
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1.55fr_1fr] lg:items-start">
        <div className="space-y-4">
          <OrderSummaryCard order={order} />

          {/* Items */}
          <section className="rounded-sm border border-border bg-card p-4">
            <h2 className="font-display text-lg">Pieces in this order</h2>
            <div className="mt-3 divide-y divide-border">
              {order.lines.map((line) => {
                const existing = order.returns.filter((r) => r.sareeId === line.sareeId);
                return (
                  <div key={line.sareeId} className="flex gap-3 py-3">
                    <img
                      src={line.image}
                      alt={line.name}
                      loading="lazy"
                      className="size-16 rounded-sm object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[13.5px] font-medium">{line.name}</p>
                      <p className="text-[11.5px] text-muted-foreground">
                        {line.color} ·{" "}
                        {line.mode === "bundle"
                          ? `bundle of ${line.pieces / line.units}`
                          : "per piece"}{" "}
                        · {line.units} × {inr(line.unitPrice)} = {line.pieces} pcs
                      </p>
                      {existing.length > 0 && (
                        <p className="mt-1 text-[11px] text-clay">
                          {existing.length} return claim{existing.length > 1 ? "s" : ""} raised
                        </p>
                      )}
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="tabular text-[13px] font-semibold">{inr(line.lineTotal)}</p>
                      {order.status === "delivered" && (
                        <Dialog
                          open={returnFor === line.sareeId}
                          onOpenChange={(open) => {
                            setReturnFor(open ? line.sareeId : null);
                            if (!open) {
                              setNote("");
                              setReason(RETURN_REASONS[0]!);
                            }
                          }}
                        >
                          <DialogTrigger asChild>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="mt-1 h-7 rounded-sm px-2 text-[11px]"
                            >
                              <RotateCcw className="size-3" /> Report damage
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="rounded-sm">
                            <DialogHeader>
                              <DialogTitle className="font-display text-xl">
                                Return claim · {line.name}
                              </DialogTitle>
                              <DialogDescription>
                                Damage-only returns within 7 days of delivery. Add a photo reference
                                on WhatsApp after submitting.
                              </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-3">
                              <div>
                                <Label className="text-[11px] uppercase">Reason</Label>
                                <Select value={reason} onValueChange={setReason}>
                                  <SelectTrigger className="mt-1.5 rounded-sm">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {RETURN_REASONS.map((r) => (
                                      <SelectItem key={r} value={r}>
                                        {r}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>
                              <div>
                                <Label className="text-[11px] uppercase">What happened?</Label>
                                <Textarea
                                  value={note}
                                  onChange={(e) => setNote(e.target.value)}
                                  placeholder="Two pieces have a broken zari line near the pallu…"
                                  className="mt-1.5 rounded-sm"
                                />
                              </div>
                              <Button
                                className="w-full rounded-sm"
                                onClick={() => {
                                  requestReturn(order.id, line.sareeId, reason, note);
                                  setReturnFor(null);
                                  setNote("");
                                  toast.success("Return claim raised", {
                                    description: "Pickup is arranged once approved.",
                                  });
                                }}
                              >
                                Submit claim
                              </Button>
                            </div>
                          </DialogContent>
                        </Dialog>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <PackingCard order={order} />

          {/* Timeline */}
          <section className="rounded-sm border border-border bg-card p-4">
            <h2 className="font-display text-lg">Order timeline</h2>
            <div className="mt-3">
              <OrderTimeline events={order.events} />
            </div>
          </section>
        </div>

        {/* Right rail */}
        <div className="space-y-4">
          <ViewingSlotCard order={order} />

          {/* Payment */}
          <section className="rounded-sm border border-border bg-card p-4">
            <div className="flex items-center gap-2">
              <CreditCard className="size-4 text-clay" />
              <h2 className="font-display text-base">Payment</h2>
            </div>
            <dl className="mt-2 space-y-1.5 text-[12.5px]">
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
              <div className="flex justify-between border-t border-border pt-1.5 font-semibold">
                <dt>Total</dt>
                <dd className="tabular">{inr(order.total)}</dd>
              </div>
            </dl>
            <p className="mt-2 text-[11.5px] text-muted-foreground">
              {order.payment.status === "paid"
                ? `${order.payment.method} · ref ${order.payment.reference}`
                : `Balance ${inr(balanceDue)} due. Payment is mandatory after your viewing slot — packing is released only on receipt.`}
            </p>
            {order.payment.status === "pending" &&
              facts.requiredAdvance > 0 &&
              !facts.advanceOk && (
                <Button
                  size="sm"
                  variant="outline"
                  className="mt-2 w-full rounded-sm"
                  onClick={() => {
                    updateOrder(order.id, {
                      advance: Math.min(order.total, facts.advanceReceived + facts.requiredAdvance),
                      events: [
                        ...order.events,
                        {
                          label: `Advance received · ${inr(facts.requiredAdvance)} · slot confirmed`,
                          at: new Date().toISOString(),
                        },
                      ],
                    });
                    toast.success("Advance recorded", {
                      description: "Your viewing slot is confirmed.",
                    });
                  }}
                >
                  Pay advance {inr(facts.requiredAdvance)}
                </Button>
              )}
            {order.payment.status === "pending" && (
              <Dialog open={payOpen} onOpenChange={setPayOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" className="mt-3 w-full rounded-sm">
                    Pay online now
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-3xl rounded-sm">
                  <DialogHeader>
                    <DialogTitle className="font-display text-xl">Pay for {order.id}</DialogTitle>
                    <DialogDescription>
                      Secured hosted checkout · UPI, cards, netbanking. Amount {inr(order.total)}.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="max-h-[65vh] overflow-y-auto">
                    <PaymentCheckoutBlock
                      checkoutMode="all"
                      onSuccess={(paid) => {
                        updateOrder(order.id, {
                          payment: {
                            status: "paid",
                            method: "Online · hosted checkout",
                            reference: paid.orderId,
                            paidAt: new Date().toISOString(),
                          },
                          advance: order.total,
                          events: [
                            ...order.events,
                            { label: "Payment received", at: new Date().toISOString() },
                          ],
                        });
                        setPayOpen(false);
                        toast.success("Payment recorded");
                      }}
                    />
                  </div>
                </DialogContent>
              </Dialog>
            )}
            {order.payment.status === "pending" && (
              <p className="mt-2 flex items-start gap-1.5 text-[11px] text-muted-foreground">
                <Landmark className="mt-0.5 size-3 shrink-0" />
                HDFC Bank · A/c 50100234567890 · IFSC HDFC0001234
              </p>
            )}
          </section>

          {/* Tracking */}
          <section className="rounded-sm border border-border bg-card p-4">
            <div className="flex items-center gap-2">
              <Truck className="size-4 text-clay" />
              <h2 className="font-display text-base">Shipment</h2>
            </div>
            {order.tracking ? (
              <div className="mt-2">
                <p className="text-[13px] font-medium">{order.tracking.courier}</p>
                <p className="text-[11.5px] text-muted-foreground">
                  AWB {order.tracking.awb} · ETA {formatDate(order.tracking.eta)}
                </p>
                <Button asChild size="sm" variant="outline" className="mt-3 w-full rounded-sm">
                  <Link to="/track/$orderId" params={{ orderId: order.id }}>
                    Open tracking link
                  </Link>
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="mt-1 w-full rounded-sm text-[11.5px]"
                  onClick={() => {
                    const url = `${window.location.origin}/track/${order.id}`;
                    void navigator.clipboard?.writeText(url);
                    toast.success("Tracking link copied — share it with your counter");
                  }}
                >
                  <Copy className="size-3.5" /> Copy shareable link
                </Button>
              </div>
            ) : (
              <p className="mt-2 text-[12px] text-muted-foreground">
                Tracking appears here the moment the box is handed to the courier.
              </p>
            )}
          </section>

          {/* Buyer */}
          <section className="rounded-sm border border-border bg-card p-4">
            <div className="flex items-center gap-2">
              <MapPin className="size-4 text-clay" />
              <h2 className="font-display text-base">Ship to</h2>
            </div>
            <p className="mt-2 text-[13px] font-medium">{order.buyer.business}</p>
            <p className="text-[11.5px] leading-relaxed text-muted-foreground">
              {order.buyer.address}, {order.buyer.city}, {order.buyer.state} {order.buyer.pincode}
              <br />
              {order.buyer.contact} · {order.buyer.phone}
              <br />
              {order.buyer.email}
              {order.buyer.gst ? ` · GSTIN ${order.buyer.gst}` : ""}
            </p>
          </section>

          {order.returns.length > 0 && (
            <section className="rounded-sm border border-border bg-card p-4">
              <div className="flex items-center gap-2">
                <RotateCcw className="size-4 text-clay" />
                <h2 className="font-display text-base">Return claims</h2>
              </div>
              <ul className="mt-2 space-y-2">
                {order.returns.map((r) => (
                  <li key={r.id} className="rounded-sm bg-secondary/60 p-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[12.5px] font-medium">{r.name}</p>
                      <ToneBadge label={r.status} tone="border-clay/30 bg-clay/10 text-clay" />
                    </div>
                    <p className="text-[11px] text-muted-foreground">
                      {r.reason} · credit {inr(r.refund)}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <div className="rounded-sm border border-border bg-secondary/40 p-4 text-[11.5px] text-muted-foreground">
            <p className="flex items-center gap-1.5 font-medium text-foreground">
              <Check className="size-3.5 text-leaf" /> Delivery accuracy
            </p>
            <p className="mt-1">
              96.4% of our dispatches reach the counter on or before the promised date. If the box
              is late, freight is on us.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
