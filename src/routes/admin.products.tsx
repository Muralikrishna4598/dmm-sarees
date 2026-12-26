import { createFileRoute } from "@tanstack/react-router";
import { Boxes, IndianRupee, Percent, Plus, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { AdminPageHeader, SectionCard, StatCard } from "@/components/admin/controls";
import { ProductDialog } from "@/components/admin/product-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAdmin, usePermissions } from "@/lib/backend";
import {
  averageMarginPct,
  bundleValue,
  landingCost,
  marginPct,
  stockValue,
} from "@/lib/backend/pricing";
import type { AdminProduct } from "@/lib/backend/schema";
import { IMAGES } from "@/lib/catalog";
import { inr, inrCompact } from "@/lib/format";

export const Route = createFileRoute("/admin/products")({
  head: () => ({
    meta: [
      { title: "Inventory — Designs, Costing & GST" },
      {
        name: "description",
        content:
          "Add designs with code, colour, bare cost, landing cost, margin, GST, bundle size and stock. Publish or hide each design from the storefront.",
      },
      { property: "og:title", content: "Inventory — Designs, Costing & GST" },
      { property: "og:description", content: "Costing, margin and stock for every design." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: InventoryPage,
});

function emptyProduct(
  defaultBundle: number,
  colorName: string,
  colorHex: string,
  categoryId: string,
  sku: string,
): AdminProduct {
  return {
    id: `dsp-${Math.floor(200 + Math.random() * 700)}`,
    slug: "",
    name: "",
    categoryId,
    sku,
    weaverId: "",
    weaver: "",
    village: "Dharmavaram",
    fabric: "Pure silk · 3-ply",
    color: colorName,
    colorHex,
    border: "",
    zari: "Tested 2g gold zari",
    weightGrams: 700,
    pricePerPiece: 0,
    mrpPerPiece: 0,
    bundleSize: defaultBundle,
    bundleDiscountPct: 8,
    images: [IMAGES.maroon],
    tags: [],
    stockPieces: 0,
    description: "",
    pallu: "",
    blouse: "0.8 m blouse piece",
    rating: 0,
    reviews: 0,
    soldThisMonth: 0,
    weaveDays: 10,
    code: "",
    sellMode: "both",
    active: true,
    bareCost: 0,
    freightPerPiece: 70,
    otherCostPerPiece: 100,
    gstPct: 5,
    customValues: {},
  };
}

function InventoryPage() {
  const {
    products,
    colors,
    settings,
    weavers,
    categories,
    addProduct,
    updateProduct,
    removeProduct,
    allocateSku,
  } = useAdmin();
  const can = usePermissions();
  const [query, setQuery] = useState("");
  const [colorFilter, setColorFilter] = useState("all");
  const [sort, setSort] = useState<"price" | "margin" | "stock">("price");
  const [editing, setEditing] = useState<AdminProduct | null>(null);

  const productFields = settings.customFields.filter((f) => f.scope === "product");

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products
      .filter((p) => (colorFilter === "all" ? true : p.color === colorFilter))
      .filter(
        (p) =>
          q.length === 0 ||
          p.name.toLowerCase().includes(q) ||
          p.code.toLowerCase().includes(q) ||
          p.color.toLowerCase().includes(q),
      )
      .sort((a, b) => {
        if (sort === "margin") return marginPct(b) - marginPct(a);
        if (sort === "stock") return b.stockPieces - a.stockPieces;
        return b.pricePerPiece - a.pricePerPiece;
      });
  }, [products, query, colorFilter, sort]);

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="Inventory"
        title="Designs & costing"
        description="Bare cost is what the weaver is paid; landing cost adds freight and other per-piece charges; margin is selling price against landing cost."
        actions={
          <Button
            className="rounded-sm"
            disabled={!can.editInventory}
            onClick={() => {
              const category = categories[0];
              setEditing(
                emptyProduct(
                  category?.defaultBundleSize ?? settings.defaultBundleSize,
                  colors[0]?.name ?? "Oxblood Maroon",
                  colors[0]?.hex ?? "#6d1a24",
                  category?.id ?? "",
                  category ? allocateSku(category.id) : "",
                ),
              );
            }}
          >
            <Plus className="size-4" /> New design
          </Button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={Boxes}
          label="Designs"
          value={String(products.length)}
          note={`${products.filter((p) => p.active).length} live`}
        />
        <StatCard
          icon={Percent}
          label="Average margin"
          value={`${averageMarginPct(products).toFixed(1)}%`}
          tone="good"
        />
        <StatCard
          icon={IndianRupee}
          label="Stock at cost"
          value={inrCompact(stockValue(products))}
          note={`${products.reduce((a, p) => a + p.stockPieces, 0)} pieces`}
        />
        <StatCard
          icon={Boxes}
          label="Low stock"
          value={String(products.filter((p) => p.stockPieces < 40).length)}
          note="below 40 pieces"
          tone="warn"
        />
      </div>

      <SectionCard
        title="Catalogue"
        description="Search, filter by palette colour, sort by price, margin or stock."
      >
        <div className="grid gap-2 p-4 sm:grid-cols-[1fr_180px_180px]">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, code or colour"
              className="h-9 rounded-sm pl-8 text-[12.5px]"
            />
          </div>
          <Select value={colorFilter} onValueChange={setColorFilter}>
            <SelectTrigger className="h-9 rounded-sm text-[12.5px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All colours</SelectItem>
              {colors.map((c) => (
                <SelectItem key={c.id} value={c.name}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={sort} onValueChange={(v) => setSort(v as typeof sort)}>
            <SelectTrigger className="h-9 rounded-sm text-[12.5px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="price">Sort: price high → low</SelectItem>
              <SelectItem value="margin">Sort: margin high → low</SelectItem>
              <SelectItem value="stock">Sort: stock high → low</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-[12.5px]">
            <thead className="bg-secondary/50 text-[10.5px] uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Design</th>
                <th className="px-4 py-2.5 font-semibold">SKU</th>
                <th className="px-4 py-2.5 font-semibold">Colour</th>
                <th className="px-4 py-2.5 text-right font-semibold">Piece</th>
                <th className="px-4 py-2.5 text-right font-semibold">Bundle</th>
                {can.viewCosts && (
                  <>
                    <th className="px-4 py-2.5 text-right font-semibold">Bare</th>
                    <th className="px-4 py-2.5 text-right font-semibold">Landing</th>
                    <th className="px-4 py-2.5 text-right font-semibold">Margin</th>
                  </>
                )}
                <th className="px-4 py-2.5 text-right font-semibold">Stock</th>
                <th className="px-4 py-2.5 text-right font-semibold">Live</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((p) => (
                <tr key={p.id} className="hover:bg-secondary/30">
                  <td className="px-4 py-2.5">
                    <button
                      type="button"
                      onClick={() => setEditing(p)}
                      className="text-left font-medium text-primary hover:underline"
                    >
                      {p.name || "Untitled design"}
                    </button>
                    <p className="text-[10.5px] text-muted-foreground">
                      {categories.find((c) => c.id === p.categoryId)?.name ?? "Unfiled"} ·{" "}
                      {p.fabric}
                    </p>
                  </td>
                  <td className="tabular px-4 py-2.5 text-[11px] whitespace-nowrap text-muted-foreground">
                    {p.sku || p.code}
                  </td>
                  <td className="px-4 py-2.5">
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        className="size-3 rounded-full border border-border"
                        style={{ backgroundColor: p.colorHex }}
                      />
                      {p.color}
                    </span>
                  </td>
                  <td className="tabular px-4 py-2.5 text-right">{inr(p.pricePerPiece)}</td>
                  <td className="tabular px-4 py-2.5 text-right">
                    {inr(bundleValue(p))}
                    <span className="block text-[10px] text-muted-foreground">
                      {p.bundleSize} pcs · −{p.bundleDiscountPct}%
                    </span>
                  </td>
                  {can.viewCosts && (
                    <>
                      <td className="tabular px-4 py-2.5 text-right text-muted-foreground">
                        {inr(p.bareCost)}
                      </td>
                      <td className="tabular px-4 py-2.5 text-right text-muted-foreground">
                        {inr(landingCost(p))}
                      </td>
                      <td className="tabular px-4 py-2.5 text-right font-medium">
                        <span className={marginPct(p) < 20 ? "text-destructive" : "text-leaf"}>
                          {marginPct(p).toFixed(1)}%
                        </span>
                      </td>
                    </>
                  )}
                  <td className="tabular px-4 py-2.5 text-right">{p.stockPieces}</td>
                  <td className="px-4 py-2.5 text-right">
                    <Badge
                      variant={p.active ? "default" : "secondary"}
                      className="rounded-sm text-[10px] uppercase"
                    >
                      {p.active ? "live" : "hidden"}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      <ProductDialog
        product={editing}
        onClose={() => setEditing(null)}
        onSave={(next, isNew) => {
          if (isNew) {
            addProduct(next);
            toast.success("Design added", { description: next.name });
          } else {
            updateProduct(next.id, next);
            toast.success("Design updated", { description: next.name });
          }
          setEditing(null);
        }}
        onDelete={(id) => {
          removeProduct(id);
          setEditing(null);
          toast.success("Design removed");
        }}
        colorOptions={colors.map((c) => ({ name: c.name, hex: c.hex }))}
        weaverOptions={weavers.map((w) => ({ id: w.id, name: w.name }))}
        customFields={productFields}
        categories={categories}
        canViewCosts={can.viewCosts}
        canPublish={can.publishProducts}
      />
    </div>
  );
}
