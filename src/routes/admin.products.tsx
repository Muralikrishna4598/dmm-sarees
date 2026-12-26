import { createFileRoute } from "@tanstack/react-router";
import { Boxes, IndianRupee, Percent, Plus, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { AdminPageHeader, SectionCard, StatCard, ToggleRow } from "@/components/admin/controls";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAdmin } from "@/lib/backend";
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

function emptyProduct(defaultBundle: number, colorName: string, colorHex: string): AdminProduct {
  return {
    id: `dsp-${Math.floor(200 + Math.random() * 700)}`,
    slug: "",
    name: "",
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
    active: true,
    bareCost: 0,
    freightPerPiece: 70,
    otherCostPerPiece: 100,
    gstPct: 5,
    customValues: {},
  };
}

function InventoryPage() {
  const { products, colors, settings, weavers, addProduct, updateProduct, removeProduct } =
    useAdmin();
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
            onClick={() =>
              setEditing(
                emptyProduct(
                  settings.defaultBundleSize,
                  colors[0]?.name ?? "Oxblood Maroon",
                  colors[0]?.hex ?? "#6d1a24",
                ),
              )
            }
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
                <th className="px-4 py-2.5 font-semibold">Colour</th>
                <th className="px-4 py-2.5 text-right font-semibold">Piece</th>
                <th className="px-4 py-2.5 text-right font-semibold">Bundle</th>
                <th className="px-4 py-2.5 text-right font-semibold">Bare</th>
                <th className="px-4 py-2.5 text-right font-semibold">Landing</th>
                <th className="px-4 py-2.5 text-right font-semibold">Margin</th>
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
                      {p.code || "no code"} · {p.fabric}
                    </p>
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
      />
    </div>
  );
}

