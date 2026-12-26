import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Boxes, LayoutGrid, Package, SlidersHorizontal } from "lucide-react";
import { useMemo } from "react";
import { z } from "zod";

import { SareeCard } from "@/components/saree-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAdmin } from "@/lib/backend";
import type { BuyMode } from "@/lib/catalog";
import { inr } from "@/lib/format";
import {
  allowedModes,
  inStock,
  livePacks,
  resolveMode,
  stockColors,
  stockFabrics,
} from "@/lib/storefront";

const shopSearchSchema = z.object({
  mode: z.enum(["pieces", "bundle"]).optional(),
  sort: z.enum(["popular", "new", "price-asc", "price-desc"]).optional(),
  color: z.string().optional(),
  fabric: z.string().optional(),
});

export const Route = createFileRoute("/shop/")({
  validateSearch: (search) => shopSearchSchema.parse(search),
  head: () => ({
    meta: [
      { title: "Shop Wholesale Silk Sarees by Piece or Bundle" },
      {
        name: "description",
        content:
          "Browse the live Dharmavaram silk saree catalogue with piece and bundle rates, real stock counts and GST-ready wholesale pricing.",
      },
      { property: "og:title", content: "Shop Wholesale Silk Sarees by Piece or Bundle" },
      {
        property: "og:description",
        content: "Piece and bundle rates on every design, with live stock counts.",
      },
    ],
  }),
  component: ShopPage,
});

