import { Instagram, ListPlus, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

import { NumberRow, SectionCard, ToggleRow } from "@/components/admin/controls";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAdmin } from "@/lib/backend";
import type { CustomFieldScope, CustomFieldType, SocialPlatform } from "@/lib/backend/schema";

/** Store settings — social presence and custom fields. */

const PLATFORMS: SocialPlatform[] = ["instagram", "facebook", "youtube", "whatsapp", "x"];

export function SocialTab() {
  const { settings, updateSocial, updateFeed, updateSettings } = useAdmin();
  return (
    <div className="space-y-5">
      <SectionCard
        title="Social profiles"
        description="Enabled profiles appear as icons in the header and footer."
        icon={Instagram}
      >
        {settings.socials.map((link) => (
          <div key={link.id} className="p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="rounded-sm bg-secondary px-2 py-0.5 text-[10.5px] font-semibold uppercase tracking-wide text-muted-foreground">
                  {link.platform}
                </span>
                <span className="text-[12.5px] font-medium">{link.label}</span>
              </div>
              <ToggleRowInline
                checked={link.enabled}
                onChange={(v) => updateSocial(link.id, { enabled: v })}
              />
            </div>
            <Input
              value={link.url}
              onChange={(e) => updateSocial(link.id, { url: e.target.value })}
              placeholder="https://"
              className="mt-2 h-8 rounded-sm text-[12px]"
              aria-label={`${link.label} URL`}
            />
          </div>
        ))}
      </SectionCard>

      <SectionCard
        title="Feed strip on the storefront"
        description="Show reels and posts as a strip on the home page. Count is how many to display."
        icon={Instagram}
      >
        <ToggleRow
          label="Show social strip"
          hint="Off hides the whole section."
          checked={settings.socialFeedEnabled}
          onChange={(v) => updateSettings({ socialFeedEnabled: v })}
        />
        {settings.socialFeed.map((item) => (
          <div key={item.id} className="flex flex-wrap items-center gap-3 p-4">
            <span className="rounded-sm bg-secondary px-2 py-0.5 text-[10.5px] font-semibold uppercase text-muted-foreground">
              {item.platform}
            </span>
            <span className="text-[12.5px] font-medium capitalize">{item.type}s</span>
            <div className="ml-auto flex items-center gap-2">
              <Input
                type="number"
                min={1}
                max={24}
                value={item.count}
                onChange={(e) => updateFeed(item.id, { count: Number(e.target.value) || 1 })}
                className="tabular h-8 w-16 rounded-sm text-right text-[12px]"
                aria-label={`${item.platform} ${item.type} count`}
              />
              <ToggleRowInline
                checked={item.enabled}
                onChange={(v) => updateFeed(item.id, { enabled: v })}
              />
            </div>
          </div>
        ))}
      </SectionCard>
    </div>
  );
}

export function CustomFieldsTab() {
  const { settings, addCustomField, updateCustomField, removeCustomField } = useAdmin();
  const [label, setLabel] = useState("");
  const [type, setType] = useState<CustomFieldType>("text");
  const [scope, setScope] = useState<CustomFieldScope>("product");

  return (
    <div className="space-y-5">
      <SectionCard
        title="Add a field"
        description="Extra fields appear in the matching module — inventory, order desk or party records."
        icon={ListPlus}
      >
        <div className="grid gap-3 p-4 sm:grid-cols-2">
          <div>
            <label className="text-[11px] uppercase tracking-wide text-muted-foreground">
              Label
            </label>
            <Input
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Zari lot number"
              className="mt-1.5 h-9 rounded-sm"
            />
          </div>
          <div>
            <label className="text-[11px] uppercase tracking-wide text-muted-foreground">
              Type
            </label>
            <Select value={type} onValueChange={(v) => setType(v as CustomFieldType)}>
              <SelectTrigger className="mt-1.5 rounded-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(["text", "number", "select", "boolean"] as const).map((t) => (
                  <SelectItem key={t} value={t}>
                    {t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-[11px] uppercase tracking-wide text-muted-foreground">
              Module
            </label>
            <Select value={scope} onValueChange={(v) => setScope(v as CustomFieldScope)}>
              <SelectTrigger className="mt-1.5 rounded-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(["product", "order", "party"] as const).map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-end">
            <Button
              className="w-full rounded-sm"
              onClick={() => {
                const next = label.trim();
                if (!next) return;
                addCustomField({
                  label: next,
                  type,
                  scope,
                  options: [],
                  required: false,
                  showOnStorefront: false,
                });
                setLabel("");
              }}
            >
              <Plus className="size-4" /> Add field
            </Button>
          </div>
        </div>
      </SectionCard>

      <SectionCard
        title={`Fields in use (${settings.customFields.length})`}
        description="Required fields block saving. Storefront fields are shown to buyers."
        icon={ListPlus}
      >
        {settings.customFields.length === 0 ? (
          <p className="p-4 text-[12.5px] text-muted-foreground">No custom fields yet.</p>
        ) : (
          settings.customFields.map((field) => (
            <div key={field.id} className="flex flex-wrap items-center gap-3 p-4">
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-medium">{field.label}</p>
                <p className="text-[11px] text-muted-foreground">
                  {field.type} · {field.scope}
                </p>
              </div>
              <label className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <input
                  type="checkbox"
                  checked={field.required}
                  onChange={(e) => updateCustomField(field.id, { required: e.target.checked })}
                  className="size-3.5 accent-primary"
                />
                required
              </label>
              <label className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <input
                  type="checkbox"
                  checked={field.showOnStorefront}
                  onChange={(e) =>
                    updateCustomField(field.id, { showOnStorefront: e.target.checked })
                  }
                  className="size-3.5 accent-primary"
                />
                on storefront
              </label>
              <button
                type="button"
                aria-label={`Delete ${field.label}`}
                onClick={() => removeCustomField(field.id)}
                className="text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="size-3.5" />
              </button>
            </div>
          ))
        )}
      </SectionCard>
    </div>
  );
}

function ToggleRowInline({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={[
        "relative h-5 w-9 shrink-0 rounded-full transition-colors",
        checked ? "bg-primary" : "bg-border",
      ].join(" ")}
    >
      <span
        className={[
          "absolute top-0.5 size-4 rounded-full bg-card transition-all",
          checked ? "left-4.5" : "left-0.5",
        ].join(" ")}
      />
    </button>
  );
}

export { NumberRow };
