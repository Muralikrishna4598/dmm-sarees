import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { LayoutGrid, Package, SlidersHorizontal } from "lucide-react";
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
import { COLORS, FABRICS, SAREES, unitPrice } from "@/lib/catalog";
import { inr } from "@/lib/format";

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
          "Browse 12 live Dharmavaram silk saree designs with piece and bundle rates, real stock counts, weaver details and GST-ready wholesale pricing.",
      },
      { property: "og:title", content: "Shop Wholesale Silk Sarees by Piece or Bundle" },
      {
        property: "og:description",
        content:
          "Piece and bundle rates on every design, with live stock counts and weaver details.",
      },
    ],
  }),
  component: ShopPage,
});

function ShopPage() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/shop/" });
  const { activeColors } = useAdmin();
  const palette =
    activeColors.length > 0
      ? activeColors
      : COLORS.map((c) => ({
          id: c,
          name: c,
          hex: SAREES.find((s) => s.color === c)?.colorHex ?? "#888",
          active: true,
        }));

  const results = useMemo(() => {
    let list = [...SAREES];
    if (search.color) list = list.filter((s) => s.color === search.color);
    if (search.fabric) list = list.filter((s) => s.fabric === search.fabric);

    switch (search.sort) {
      case "new":
        list = list.sort(
          (a, b) => Number(b.tags.includes("new-arrival")) - Number(a.tags.includes("new-arrival")),
        );
        break;
      case "price-asc":
        list = list.sort((a, b) => a.pricePerPiece - b.pricePerPiece);
        break;
      case "price-desc":
        list = list.sort((a, b) => b.pricePerPiece - a.pricePerPiece);
        break;
      default:
        list = list.sort((a, b) => b.soldThisMonth - a.soldThisMonth);
    }
    return list;
  }, [search.color, search.fabric, search.sort]);

  const mode = search.mode ?? "pieces";
  const totalPieces = results.reduce((a, s) => a + s.stockPieces, 0);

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
                {results.length} designs · {totalPieces} pieces in stock. Every design is priced per
                piece and per bundle — switch the toggle and the whole catalogue re-prices.
              </p>
            </div>
            <div className="flex items-center gap-2 rounded-sm border border-border bg-card p-1">
              <button
                type="button"
                onClick={() => navigate({ search: (prev) => ({ ...prev, mode: "pieces" }) })}
                className={[
                  "inline-flex items-center gap-1.5 rounded-sm px-3 py-1.5 text-[13px] font-medium transition-colors",
                  mode === "pieces"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground",
                ].join(" ")}
              >
                <LayoutGrid className="size-3.5" /> Pieces
              </button>
              <button
                type="button"
                onClick={() => navigate({ search: (prev) => ({ ...prev, mode: "bundle" }) })}
                className={[
                  "inline-flex items-center gap-1.5 rounded-sm px-3 py-1.5 text-[13px] font-medium transition-colors",
                  mode === "bundle"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground",
                ].join(" ")}
              >
                <Package className="size-3.5" /> Bundles
              </button>
            </div>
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
            {palette.map((swatch) => {
              const color = swatch.name;
              const hex = swatch.hex;
              const active = search.color === color;
              return (
                <button
                  key={swatch.id}
                  type="button"
                  onClick={() =>
                    navigate({
                      search: (prev) => ({ ...prev, color: active ? undefined : color }),
                    })
                  }
                  className={[
                    "inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-1 text-[12px] transition-colors",
                    active
                      ? "border-primary bg-secondary text-foreground"
                      : "border-border text-muted-foreground hover:border-primary/40",
                  ].join(" ")}
                >
                  <span
                    className="size-3 rounded-full ring-1 ring-foreground/15"
                    style={{ backgroundColor: hex }}
                  />
                  {color}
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
                {FABRICS.map((f) => (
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
              ? "Bundle rates include the bulk discount — the cart shows the exact saving."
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
              <div key={saree.id} className="flex flex-col">
                <SareeCard saree={saree} />
                <p className="mt-1.5 px-0.5 text-[11px] text-muted-foreground">
                  {mode === "bundle" ? (
                    <>
                      Bundle of {saree.bundleSize}:{" "}
                      <span className="tabular font-medium text-foreground">
                        {inr(unitPrice(saree, "bundle"))}
                      </span>{" "}
                      · {inr(unitPrice(saree, "bundle") / saree.bundleSize)}/pc
                    </>
                  ) : (
                    <>
                      Piece rate:{" "}
                      <span className="tabular font-medium text-foreground">
                        {inr(saree.pricePerPiece)}
                      </span>{" "}
                      · MRP {inr(saree.mrpPerPiece)}
                    </>
                  )}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