function ShopPage() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/shop/" });
  const { settings, activeProducts, activeColors, activePacks } = useAdmin();

  const modes = allowedModes(settings);
  const mode = resolveMode(settings, search.mode);
  const colours = useMemo(
    () => stockColors(activeProducts, activeColors),
    [activeProducts, activeColors],
  );
  const fabrics = useMemo(() => stockFabrics(activeProducts), [activeProducts]);
  const packs = useMemo(() => livePacks(activePacks, activeProducts), [activePacks, activeProducts]);

  const results = useMemo(() => {
    let list = inStock(activeProducts);
    if (search.color) list = list.filter((s) => s.color === search.color);
    if (search.fabric) list = list.filter((s) => s.fabric === search.fabric);

    switch (search.sort) {
      case "new":
        list = [...list].sort(
          (a, b) => Number(b.tags.includes("new-arrival")) - Number(a.tags.includes("new-arrival")),
        );
        break;
      case "price-asc":
        list = [...list].sort((a, b) => a.pricePerPiece - b.pricePerPiece);
        break;
      case "price-desc":
        list = [...list].sort((a, b) => b.pricePerPiece - a.pricePerPiece);
        break;
      default:
        list = [...list].sort((a, b) => b.soldThisMonth - a.soldThisMonth);
    }
    return list;
  }, [activeProducts, search.color, search.fabric, search.sort]);

  const totalPieces = results.reduce((a, s) => a + s.stockPieces, 0);

  if (mode === null) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <p className="eyebrow text-clay">Ordering paused</p>
        <h1 className="mt-3 font-display text-3xl">The counter is closed for now</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Both piece and bundle ordering are switched off. Talk to the desk and we will open a
          buying window for your counter.
        </p>
        <Button asChild className="mt-6 rounded-sm">
          <Link to="/contact">Contact the desk</Link>
        </Button>
      </div>
    );
  }

  return (
    <div>
      <section className="border-b border-border bg-secondary/30">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
          <p className="eyebrow text-clay">The loom, live</p>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl">
                Wholesale saree catalogue
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                {results.length} designs · {totalPieces} pieces in stock · minimum{" "}
                {settings.minOrderPieces} pieces per order.
              </p>
            </div>
            {modes.length > 1 && (
              <div className="flex items-center gap-2 rounded-sm border border-border bg-card p-1">
                <ModeButton
                  active={mode === "pieces"}
                  onClick={() => navigate({ search: (prev) => ({ ...prev, mode: "pieces" }) })}
                  icon={LayoutGrid}
                  label="Pieces"
                />
                <ModeButton
                  active={mode === "bundle"}
                  onClick={() => navigate({ search: (prev) => ({ ...prev, mode: "bundle" }) })}
                  icon={Package}
                  label="Bundles"
                />
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-10">
        <div className="flex flex-col gap-4 rounded-sm border border-border bg-card p-3 sm:p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
              <SlidersHorizontal className="size-3.5" /> Colour
            </span>
            <button
              type="button"
              onClick={() => navigate({ search: (prev) => ({ ...prev, color: undefined }) })}
              className={[
                "rounded-sm border px-2.5 py-1 text-[12px] transition-colors",
                !search.color
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border text-muted-foreground hover:border-primary/40",
              ].join(" ")}
            >
              All
            </button>
            {colours.map((swatch) => {
              const active = search.color === swatch.name;
              return (
                <button
                  key={swatch.id}
                  type="button"
                  onClick={() =>
                    navigate({
                      search: (prev) => ({ ...prev, color: active ? undefined : swatch.name }),
                    })
                  }
                  className={[
                    "inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-1 text-[12px] transition-colors",
                    active
                      ? "border-primary bg-secondary text-foreground"
                      : "border-border text-muted-foreground hover:border-primary/40",
                  ].join(" ")}
                >
                  {swatch.name}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Select
              value={search.fabric ?? "all"}
              onValueChange={(v) =>
                navigate({
                  search: (prev) => ({ ...prev, fabric: v === "all" ? undefined : v }),
                })
              }
            >
              <SelectTrigger className="h-9 w-[190px] rounded-sm text-[13px]">
                <SelectValue placeholder="All fabrics" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All fabrics</SelectItem>
                {fabrics.map((f) => (
                  <SelectItem key={f} value={f}>
                    {f}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={search.sort ?? "popular"}
              onValueChange={(v) =>
                navigate({
                  search: (prev) => ({
                    ...prev,
                    sort: v as "popular" | "new" | "price-asc" | "price-desc",
                  }),
                })
              }
            >
              <SelectTrigger className="h-9 w-[170px] rounded-sm text-[13px]">
                <SelectValue placeholder="Sort" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="popular">Most selling</SelectItem>
                <SelectItem value="new">New arrivals</SelectItem>
                <SelectItem value="price-asc">Price: low to high</SelectItem>
                <SelectItem value="price-desc">Price: high to low</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 text-[12px] text-muted-foreground">
          <Badge variant="secondary" className="rounded-sm">
            {mode === "bundle" ? "Bundle pricing on" : "Piece pricing on"}
          </Badge>
          <span>
            {mode === "bundle"
              ? "Bundle rates already carry the bulk discount — the cart shows the exact saving."
              : "Switch to bundles to see the discounted per-piece rate."}
          </span>
          {(search.color || search.fabric) && (
            <Button
              variant="ghost"
              size="sm"
              className="h-7 rounded-sm px-2 text-[12px]"
              onClick={() =>
                navigate({ search: (prev) => ({ ...prev, color: undefined, fabric: undefined }) })
              }
            >
              Clear filters
            </Button>
          )}
        </div>

        {results.length === 0 ? (
          <div className="mt-10 rounded-sm border border-dashed border-border p-12 text-center">
            <p className="font-display text-xl">No designs match those filters</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Clear the filters to see the full catalogue.
            </p>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {results.map((saree) => (
              <SareeCard key={saree.id} saree={saree} mode={mode} />
            ))}
          </div>
        )}

        {mode === "bundle" && packs.length > 0 && (
          <div className="mt-12">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="eyebrow flex items-center gap-2 text-clay">
                  <Boxes className="size-3.5" /> Ready bundles
                </p>
                <h2 className="mt-2 font-display text-2xl sm:text-3xl">Packs cut by the house</h2>
                <p className="mt-1 max-w-xl text-sm text-muted-foreground">
                  Curated groups sold as one unit — the same number of pieces of every design in the
                  pack.
                </p>
              </div>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {packs.map((row) => (
                <article
                  key={row.pack.id}
                  className="flex flex-col rounded-sm border border-border bg-card p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-display text-base leading-snug">{row.pack.name}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {row.pack.code} · {row.sarees.length} designs · {row.pieces} pieces
                      </p>
                    </div>
                    <Badge className="shrink-0 rounded-sm bg-gold text-[10px] font-semibold text-accent-foreground uppercase">
                      Save {inr(row.saving)}
                    </Badge>
                  </div>
                  <div className="mt-3 flex gap-1.5">
                    {row.sarees.slice(0, 4).map((s) => (
                      <img
                        key={s.id}
                        src={s.images[0]}
                        alt={s.name}
                        loading="lazy"
                        className="size-11 rounded-sm border border-border object-cover"
                      />
                    ))}
                  </div>
                  <div className="mt-auto flex items-end justify-between gap-2 pt-3">
                    <div>
                      <p className="tabular text-sm font-semibold">{inr(row.total)}</p>
                      <p className="tabular text-[11px] text-muted-foreground">
                        {inr(row.perPiece)} / piece
                      </p>
                    </div>
                    <Button asChild size="sm" className="rounded-sm">
                      <Link to="/shop" search={{ mode: "bundle" }}>
                        Pick designs
                      </Link>
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function ModeButton({
  active,
  onClick,
  icon: Icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: typeof LayoutGrid;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "inline-flex items-center gap-1.5 rounded-sm px-3 py-1.5 text-[13px] font-medium transition-colors",
        active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
      ].join(" ")}
    >
      <Icon className="size-3.5" /> {label}
    </button>
  );
}

export type { BuyMode };
