import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  CalendarClock,
  Check,
  Minus,
  Package,
  Plus,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { SareeCard } from "@/components/saree-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useAdmin } from "@/lib/backend";
import type { AdminProduct } from "@/lib/backend/schema";
import { getSaree, piecesPerUnit, unitPrice, type BuyMode } from "@/lib/catalog";
import { inr } from "@/lib/format";
import { useStore } from "@/lib/store";
import { allowedModes, bundlesAvailable, effectivePerPiece, resolveMode } from "@/lib/storefront";

export const Route = createFileRoute("/shop/$sareeId")({
  loader: ({ params }) => ({ saree: getSaree(params.sareeId) ?? null }),
  head: ({ loaderData }) => {
    const saree = loaderData?.saree;
    if (!saree) {
      return {
        meta: [{ title: "Saree unavailable | Dharmavaram Loom House" }],
      };
    }
    return {
      meta: [
        { title: `${saree.name} — Wholesale ${saree.color} Silk Saree` },
        {
          name: "description",
          content: `${saree.name}: ${saree.fabric}, ${saree.border}. Wholesale from ${inr(saree.pricePerPiece)} per piece or ${inr(unitPrice(saree, "bundle"))} per bundle of ${saree.bundleSize}.`,
        },
        { property: "og:title", content: `${saree.name} — Wholesale Silk Saree` },
        { property: "og:description", content: saree.description },
        { property: "og:image", content: saree.images[0] ?? "" },
        { name: "twitter:image", content: saree.images[0] ?? "" },
      ],
    };
  },
  notFoundComponent: SareeNotFound,
  component: SareeDetailPage,
});

function SareeNotFound() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-24 text-center">
      <p className="eyebrow text-clay">Design not found</p>
      <h1 className="mt-3 font-display text-3xl">This saree has left the loom</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        The design may have sold out of its batch. Browse the live catalogue instead.
      </p>
      <Button asChild className="mt-6 rounded-sm">
        <Link to="/shop">Back to the catalogue</Link>
      </Button>
    </div>
  );
}

function SareeDetailPage() {
  const { sareeId } = Route.useParams();
  const loaderData = Route.useLoaderData();
  const { addToCart } = useStore();
  const { products, settings } = useAdmin();

  // The dashboard is the source of truth: a design created in the control room
  // opens here even though it is not in the seeded catalogue.
  const product: AdminProduct | undefined =
    products.find((p) => p.slug === sareeId || p.id === sareeId) ??
    (loaderData.saree ? (loaderData.saree as AdminProduct) : undefined);

  if (!product) return <SareeNotFound />;
  return <SareeDetail product={product} />;
}

