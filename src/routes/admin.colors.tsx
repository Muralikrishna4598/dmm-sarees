import { createFileRoute } from "@tanstack/react-router";
import { Palette, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { AdminPageHeader, SectionCard, ToggleRow } from "@/components/admin/controls";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAdmin } from "@/lib/backend";

export const Route = createFileRoute("/admin/colors")({
  head: () => ({
    meta: [
      { title: "Colour Palette — Storefront Filters" },
      {
        name: "description",
        content:
          "Add, rename, recolour and retire saree colours. Only active colours appear as storefront filters and in the design editor.",
      },
      { property: "og:title", content: "Colour Palette — Storefront Filters" },
      { property: "og:description", content: "The single source of colour for the whole shop." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ColorsPage,
});

function ColorsPage() {
  const { colors, products, addColor, updateColor, removeColor } = useAdmin();
  const [name, setName] = useState("");
  const [hex, setHex] = useState("#6d1a24");

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="Presentation"
        title="Colour palette"
        description="A design can only use a colour from this list. Retiring a colour hides its filter chip but keeps existing designs intact."
      />

      <SectionCard
        title="Add a colour"
        description="Name it the way buyers speak — 'Oxblood Maroon', not 'Maroon 2'."
        icon={Palette}
      >
        <div className="grid gap-3 p-4 sm:grid-cols-[1fr_140px_auto]">
          <div>
            <Label className="text-[11px] uppercase tracking-wide text-muted-foreground">
              Name
            </Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Mustard Gold"
              className="mt-1.5 h-9 rounded-sm"
            />
          </div>
          <div>
            <Label className="text-[11px] uppercase tracking-wide text-muted-foreground">
              Swatch
            </Label>
            <div className="mt-1.5 flex items-center gap-2">
              <input
                type="color"
                value={hex}
                onChange={(e) => setHex(e.target.value)}
                aria-label="Colour swatch"
                className="size-9 rounded-sm border border-border bg-card"
              />
              <Input
                value={hex}
                onChange={(e) => setHex(e.target.value)}
                className="tabular h-9 rounded-sm"
              />
            </div>
          </div>
          <div className="flex items-end">
            <Button
              className="w-full rounded-sm"
              onClick={() => {
                const next = name.trim();
                if (!next) return;
                addColor({ name: next, hex, active: true });
                setName("");
                toast.success("Colour added", { description: next });
              }}
            >
              <Plus className="size-4" /> Add
            </Button>
          </div>
        </div>
      </SectionCard>

      <SectionCard
        title={`Palette (${colors.length})`}
        description="Active colours appear in the shop filter and the design editor."
        icon={Palette}
      >
        {colors.map((color) => {
          const used = products.filter((p) => p.color === color.name).length;
          return (
            <div key={color.id} className="flex flex-wrap items-center gap-3 p-4">
              <span
                className="size-8 shrink-0 rounded-sm border border-border"
                style={{ backgroundColor: color.hex }}
              />
              <div className="min-w-0 flex-1">
                <Input
                  value={color.name}
                  onChange={(e) => updateColor(color.id, { name: e.target.value })}
                  className="h-8 max-w-[220px] rounded-sm text-[12.5px]"
                  aria-label={`${color.name} name`}
                />
                <p className="mt-1 text-[10.5px] text-muted-foreground">
                  {used} design{used === 1 ? "" : "s"} · {color.hex}
                </p>
              </div>
              <input
                type="color"
                value={color.hex}
                onChange={(e) => updateColor(color.id, { hex: e.target.value })}
                aria-label={`${color.name} swatch`}
                className="size-8 rounded-sm border border-border bg-card"
              />
              <Badge
                variant={color.active ? "default" : "secondary"}
                className="rounded-sm text-[10px] uppercase"
              >
                {color.active ? "active" : "retired"}
              </Badge>
              <div className="w-full sm:w-auto">
                <ToggleRow
                  label=""
                  checked={color.active}
                  onChange={(v) => updateColor(color.id, { active: v })}
                />
              </div>
              <button
                type="button"
                aria-label={`Delete ${color.name}`}
                onClick={() => {
                  removeColor(color.id);
                  toast.success("Colour removed");
                }}
                className="text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="size-3.5" />
              </button>
            </div>
          );
        })}
      </SectionCard>
    </div>
  );
}
