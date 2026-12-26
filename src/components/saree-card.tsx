import { Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { useAdmin } from "@/lib/backend";
import type { AdminProduct } from "@/lib/backend/schema";
import { inr } from "@/lib/format";
import { piecesPerUnit, unitPrice, type BuyMode } from "@/lib/catalog";
import { useStore } from "@/lib/store";
import { bundlesAvailable, effectivePerPiece, resolveMode } from "@/lib/storefront";

const TAG_LABEL: Record<string, string> = {
  "best-seller": "Best seller",
  "new-arrival": "New arrival",
  limited: "Limited batch",
};

export function SareeCard({ saree, mode }: { saree: AdminProduct; mode?: BuyMode }) {
  const { addToCart } = useStore();
  const { settings } = useAdmin();
  const activeMode = resolveMode(settings, mode) ?? "pieces";
  const unit = unitPrice(saree, activeMode);
  const perPiece = effectivePerPiece(saree, activeMode);
  const pieces = piecesPerUnit(saree, activeMode);

  return (
    <article className="group flex flex-col overflow-hidden rounded-sm border border-border bg-card transition-shadow hover:shadow-[0_18px_40px_-28px_oklch(0.35_0.1_25/0.55)]">
      <Link
        to="/shop/$sareeId"
        params={{ sareeId: saree.slug }}
        className="relative block overflow-hidden bg-secondary"
      >
        <img
          src={saree.images[0]}
          alt={`${saree.name} — ${saree.color} Dharmavaram silk saree`}
          loading="lazy"
          className="aspect-[3/4] w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
        />
        <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-2.5">
          {saree.tags[0] ? (
            <Badge className="rounded-sm bg-primary/92 text-[10px] font-semibold tracking-wide text-primary-foreground uppercase backdrop-blur">
              {TAG_LABEL[saree.tags[0]] ?? saree.tags[0]}
            </Badge>
          ) : (
            <span />
          )}
          <span className="rounded-sm bg-background/90 px-1.5 py-1 text-[10.5px] font-semibold text-foreground backdrop-blur">
            {saree.soldThisMonth} sold
          </span>
        </div>
        {(settings.showWeaver || settings.showStock) && (
          <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-foreground/70 to-transparent px-2.5 pt-8 pb-2 text-[11px] text-background">
            <span className="truncate">
              {settings.showWeaver ? `${saree.weaver} · ${saree.village}` : saree.fabric}
            </span>
            {settings.showStock && (
              <span className="shrink-0 tabular">
                {activeMode === "bundle"
                  ? `${bundlesAvailable(saree)} bundles`
                  : `${saree.stockPieces} pcs`}
              </span>
            )}
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-3">
        <Link
          to="/shop/$sareeId"
          params={{ sareeId: saree.slug }}
          className="font-display text-[15px] leading-snug text-foreground hover:text-primary"
        >
          {saree.name}
        </Link>
        <p className="text-[11px] text-muted-foreground">
          {saree.fabric} · {saree.color}
        </p>

        <div className="mt-auto flex items-end justify-between gap-2 pt-1">
          <div>
            <p className="tabular text-sm font-semibold text-foreground">
              {inr(unit)}
              <span className="text-[11px] font-normal text-muted-foreground">
                {activeMode === "bundle" ? ` / ${pieces} pcs` : " / piece"}
              </span>
            </p>
            <p className="tabular text-[11px] text-clay">
              {activeMode === "bundle"
                ? `${inr(perPiece)} / piece · save ${saree.bundleDiscountPct}%`
                : `${saree.stockPieces} pieces in stock`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              addToCart(saree.id, activeMode, 1);
              toast.success(
                activeMode === "bundle" ? `Bundle of ${pieces} added` : "1 piece added",
                { description: `${saree.name} · ${inr(unit)}` },
              );
            }}
            aria-label={`Add ${saree.name} to cart`}
            className="grid size-9 shrink-0 place-items-center rounded-sm border border-border text-foreground transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground"
          >
            <Plus className="size-4" />
          </button>
        </div>
      </div>
    </article>
  );
}