function SareeDetail({ product }: { product: AdminProduct }) {
  const { addToCart } = useStore();
  const { products, settings, activePacks } = useAdmin();
  const navigate = useNavigate();

  const modes = allowedModes(settings);
  const mode = resolveMode(settings, product.sellMode === "bundle" ? "bundle" : "pieces") ?? "pieces";
  const [buyMode, setBuyMode] = useState<BuyMode>(mode);
  const [units, setUnits] = useState(1);
  const [activeImage, setActiveImage] = useState(0);

  const price = unitPrice(product, buyMode);
  const pieces = piecesPerUnit(product, buyMode) * units;
  const lineTotal = price * units;
  const listTotal = product.pricePerPiece * pieces;
  const saved = listTotal - lineTotal;
  const perPiece = effectivePerPiece(product, buyMode);
  const bundles = bundlesAvailable(product);
  const soldOut = product.stockPieces <= 0;

  const related = products.filter((p) => p.id !== product.id && p.active && p.stockPieces > 0);
  const sameColour = related.filter((p) => p.color === product.color);
  const relatedList = (sameColour.length >= 2 ? sameColour : related).slice(0, 4);

  const packs = activePacks.filter((pack) => pack.sareeIds.includes(product.id));
  const storefrontFields = settings.customFields.filter(
    (f) => f.scope === "product" && f.showOnStorefront,
  );

  const specs: Array<[string, string]> = [
    ["Fabric", product.fabric],
    ["Colour", product.color],
    ["Border", product.border],
    ["Zari", product.zari],
    ["Pallu", product.pallu],
    ["Blouse", product.blouse],
    ["Weight", `${product.weightGrams} g`],
    ["Weave time", `${product.weaveDays} days on a pit loom`],
    ...storefrontFields.map(
      (f): [string, string] => [f.label, product.customValues?.[f.id] || "On request"],
    ),
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-10">
      <nav className="flex flex-wrap items-center gap-1.5 text-[12px] text-muted-foreground">
        <Link to="/" className="hover:text-primary">
          Home
        </Link>
        <span>/</span>
        <Link to="/shop" className="hover:text-primary">
          Shop
        </Link>
        <span>/</span>
        <span className="text-foreground">{product.name}</span>
      </nav>

      <div className="mt-5 grid gap-8 lg:grid-cols-[1.05fr_1fr] lg:gap-12">
        {/* Gallery */}
        <div>
          <div className="overflow-hidden rounded-sm border border-border bg-secondary">
            <img
              src={product.images[activeImage] ?? product.images[0]}
              alt={`${product.name} — view ${activeImage + 1}`}
              className="aspect-[4/5] w-full object-cover"
            />
          </div>
          <div className="mt-3 grid grid-cols-4 gap-2">
            {product.images.map((img, i) => (
              <button
                key={img}
                type="button"
                onClick={() => setActiveImage(i)}
                className={[
                  "overflow-hidden rounded-sm border transition-colors",
                  activeImage === i ? "border-primary" : "border-border hover:border-primary/40",
                ].join(" ")}
                aria-label={`Show image ${i + 1}`}
              >
                <img
                  src={img}
                  alt=""
                  loading="lazy"
                  className="aspect-square w-full object-cover"
                />
              </button>
            ))}
          </div>

          <div className="mt-5 rounded-sm border border-border bg-card p-4">
            <h2 className="font-display text-lg">About this weave</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {product.description}
            </p>
            <Separator className="my-4" />
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-[13px]">
              {specs.map(([k, v]) => (
                <div key={k}>
                  <dt className="text-[11px] tracking-wide text-muted-foreground uppercase">{k}</dt>
                  <dd className="mt-0.5 font-medium text-foreground">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* Buy panel */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="flex flex-wrap items-center gap-2">
            {product.tags.map((tag) => (
              <Badge key={tag} className="rounded-sm bg-primary text-[10px] uppercase">
                {tag.replace("-", " ")}
              </Badge>
            ))}
            <span className="text-[12px] text-muted-foreground">
              {product.soldThisMonth} pieces sold this month
            </span>
          </div>

          <h1 className="mt-3 font-display text-3xl leading-tight sm:text-4xl">{product.name}</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {settings.showWeaver ? (
              <>
                Woven by{" "}
                <Link
                  to="/weavers"
                  className="font-medium text-primary underline-offset-4 hover:underline"
                >
                  {product.weaver}
                </Link>{" "}
                · {product.village} · {product.fabric}
              </>
            ) : (
              product.fabric
            )}
          </p>

          <div className="mt-5 rounded-sm border border-border bg-card p-4">
            {modes.length === 0 ? (
              <p className="text-[12.5px] text-destructive">
                Ordering is paused. Talk to the desk to open a buying window.
              </p>
            ) : (
              <>
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="eyebrow text-muted-foreground">Buying mode</p>
                    <p className="mt-1 text-[12px] text-muted-foreground">
                      {buyMode === "pieces"
                        ? `No minimum per design — the ${settings.minOrderPieces}-piece minimum applies to the cart.`
                        : `A sealed bundle of ${product.bundleSize} identical sarees from the same warp.`}
                    </p>
                  </div>
                </div>

                <div className={modes.length > 1 ? "mt-3 grid grid-cols-2 gap-2" : "mt-3"}>
                  {modes.includes("pieces") && (
                    <button
                      type="button"
                      onClick={() => {
                        setBuyMode("pieces");
                        setUnits(1);
                      }}
                      className={[
                        "rounded-sm border p-3 text-left transition-colors",
                        buyMode === "pieces"
                          ? "border-primary bg-secondary/70"
                          : "border-border hover:border-primary/40",
                      ].join(" ")}
                    >
                      <span className="flex items-center gap-1.5 text-[12px] font-semibold">
                        <Check
                          className={
                            buyMode === "pieces" ? "size-3.5 text-primary" : "size-3.5 opacity-0"
                          }
                        />
                        Per piece
                      </span>
                      <span className="tabular mt-1 block text-lg font-semibold">
                        {inr(product.pricePerPiece)}
                      </span>
                      <span className="text-[11px] text-muted-foreground">1 saree</span>
                    </button>
                  )}

                  {modes.includes("bundle") && (
                    <button
                      type="button"
                      onClick={() => {
                        setBuyMode("bundle");
                        setUnits(1);
                      }}
                      className={[
                        "rounded-sm border p-3 text-left transition-colors",
                        buyMode === "bundle"
                          ? "border-primary bg-secondary/70"
                          : "border-border hover:border-primary/40",
                      ].join(" ")}
                    >
                      <span className="flex items-center gap-1.5 text-[12px] font-semibold">
                        <Check
                          className={
                            buyMode === "bundle" ? "size-3.5 text-primary" : "size-3.5 opacity-0"
                          }
                        />
                        Bundle of {product.bundleSize}
                      </span>
                      <span className="tabular mt-1 block text-lg font-semibold">
                        {inr(unitPrice(product, "bundle"))}
                      </span>
                      <span className="text-[11px] text-clay">
                        save {product.bundleDiscountPct}% · {inr(perPiece)}/pc
                      </span>
                    </button>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between gap-3">
                  <div className="inline-flex items-center rounded-sm border border-border">
                    <button
                      type="button"
                      onClick={() => setUnits((u) => Math.max(1, u - 1))}
                      className="grid size-9 place-items-center text-foreground transition-colors hover:bg-secondary"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="size-3.5" />
                    </button>
                    <span className="tabular w-10 text-center text-sm font-semibold">{units}</span>
                    <button
                      type="button"
                      onClick={() => setUnits((u) => Math.min(99, u + 1))}
                      className="grid size-9 place-items-center text-foreground transition-colors hover:bg-secondary"
                      aria-label="Increase quantity"
                    >
                      <Plus className="size-3.5" />
                    </button>
                  </div>
                  <div className="text-right">
                    <p className="tabular text-xl font-semibold text-foreground">{inr(lineTotal)}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {pieces} pieces · excl. GST
                      {saved > 0 ? ` · you save ${inr(saved)}` : ""}
                    </p>
                  </div>
                </div>

                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  <Button
                    className="rounded-sm"
                    disabled={soldOut}
                    onClick={() => {
                      addToCart(product.id, buyMode, units);
                      toast.success("Added to bulk cart", {
                        description: `${units} × ${buyMode === "bundle" ? `bundle of ${product.bundleSize}` : "piece"} · ${product.name}`,
                      });
                    }}
                  >
                    {soldOut ? "Out of stock" : "Add to cart"}
                  </Button>
                  <Button
                    variant="outline"
                    className="rounded-sm"
                    disabled={soldOut}
                    onClick={() => {
                      addToCart(product.id, buyMode, units);
                      void navigate({ to: "/checkout" });
                    }}
                  >
                    Order now <ArrowRight className="size-4" />
                  </Button>
                </div>

                <Button asChild variant="ghost" className="mt-2 w-full rounded-sm text-[13px]">
                  <Link to="/appointments">
                    <CalendarClock className="size-4" /> Book a slot to view this saree
                  </Link>
                </Button>
              </>
            )}

            <div className="mt-4 space-y-2 border-t border-border pt-3 text-[12px] text-muted-foreground">
              {settings.showStock && (
                <p className="flex items-center gap-2">
                  <Package className="size-3.5 text-clay" />
                  {product.stockPieces} pieces in stock · {bundles} bundles available
                </p>
              )}
              <p className="flex items-center gap-2">
                <Truck className="size-3.5 text-clay" />
                Packed in 48h · tracked dispatch across India
              </p>
              <p className="flex items-center gap-2">
                <ShieldCheck className="size-3.5 text-clay" />
                7-day damage-only return with pickup
              </p>
            </div>
          </div>

          {packs.length > 0 && (
            <div className="mt-4 rounded-sm border border-border bg-secondary/40 p-4">
              <p className="eyebrow text-clay">Part of a bundle pack</p>
              <ul className="mt-2 space-y-1.5">
                {packs.map((pack) => (
                  <li key={pack.id} className="text-[12.5px]">
                    <span className="font-medium">{pack.name}</span>{" "}
                    <span className="text-muted-foreground">
                      · {pack.piecesPerDesign} pieces of each design
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      <section className="mt-14">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-2xl sm:text-3xl">You may also stock</h2>
          <Link to="/shop" className="text-sm font-medium text-primary">
            All designs
          </Link>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {relatedList.map((s) => (
            <SareeCard key={s.id} saree={s} mode={buyMode} />
          ))}
        </div>
      </section>
    </div>
  );
}
