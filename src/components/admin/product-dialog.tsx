import { Upload, X } from "lucide-react";
import { useState } from "react";

import { ToggleRow } from "@/components/admin/controls";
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
import { bundleValue, landingCost } from "@/lib/backend/pricing";
import type { AdminProduct, CategoryDef } from "@/lib/backend/schema";
import { barcodeBars, peekSku } from "@/lib/backend/sku";
import { IMAGES } from "@/lib/catalog";
import { inr } from "@/lib/format";

/** Design form — category + SKU, costing, photos, sell mode and visibility. */

export function ProductDialog({
  product,
  onClose,
  onSave,
  onDelete,
  colorOptions,
  weaverOptions,
  customFields,
  categories,
  canViewCosts,
  canPublish,
}: {
  product: AdminProduct | null;
  onClose: () => void;
  onSave: (product: AdminProduct, isNew: boolean) => void;
  onDelete: (id: string) => void;
  colorOptions: Array<{ name: string; hex: string }>;
  weaverOptions: Array<{ id: string; name: string }>;
  customFields: Array<{ id: string; label: string; type: string }>;
  categories: CategoryDef[];
  canViewCosts: boolean;
  canPublish: boolean;
}) {
  const [draft, setDraft] = useState<AdminProduct | null>(product);
  const [isNew, setIsNew] = useState(false);
  const [imageUrl, setImageUrl] = useState("");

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
          <Field label="Category (drives the SKU series)">
            <Select
              value={draft.categoryId || "none"}
              onValueChange={(id) => {
                const found = categories.find((c) => c.id === id);
                if (!found) return;
                set({
                  categoryId: found.id,
                  sku: isNew ? peekSku(found) : draft.sku,
                  gstPct: found.defaultGstPct,
                  bundleSize: found.defaultBundleSize,
                });
              }}
            >
              <SelectTrigger className="h-9 rounded-sm">
                <SelectValue placeholder="Pick a category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Unfiled</SelectItem>
                {categories.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name} · {c.prefix}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="SKU / barcode">
            <Input
              value={draft.sku}
              onChange={(e) => set({ sku: e.target.value })}
              placeholder="DMM-SILK-0000013"
              className="tabular h-9 rounded-sm"
            />
          </Field>
          <div className="rounded-sm border border-border bg-card p-3 sm:col-span-2">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="eyebrow text-muted-foreground">Shelf label</p>
                <p className="tabular mt-1 text-[13px] font-semibold">
                  {draft.sku || "No SKU yet"}
                </p>
                <p className="mt-0.5 text-[10.5px] text-muted-foreground">
                  {categories.find((c) => c.id === draft.categoryId)?.name ?? "Unfiled"} ·{" "}
                  {draft.name || "Untitled design"}
                </p>
              </div>
              <div className="flex h-11 items-end gap-[2px]" aria-hidden>
                {barcodeBars(draft.sku).map((width, index) => (
                  <span
                    key={index}
                    style={{ width: `${width}px` }}
                    className={index % 2 === 0 ? "h-full bg-foreground" : "h-full bg-transparent"}
                  />
                ))}
              </div>
            </div>
          </div>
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
          <Field label="How this design is sold">
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { value: "pieces", label: "Piece" },
                  { value: "bundle", label: "Bundle" },
                  { value: "both", label: "Both" },
                ] as const
              ).map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => set({ sellMode: option.value })}
                  className={[
                    "rounded-sm border px-2 py-2 text-[11.5px] font-medium transition-colors",
                    draft.sellMode === option.value
                      ? "border-primary bg-secondary/70"
                      : "border-border hover:border-primary/40",
                  ].join(" ")}
                >
                  {option.label}
                </button>
              ))}
            </div>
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

        <div className="rounded-sm border border-border p-3">
          <p className="eyebrow text-muted-foreground">Photos ({draft.images.length})</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {draft.images.map((src, index) => (
              <div key={`${src}-${index}`} className="relative">
                <img
                  src={src}
                  alt=""
                  loading="lazy"
                  className="h-20 w-16 rounded-sm border border-border object-cover"
                />
                <button
                  type="button"
                  aria-label="Remove photo"
                  onClick={() => set({ images: draft.images.filter((_, i) => i !== index) })}
                  className="absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full border border-border bg-card text-destructive"
                >
                  <X className="size-3" />
                </button>
              </div>
            ))}
            {draft.images.length === 0 && (
              <p className="text-[11.5px] text-muted-foreground">No photo yet.</p>
            )}
          </div>

          <div className="mt-2 flex flex-wrap gap-2">
            <Input
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="Paste an image URL"
              className="h-9 min-w-40 flex-1 rounded-sm text-[12px]"
            />
            <Button
              variant="outline"
              className="h-9 rounded-sm"
              onClick={() => {
                const url = imageUrl.trim();
                if (!url) return;
                set({ images: [...draft.images, url] });
                setImageUrl("");
              }}
            >
              Add URL
            </Button>
            <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-sm border border-border px-3 text-[12px] font-medium hover:bg-secondary">
              <Upload className="size-3.5" /> Upload
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => {
                    if (typeof reader.result === "string") {
                      set({ images: [...draft.images, reader.result] });
                    }
                  };
                  reader.readAsDataURL(file);
                  e.target.value = "";
                }}
              />
            </label>
          </div>

          <div className="mt-2 flex flex-wrap gap-1.5">
            {Object.values(IMAGES).map((src) => (
              <button
                key={src}
                type="button"
                aria-label="Use this studio photo"
                onClick={() => set({ images: [...draft.images, src] })}
                className="h-12 w-9 overflow-hidden rounded-sm border border-border hover:border-primary"
              >
                <img src={src} alt="" loading="lazy" className="size-full object-cover" />
              </button>
            ))}
          </div>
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
