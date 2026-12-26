import { createFileRoute } from "@tanstack/react-router";
import { Boxes, Check, Loader2, Package, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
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
import { Textarea } from "@/components/ui/textarea";
import { newRecordId, useAdmin } from "@/lib/backend";
import type { AdminProduct, BundlePack } from "@/lib/backend/schema";
import { inr } from "@/lib/format";

export const Route = createFileRoute("/admin/bundles")({
  head: () => ({
    meta: [
      { title: "Bundle Packs — Group Sarees Into One Unit" },
      {
        name: "description",
        content:
          "Group selected designs into a bundle pack with a fixed piece limit per design. Packs appear on the storefront as ready bundles.",
      },
      { property: "og:title", content: "Bundle Packs — Group Sarees Into One Unit" },
      { property: "og:description", content: "Curated packs of designs sold as one unit." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: BundlesPage,
});

function packPrice(pack: BundlePack, products: AdminProduct[]): number {
  return pack.sareeIds.reduce((sum, id) => {
    const product = products.find((p) => p.id === id);
    if (!product) return sum;
    const gross = product.pricePerPiece * pack.piecesPerDesign;
    return sum + Math.round(gross * (1 - product.bundleDiscountPct / 100));
  }, 0);
}

function packPieces(pack: BundlePack): number {
  return pack.sareeIds.length * pack.piecesPerDesign;
}

function emptyPack(): BundlePack {
  return {
    id: newRecordId("bp"),
    name: "",
    code: "",
    sareeIds: [],
    piecesPerDesign: 2,
    active: true,
    notes: "",
  };
}

function BundlesPage() {
  const { bundlePacks, products, addBundlePack, updateBundlePack, removeBundlePack } = useAdmin();
  const [draft, setDraft] = useState<BundlePack | null>(null);
  const [isNew, setIsNew] = useState(false);

  const live = bundlePacks.filter((p) => p.active);

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="Inventory"
        title="Bundle packs"
        description="A pack groups selected designs and sells them as one unit: the buyer takes the piece limit of every design in the pack. Packs show on the shop page as ready bundles."
        actions={
          <Button
            className="rounded-sm"
            onClick={() => {
              setDraft(emptyPack());
              setIsNew(true);
            }}
          >
            <Plus className="size-4" /> New pack
          </Button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard
          icon={Package}
          label="Packs"
          value={String(bundlePacks.length)}
          note={`${live.length} live`}
        />
        <StatCard
          icon={Boxes}
          label="Designs in packs"
          value={String(new Set(bundlePacks.flatMap((p) => p.sareeIds)).size)}
          note="unique designs"
        />
        <StatCard
          icon={Package}
          label="Pieces per pack"
          value={String(live.reduce((sum, p) => sum + packPieces(p), 0))}
          note="across live packs"
          tone="good"
        />
      </div>

      <SectionCard
        title="All packs"
        description="Click a pack to edit its designs, piece limit or visibility."
        icon={Package}
      >
        {bundlePacks.length === 0 ? (
          <div className="p-6 text-[12.5px] text-muted-foreground">
            No packs yet. Create one and pick the designs it contains.
          </div>
        ) : (
          <div className="divide-y divide-border">
            {bundlePacks.map((pack) => {
              const members = pack.sareeIds
                .map((id) => products.find((p) => p.id === id))
                .filter((p): p is AdminProduct => Boolean(p));
              return (
                <div key={pack.id} className="flex flex-wrap items-start gap-4 p-4">
                  <div className="flex gap-1.5">
                    {members.slice(0, 3).map((member) => (
                      <img
                        key={member.id}
                        src={member.images[0]}
                        alt={member.name}
                        loading="lazy"
                        className="h-16 w-12 rounded-sm border border-border object-cover"
                      />
                    ))}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setDraft(pack);
                          setIsNew(false);
                        }}
                        className="text-left font-medium text-primary hover:underline"
                      >
                        {pack.name || "Untitled pack"}
                      </button>
                      <Badge
                        variant={pack.active ? "default" : "secondary"}
                        className="rounded-sm text-[10px] uppercase"
                      >
                        {pack.active ? "live" : "hidden"}
                      </Badge>
                      <span className="font-mono text-[10.5px] text-muted-foreground">
                        {pack.code || "no code"}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11.5px] text-muted-foreground">
                      {members.length} designs · {pack.piecesPerDesign} pcs each ·{" "}
                      {packPieces(pack)} pieces total
                    </p>
                    <p className="mt-0.5 text-[11.5px] text-muted-foreground">{pack.notes}</p>
                  </div>
                  <div className="text-right">
                    <p className="tabular font-display text-lg">{inr(packPrice(pack, products))}</p>
                    <p className="text-[10.5px] text-muted-foreground">pack price</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </SectionCard>

      <Dialog open={draft !== null} onOpenChange={(open) => !open && setDraft(null)}>
        <DialogContent className="max-h-[88vh] w-[94vw] max-w-3xl overflow-y-auto rounded-sm">
          {draft && (
            <>
              <DialogHeader>
                <DialogTitle className="font-display text-xl">
                  {isNew ? "New bundle pack" : draft.name || "Bundle pack"}
                </DialogTitle>
                <DialogDescription className="text-[12px]">
                  Pick the designs and the piece limit. The pack price uses each design's own bundle
                  discount.
                </DialogDescription>
              </DialogHeader>

              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Pack name">
                  <Input
                    value={draft.name}
                    onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                    placeholder="Temple Border Wedding Pack"
                    className="h-9 rounded-sm"
                  />
                </Field>
                <Field label="Pack code">
                  <Input
                    value={draft.code}
                    onChange={(e) => setDraft({ ...draft, code: e.target.value.toUpperCase() })}
                    placeholder="PACK-TB6"
                    className="h-9 rounded-sm font-mono text-[12px]"
                  />
                </Field>
                <Field label="Pieces per design">
                  <Input
                    type="number"
                    value={draft.piecesPerDesign}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        piecesPerDesign: Math.max(1, Number(e.target.value) || 1),
                      })
                    }
                    className="tabular h-9 rounded-sm"
                  />
                </Field>
                <Field label="Pack price (computed)">
                  <div className="tabular flex h-9 items-center rounded-sm border border-border bg-secondary/40 px-3 text-[13px]">
                    {inr(packPrice(draft, products))} · {packPieces(draft)} pieces
                  </div>
                </Field>
              </div>

              <div className="rounded-sm border border-border p-3">
                <p className="eyebrow text-muted-foreground">
                  Designs in this pack ({draft.sareeIds.length})
                </p>
                <div className="mt-2 grid max-h-64 gap-1.5 overflow-y-auto sm:grid-cols-2">
                  {products.map((product) => {
                    const selected = draft.sareeIds.includes(product.id);
                    return (
                      <button
                        key={product.id}
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            sareeIds: selected
                              ? draft.sareeIds.filter((id) => id !== product.id)
                              : [...draft.sareeIds, product.id],
                          })
                        }
                        className={[
                          "flex items-center gap-2 rounded-sm border p-1.5 text-left transition-colors",
                          selected
                            ? "border-primary bg-secondary/70"
                            : "border-border hover:border-primary/40",
                        ].join(" ")}
                      >
                        <img
                          src={product.images[0]}
                          alt=""
                          loading="lazy"
                          className="h-10 w-8 rounded-sm object-cover"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[12px] font-medium">
                            {product.name || "Untitled"}
                          </span>
                          <span className="block text-[10px] text-muted-foreground">
                            {product.code || "no code"} · {inr(product.pricePerPiece)}
                          </span>
                        </span>
                        {selected && <Check className="size-3.5 shrink-0 text-primary" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <Field label="Notes for the desk">
                <Textarea
                  value={draft.notes}
                  onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
                  rows={2}
                  className="rounded-sm"
                />
              </Field>

              <div className="rounded-sm border border-border">
                <ToggleRow
                  label="Show on the storefront"
                  hint="Hidden packs stay here but disappear from the shop."
                  checked={draft.active}
                  onChange={(v) => setDraft({ ...draft, active: v })}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                {!isNew ? (
                  <Button
                    variant="ghost"
                    className="rounded-sm text-destructive"
                    onClick={() => {
                      removeBundlePack(draft.id);
                      setDraft(null);
                      toast.success("Pack removed");
                    }}
                  >
                    <Trash2 className="size-4" /> Delete pack
                  </Button>
                ) : (
                  <span />
                )}
                <div className="flex gap-2">
                  <Button variant="outline" className="rounded-sm" onClick={() => setDraft(null)}>
                    Cancel
                  </Button>
                  <Button
                    className="rounded-sm"
                    onClick={() => {
                      if (draft.name.trim().length < 2) {
                        toast.error("Give the pack a name");
                        return;
                      }
                      if (draft.sareeIds.length === 0) {
                        toast.error("Pick at least one design");
                        return;
                      }
                      if (isNew) {
                        addBundlePack(draft);
                        toast.success("Pack created", { description: draft.name });
                      } else {
                        updateBundlePack(draft.id, draft);
                        toast.success("Pack updated", { description: draft.name });
                      }
                      setDraft(null);
                    }}
                  >
                    {isNew ? <Plus className="size-4" /> : <Loader2 className="size-4" />}
                    {isNew ? "Create pack" : "Save pack"}
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <Label className="text-[11px] tracking-wide text-muted-foreground uppercase">{label}</Label>
      <div className="mt-1.5">{children}</div>
    </div>
  );
}
