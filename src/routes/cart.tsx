import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Minus, Package, Plus, ShoppingBag, Trash2, Truck } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { inr } from "@/lib/format";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Bulk Cart — Wholesale Saree Order" },
      {
        name: "description",
        content:
          "Review your wholesale saree cart by piece or bundle, check bulk savings, GST and shipping before confirming your order.",
      },
      { property: "og:title", content: "Bulk Cart — Wholesale Saree Order" },
      {
        property: "og:description",
        content: "Review pieces, bundles, bulk savings and GST before confirming.",
      },
    ],
  }),
  component: CartPage,
});

function CartPage() {
  const {
    cart,
    cartPieces,
    subtotal,
    bulkSavings,
    gst,
    shipping,
    total,
    setUnits,
    removeLine,
    hydrated,
    settings,
    minPieces,
  } = useStore();
  const navigate = useNavigate();
  const belowMinimum = cartPieces < minPieces;

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 text-sm text-muted-foreground">
        Loading cart…
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-secondary">
          <ShoppingBag className="size-6 text-clay" />
        </span>
        <h1 className="mt-5 font-display text-3xl">Your bulk cart is empty</h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
          Add pieces or bundles from the catalogue. The 6-piece minimum applies to the whole cart,
          so you can mix designs freely.
        </p>
        <Button asChild className="mt-6 rounded-sm">
          <Link to="/shop">
            Browse the loom <ArrowRight className="size-4" />
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow text-clay">Step 1 of 4 · Cart</p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl">Bulk cart</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {cart.length} {cart.length === 1 ? "design" : "designs"} · {cartPieces} pieces
          </p>
        </div>
        <Link to="/shop" className="text-sm font-medium text-primary">
          Add more designs
        </Link>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr] lg:items-start">
        <div className="space-y-3">
          {cart.map((item) => (
            <article
              key={`${item.sareeId}-${item.mode}`}
              className="flex gap-3 rounded-sm border border-border bg-card p-3 sm:gap-4 sm:p-4"
            >
              <Link
                to="/shop/$sareeId"
                params={{ sareeId: item.saree.slug }}
                className="shrink-0 overflow-hidden rounded-sm"
              >
                <img
                  src={item.saree.images[0]}
                  alt={item.saree.name}
                  className="size-24 object-cover sm:size-28"
                />
              </Link>

              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <Link
                      to="/shop/$sareeId"
                      params={{ sareeId: item.saree.slug }}
                      className="font-display text-[15px] leading-snug hover:text-primary"
                    >
                      {item.saree.name}
                    </Link>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      {item.saree.color} · {item.saree.fabric}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeLine(item.sareeId, item.mode)}
                    className="shrink-0 rounded-sm p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-destructive"
                    aria-label={`Remove ${item.saree.name}`}
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <Badge variant="secondary" className="rounded-sm text-[10px] uppercase">
                    {item.mode === "bundle" ? `Bundle of ${item.saree.bundleSize}` : "Per piece"}
                  </Badge>
                  <span className="tabular text-[12px] text-muted-foreground">
                    {inr(item.unitPrice)} each · {item.pieces} pcs
                  </span>
                </div>

                <div className="mt-auto flex flex-wrap items-end justify-between gap-2 pt-3">
                  <div className="inline-flex items-center rounded-sm border border-border">
                    <button
                      type="button"
                      onClick={() => setUnits(item.sareeId, item.mode, item.units - 1)}
                      className="grid size-8 place-items-center transition-colors hover:bg-secondary"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="size-3.5" />
                    </button>
                    <span className="tabular w-9 text-center text-[13px] font-semibold">
                      {item.units}
                    </span>
                    <button
                      type="button"
                      onClick={() => setUnits(item.sareeId, item.mode, item.units + 1)}
                      className="grid size-8 place-items-center transition-colors hover:bg-secondary"
                      aria-label="Increase quantity"
                    >
                      <Plus className="size-3.5" />
                    </button>
                  </div>
                  <div className="text-right">
                    <p className="tabular text-[15px] font-semibold">{inr(item.lineTotal)}</p>
                    {item.listTotal > item.lineTotal && (
                      <p className="text-[11px] text-clay">
                        saved {inr(item.listTotal - item.lineTotal)}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </article>
          ))}

          <div className="flex items-center gap-2 rounded-sm border border-dashed border-border p-3 text-[12px] text-muted-foreground">
            <Truck className="size-4 shrink-0 text-clay" />
            {settings.freeShippingAbove > 0
              ? `Free freight on orders above ${inr(settings.freeShippingAbove)}. Below that, a flat ${inr(settings.shippingFlat)} is added at checkout.`
              : "Free freight on every order."}
          </div>
        </div>

        {/* Summary */}
        <aside className="rounded-sm border border-border bg-card p-4 lg:sticky lg:top-28">
          <h2 className="font-display text-lg">Order summary</h2>
          <dl className="mt-4 space-y-2.5 text-[13px]">
            <div className="flex items-center justify-between">
              <dt className="text-muted-foreground">Subtotal ({cartPieces} pcs)</dt>
              <dd className="tabular font-medium">{inr(subtotal)}</dd>
            </div>
            {bulkSavings > 0 && (
              <div className="flex items-center justify-between text-leaf">
                <dt>Bulk bundle saving</dt>
                <dd className="tabular font-medium">− {inr(bulkSavings)}</dd>
              </div>
            )}
            <div className="flex items-center justify-between">
              <dt className="text-muted-foreground">
                {settings.gstEnabled
                  ? `GST (${settings.gstRatePct}%${settings.pricesIncludeGst ? ", included" : ""})`
                  : "GST"}
              </dt>
              <dd className="tabular font-medium">
                {settings.gstEnabled ? inr(gst) : "Not charged"}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-muted-foreground">Freight</dt>
              <dd className="tabular font-medium">{shipping === 0 ? "Free" : inr(shipping)}</dd>
            </div>
            <Separator />
            <div className="flex items-baseline justify-between">
              <dt className="font-display text-base">Payable</dt>
              <dd className="tabular font-display text-xl">{inr(total)}</dd>
            </div>
          </dl>

          {belowMinimum && (
            <p className="mt-3 rounded-sm bg-secondary p-2.5 text-[12px] text-foreground">
              <Package className="mr-1 inline size-3.5 text-clay" />
              Add {minPieces - cartPieces} more {minPieces - cartPieces === 1 ? "piece" : "pieces"}{" "}
              to reach the wholesale minimum of {minPieces}.
            </p>
          )}

          <Button
            className="mt-4 w-full rounded-sm"
            disabled={belowMinimum}
            onClick={() => void navigate({ to: "/checkout" })}
          >
            Continue to order details <ArrowRight className="size-4" />
          </Button>
          <p className="mt-2 text-center text-[11px] text-muted-foreground">
            Next: business details → confirm → viewing slot → payment
          </p>
        </aside>
      </div>
    </div>
  );
}
