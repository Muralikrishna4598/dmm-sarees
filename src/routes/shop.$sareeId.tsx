import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  CalendarClock,
  Check,
  Minus,
  Package,
  Plus,
  ShieldCheck,
  Star,
  Truck,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { SareeCard } from "@/components/saree-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { getSaree, piecesPerUnit, SAREES, unitPrice, WEAVERS, type BuyMode } from "@/lib/catalog";
import { inr } from "@/lib/format";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/shop/$sareeId")({
  loader: ({ params }) => {
    const saree = getSaree(params.sareeId);
    if (!saree) throw notFound();
    return { saree };
  },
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
  const { saree } = Route.useLoaderData();
  const { addToCart } = useStore();
  const navigate = useNavigate();
  const [mode, setMode] = useState<BuyMode>("pieces");
  const [units, setUnits] = useState(1);
  const [activeImage, setActiveImage] = useState(0);

  const weaver = WEAVERS.find((w) => w.id === saree.weaverId);
  const price = unitPrice(saree, mode);
  const pieces = piecesPerUnit(saree, mode) * units;
  const lineTotal = price * units;
  const listTotal = saree.pricePerPiece * pieces;
  const saved = listTotal - lineTotal;
  const related = SAREES.filter((s) => s.id !== saree.id && s.color === saree.color).slice(0, 4);
  const fallbackRelated = SAREES.filter((s) => s.id !== saree.id).slice(0, 4);
  const relatedList = related.length >= 2 ? related : fallbackRelated;

  const specs: Array<[string, string]> = [
    ["Fabric", saree.fabric],
    ["Colour", saree.color],
    ["Border", saree.border],
    ["Zari", saree.zari],
    ["Pallu", saree.pallu],
    ["Blouse", saree.blouse],
    ["Weight", `${saree.weightGrams} g`],
    ["Weave time", `${saree.weaveDays} days on a pit loom`],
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
        <span className="text-foreground">{saree.name}</span>
      </nav>

      <div className="mt-5 grid gap-8 lg:grid-cols-[1.05fr_1fr] lg:gap-12">
        {/* Gallery */}
        <div>
          <div className="overflow-hidden rounded-sm border border-border bg-secondary">
            <img
              src={saree.images[activeImage] ?? saree.images[0]}
              alt={`${saree.name} — view ${activeImage + 1}`}
              className="aspect-[4/5] w-full object-cover"
            />
          </div>
          <div className="mt-3 grid grid-cols-4 gap-2">
            {saree.images.map((img, i) => (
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
              {saree.description}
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
        <div className="lg:sticky lg:top-28 lg:self-start">
          <div className="flex flex-wrap items-center gap-2">
            {saree.tags.map((tag) => (
              <Badge key={tag} className="rounded-sm bg-primary text-[10px] uppercase">
                {tag.replace("-", " ")}
              </Badge>
            ))}
            <span className="flex items-center gap-1 text-[12px] text-muted-foreground">
              <Star className="size-3.5 fill-gold text-gold" />
              {saree.rating.toFixed(1)} · {saree.reviews} buyer reviews
            </span>
          </div>

          <h1 className="mt-3 font-display text-3xl leading-tight sm:text-4xl">{saree.name}</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Woven by{" "}
            <Link
              to="/weavers"
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              {saree.weaver}
            </Link>{" "}
            · {saree.village} · {saree.fabric}
          </p>

          <div className="mt-5 rounded-sm border border-border bg-card p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="eyebrow text-muted-foreground">Buying mode</p>
                <p className="mt-1 text-[12px] text-muted-foreground">
                  {mode === "pieces"
                    ? "No minimum per design — the 6-piece minimum applies to the cart."
                    : `A sealed bundle of ${saree.bundleSize} identical sarees from the same warp.`}
                </p>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setMode("pieces");
                  setUnits(1);
                }}
                className={[
                  "rounded-sm border p-3 text-left transition-colors",
                  mode === "pieces"
                    ? "border-primary bg-secondary/70"
                    : "border-border hover:border-primary/40",
                ].join(" ")}
              >
                <span className="flex items-center gap-1.5 text-[12px] font-semibold">
                  <Check
                    className={mode === "pieces" ? "size-3.5 text-primary" : "size-3.5 opacity-0"}
                  />
                  Per piece
                </span>
                <span className="tabular mt-1 block text-lg font-semibold">
                  {inr(saree.pricePerPiece)}
                </span>
                <span className="text-[11px] text-muted-foreground">1 saree</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMode("bundle");
                  setUnits(1);
                }}
                className={[
                  "rounded-sm border p-3 text-left transition-colors",
                  mode === "bundle"
                    ? "border-primary bg-secondary/70"
                    : "border-border hover:border-primary/40",
                ].join(" ")}
              >
                <span className="flex items-center gap-1.5 text-[12px] font-semibold">
                  <Check
                    className={mode === "bundle" ? "size-3.5 text-primary" : "size-3.5 opacity-0"}
                  />
                  Bundle of {saree.bundleSize}
                </span>
                <span className="tabular mt-1 block text-lg font-semibold">
                  {inr(unitPrice(saree, "bundle"))}
                </span>
                <span className="text-[11px] text-clay">
                  save {saree.bundleDiscountPct}% ·{" "}
                  {inr(unitPrice(saree, "bundle") / saree.bundleSize)}/pc
                </span>
              </button>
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
                onClick={() => {
                  addToCart(saree.id, mode, units);
                  toast.success("Added to bulk cart", {
                    description: `${units} × ${mode === "bundle" ? `bundle of ${saree.bundleSize}` : "piece"} · ${saree.name}`,
                  });
                }}
              >
                Add to cart
              </Button>
              <Button
                variant="outline"
                className="rounded-sm"
                onClick={() => {
                  addToCart(saree.id, mode, units);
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

            <div className="mt-4 space-y-2 border-t border-border pt-3 text-[12px] text-muted-foreground">
              <p className="flex items-center gap-2">
                <Package className="size-3.5 text-clay" />
                {saree.stockPieces} pieces in stock ·{" "}
                {Math.ceil(saree.stockPieces / saree.bundleSize)} bundles available
              </p>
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

          {weaver && (
            <div className="mt-4 rounded-sm border border-border bg-secondary/40 p-4">
              <p className="eyebrow text-clay">The weaver</p>
              <div className="mt-2 flex items-start justify-between gap-3">
                <div>
                  <p className="font-display text-base">{weaver.name}</p>
                  <p className="text-[12px] text-muted-foreground">
                    {weaver.village} · {weaver.looms} looms · weaving since {weaver.since}
                  </p>
                  <p className="mt-1 text-[12px] text-muted-foreground">{weaver.specialty}</p>
                </div>
                <span className="flex shrink-0 items-center gap-1 rounded-sm bg-card px-2 py-1 text-[12px] font-semibold">
                  <Star className="size-3 fill-gold text-gold" />
                  {weaver.rating.toFixed(1)}
                </span>
              </div>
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
            <SareeCard key={s.id} saree={s} />
          ))}
        </div>
      </section>
    </div>
  );
}
