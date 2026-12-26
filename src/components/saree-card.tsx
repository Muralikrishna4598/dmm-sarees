import { Link } from "@tanstack/react-router";
import { Plus, Star } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { inr } from "@/lib/format";
import { unitPrice, type Saree } from "@/lib/catalog";
import { useStore } from "@/lib/store";

const TAG_LABEL: Record<string, string> = {
  "best-seller": "Best seller",
  "new-arrival": "New arrival",
  limited: "Limited batch",
};

export function SareeCard({ saree }: { saree: Saree }) {
  const { addToCart } = useStore();
  const bundlePrice = unitPrice(saree, "bundle");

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
              {TAG_LABEL[saree.tags[0]]}
            </Badge>
          ) : (
            <span />
          )}
          <span className="flex items-center gap-1 rounded-sm bg-background/90 px-1.5 py-1 text-[11px] font-semibold text-foreground backdrop-blur">
            <Star className="size-3 fill-gold text-gold" />
            {saree.rating.toFixed(1)}
          </span>
        </div>
        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-foreground/70 to-transparent px-2.5 pt-8 pb-2 text-[11px] text-background">
          <span className="truncate">
            {saree.weaver} · {saree.village}
          </span>
          <span className="shrink-0 tabular">{saree.stockPieces} pcs</span>
        </div>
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
              {inr(saree.pricePerPiece)}
              <span className="text-[11px] font-normal text-muted-foreground"> /piece</span>
            </p>
            <p className="tabular text-[11px] text-clay">
              {inr(bundlePrice)} / bundle of {saree.bundleSize} · save {saree.bundleDiscountPct}%
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              addToCart(saree.id, "bundle", 1);
              toast.success(`Bundle of ${saree.bundleSize} added`, {
                description: `${saree.name} · ${inr(bundlePrice)}`,
              });
            }}
            aria-label={`Add a bundle of ${saree.bundleSize} ${saree.name} to cart`}
            className="grid size-9 shrink-0 place-items-center rounded-sm border border-border text-foreground transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground"
          >
            <Plus className="size-4" />
          </button>
        </div>
      </div>
    </article>
  );
}