function ProductDialog({
  product,
  onClose,
  onSave,
  onDelete,
  colorOptions,
  weaverOptions,
  customFields,
}: {
  product: AdminProduct | null;
  onClose: () => void;
  onSave: (product: AdminProduct, isNew: boolean) => void;
  onDelete: (id: string) => void;
  colorOptions: Array<{ name: string; hex: string }>;
  weaverOptions: Array<{ id: string; name: string }>;
  customFields: Array<{ id: string; label: string; type: string }>;
}) {
  const [draft, setDraft] = useState<AdminProduct | null>(product);
  const [isNew, setIsNew] = useState(false);

  // Re-seed the draft whenever a different design is opened.
  const openedId = product?.id ?? null;
  const [lastId, setLastId] = useState<string | null>(null);
  if (openedId !== lastId) {
    setLastId(openedId);
    setDraft(product);
    setIsNew(!product || !product.name);
  }

  if (!product || !draft) return null;

  const set = (patch: Partial<AdminProduct>) => setDraft({ ...draft, ...patch });
  const landing = landingCost(draft);
  const margin = draft.pricePerPiece - landing;

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[88vh] w-[94vw] max-w-3xl overflow-y-auto rounded-sm">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">
            {isNew ? "New design" : draft.name || "Design"}
          </DialogTitle>
          <DialogDescription className="text-[12px]">
            Costing drives the margin column; the storefront only ever sees the selling price.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Design name">
            <Input
              value={draft.name}
              onChange={(e) => {
                const name = e.target.value;
                set({
                  name,
                  slug: name
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, "-")
                    .replace(/^-|-$/g, ""),
                });
              }}
              className="h-9 rounded-sm"
            />
          </Field>
          <Field label="Product code">
            <Input
              value={draft.code}
              onChange={(e) => set({ code: e.target.value })}
              placeholder="DLH-113"
              className="h-9 rounded-sm"
            />
          </Field>
          <Field label="Colour (from palette)">
            <Select
              value={draft.color}
              onValueChange={(name) => {
                const found = colorOptions.find((c) => c.name === name);
                set({ color: name, colorHex: found?.hex ?? draft.colorHex });
              }}
            >
              <SelectTrigger className="h-9 rounded-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {colorOptions.map((c) => (
                  <SelectItem key={c.name} value={c.name}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Weaver">
            <Select
              value={draft.weaverId || "none"}
              onValueChange={(id) => {
                const found = weaverOptions.find((w) => w.id === id);
                set({ weaverId: id === "none" ? "" : id, weaver: found?.name ?? "" });
              }}
            >
              <SelectTrigger className="h-9 rounded-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Unassigned</SelectItem>
                {weaverOptions.map((w) => (
                  <SelectItem key={w.id} value={w.id}>
                    {w.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Selling price / piece">
            <Input
              type="number"
              value={draft.pricePerPiece}
              onChange={(e) => set({ pricePerPiece: Number(e.target.value) || 0 })}
              className="tabular h-9 rounded-sm"
            />
          </Field>
          <Field label="MRP / piece">
            <Input
              type="number"
              value={draft.mrpPerPiece}
              onChange={(e) => set({ mrpPerPiece: Number(e.target.value) || 0 })}
              className="tabular h-9 rounded-sm"
            />
          </Field>
          <Field label="Bare cost (weaver)">
            <Input
              type="number"
              value={draft.bareCost}
              onChange={(e) => set({ bareCost: Number(e.target.value) || 0 })}
              className="tabular h-9 rounded-sm"
            />
          </Field>
          <Field label="Freight / dyeing per piece">
            <Input
              type="number"
              value={draft.freightPerPiece}
              onChange={(e) => set({ freightPerPiece: Number(e.target.value) || 0 })}
              className="tabular h-9 rounded-sm"
            />
          </Field>
          <Field label="Other per piece (zari test, packing)">
            <Input
              type="number"
              value={draft.otherCostPerPiece}
              onChange={(e) => set({ otherCostPerPiece: Number(e.target.value) || 0 })}
              className="tabular h-9 rounded-sm"
            />
          </Field>
          <Field label="GST on this design">
            <Input
              type="number"
              value={draft.gstPct}
              onChange={(e) => set({ gstPct: Number(e.target.value) || 0 })}
              className="tabular h-9 rounded-sm"
            />
          </Field>
          <Field label="Bundle size">
            <Input
              type="number"
              value={draft.bundleSize}
              onChange={(e) => set({ bundleSize: Math.max(2, Number(e.target.value) || 2) })}
              className="tabular h-9 rounded-sm"
            />
          </Field>
          <Field label="Bundle discount %">
            <Input
              type="number"
              value={draft.bundleDiscountPct}
              onChange={(e) => set({ bundleDiscountPct: Number(e.target.value) || 0 })}
              className="tabular h-9 rounded-sm"
            />
          </Field>
          <Field label="Stock (pieces)">
            <Input
              type="number"
              value={draft.stockPieces}
              onChange={(e) => set({ stockPieces: Number(e.target.value) || 0 })}
              className="tabular h-9 rounded-sm"
            />
          </Field>
          <Field label="Border">
            <Input
              value={draft.border}
              onChange={(e) => set({ border: e.target.value })}
              className="h-9 rounded-sm"
            />
          </Field>
          <Field label="Zari">
            <Input
              value={draft.zari}
              onChange={(e) => set({ zari: e.target.value })}
              className="h-9 rounded-sm"
            />
          </Field>
          <Field label="Fabric">
            <Input
              value={draft.fabric}
              onChange={(e) => set({ fabric: e.target.value })}
              className="h-9 rounded-sm"
            />
          </Field>
          <Field label="Weight (g)">
            <Input
              type="number"
              value={draft.weightGrams}
              onChange={(e) => set({ weightGrams: Number(e.target.value) || 0 })}
              className="tabular h-9 rounded-sm"
            />
          </Field>
        </div>

        {customFields.length > 0 && (
          <div className="rounded-sm border border-border p-3">
            <p className="eyebrow text-muted-foreground">Custom fields</p>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {customFields.map((field) => (
                <Field key={field.id} label={field.label}>
                  <Input
                    value={draft.customValues[field.id] ?? ""}
                    onChange={(e) =>
                      set({ customValues: { ...draft.customValues, [field.id]: e.target.value } })
                    }
                    className="h-9 rounded-sm"
                  />
                </Field>
              ))}
            </div>
          </div>
        )}

        <div className="rounded-sm bg-secondary/50 p-3 text-[11.5px] text-muted-foreground">
          Landing cost <span className="tabular font-semibold text-foreground">{inr(landing)}</span>{" "}
          · margin{" "}
          <span className="tabular font-semibold text-foreground">
            {inr(margin)} (
            {draft.pricePerPiece > 0 ? ((margin / draft.pricePerPiece) * 100).toFixed(1) : "0.0"}%)
          </span>{" "}
          · bundle of {draft.bundleSize} sells at{" "}
          <span className="tabular font-semibold text-foreground">{inr(bundleValue(draft))}</span>
        </div>

        <div className="rounded-sm border border-border">
          <ToggleRow
            label="Published to the storefront"
            hint="Hidden designs stay in the dashboard but disappear from the shop."
            checked={draft.active}
            onChange={(v) => set({ active: v })}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          {!isNew ? (
            <Button
              variant="ghost"
              className="rounded-sm text-destructive"
              onClick={() => onDelete(draft.id)}
            >
              Delete design
            </Button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <Button variant="outline" className="rounded-sm" onClick={onClose}>
              Cancel
            </Button>
            <Button className="rounded-sm" onClick={() => onSave(draft, isNew)}>
              {isNew ? "Add design" : "Save changes"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <Label className="text-[11px] uppercase tracking-wide text-muted-foreground">{label}</Label>
      <div className="mt-1.5">{children}</div>
    </div>
  );
}
