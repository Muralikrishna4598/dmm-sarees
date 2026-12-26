import { Building2, Pencil, Percent, ShoppingBag, X } from "lucide-react";
import { useState } from "react";

import { NumberRow, SectionCard, TextRow, ToggleRow } from "@/components/admin/controls";
import { Button } from "@/components/ui/button";
import { useAdmin } from "@/lib/backend";
import { gstAmount } from "@/lib/backend/pricing";
import { inr } from "@/lib/format";

/** Store settings — identity, buying rules, tax. */

export function IdentityTab() {
  const { settings, updateSettings } = useAdmin();
  const [editing, setEditing] = useState(false);

  if (!editing) {
    return (
      <SectionCard
        title="House identity"
        description="Printed on invoices, the tracking page and every buyer email."
        icon={Building2}
        action={
          <Button
            variant="outline"
            size="sm"
            className="rounded-sm"
            onClick={() => setEditing(true)}
          >
            <Pencil className="size-3.5" /> Edit
          </Button>
        }
      >
        <dl className="grid gap-x-6 gap-y-3 p-4 sm:grid-cols-2">
          {[
            ["Store name", settings.storeName],
            ["Tagline", settings.tagline],
            ["GSTIN", settings.gstin || "Not registered"],
            ["Phone", settings.phone],
            ["Email", settings.email],
            ["Registered address", settings.address],
          ].map(([label, value]) => (
            <div key={label} className={label === "Registered address" ? "sm:col-span-2" : ""}>
              <dt className="text-[10.5px] tracking-wide text-muted-foreground uppercase">
                {label}
              </dt>
              <dd className="mt-0.5 text-[13px] font-medium text-foreground">{value || "—"}</dd>
            </div>
          ))}
        </dl>
      </SectionCard>
    );
  }

  return (
    <SectionCard
      title="House identity"
      description="Printed on invoices, the tracking page and every buyer email."
      icon={Building2}
      action={
        <Button
          variant="outline"
          size="sm"
          className="rounded-sm"
          onClick={() => setEditing(false)}
        >
          <X className="size-3.5" /> Done
        </Button>
      }
    >
      <TextRow
        label="Store name"
        value={settings.storeName}
        onChange={(v) => updateSettings({ storeName: v })}
      />
      <TextRow
        label="Tagline"
        value={settings.tagline}
        onChange={(v) => updateSettings({ tagline: v })}
      />
      <TextRow
        label="GSTIN"
        hint="Shown on the invoice footer. Leave blank to hide the tax block."
        value={settings.gstin}
        onChange={(v) => updateSettings({ gstin: v })}
      />
      <TextRow label="Phone" value={settings.phone} onChange={(v) => updateSettings({ phone: v })} />
      <TextRow
        label="Email"
        type="email"
        value={settings.email}
        onChange={(v) => updateSettings({ email: v })}
      />
      <TextRow
        label="Registered address"
        multiline
        value={settings.address}
        onChange={(v) => updateSettings({ address: v })}
      />
    </SectionCard>
  );
}

export function BuyingRulesTab() {
  const { settings, updateSettings, products, updateProduct } = useAdmin();
  const bothOff = !settings.allowPieces && !settings.allowBundles;
  return (
    <div className="space-y-5">
      <SectionCard
        title="How buyers may order"
        description="Turn a mode off and it disappears from the shop, the product page and the cart."
        icon={ShoppingBag}
      >
        <ToggleRow
          label="Sell by piece"
          hint="Single sarees, no per-design minimum."
          checked={settings.allowPieces}
          onChange={(v) => updateSettings({ allowPieces: v })}
        />
        <ToggleRow
          label="Sell by bundle"
          hint="Sealed bundles from one warp, priced with the bundle discount."
          checked={settings.allowBundles}
          onChange={(v) => updateSettings({ allowBundles: v })}
        />
        {bothOff && (
          <p className="border-t border-border bg-destructive/5 p-4 text-[11.5px] text-destructive">
            Both modes are off — the storefront shows a closed counter instead of a catalogue.
          </p>
        )}
        <NumberRow
          label="Minimum pieces per order"
          hint="Cart below this is blocked at checkout with a warning."
          value={settings.minOrderPieces}
          min={1}
          max={500}
          suffix="pcs"
          onChange={(v) => updateSettings({ minOrderPieces: v })}
        />
        <NumberRow
          label="Default bundle size"
          hint="Used for new designs; each design can override it."
          value={settings.defaultBundleSize}
          min={2}
          max={24}
          suffix="pcs"
          onChange={(v) => updateSettings({ defaultBundleSize: v })}
        />
      </SectionCard>

      <SectionCard
        title="What the storefront shows"
        description="Hide commercial detail from buyers without deleting it."
        icon={ShoppingBag}
      >
        <ToggleRow
          label="Show live stock"
          hint="Pieces in stock, or bundles available, on cards and product pages — in either mode."
          checked={settings.showStock}
          onChange={(v) => updateSettings({ showStock: v })}
        />
        <ToggleRow
          label="Show the weaver"
          hint="Weaver name and village on product pages."
          checked={settings.showWeaver}
          onChange={(v) => updateSettings({ showWeaver: v })}
        />
      </SectionCard>

      <SectionCard
        title="Home page collections"
        description="Most selling and New arrivals are groups, not guesses — tag a design here and it appears in that row on the storefront."
        icon={ShoppingBag}
      >
        <div className="divide-y divide-border">
          {products.length === 0 && (
            <p className="p-4 text-[12px] text-muted-foreground">
              Add a design first — collections are built from live designs.
            </p>
          )}
          {products.map((product) => (
            <div key={product.id} className="flex flex-wrap items-center justify-between gap-2 p-3">
              <div className="min-w-0">
                <p className="truncate text-[12.5px] font-medium">{product.name}</p>
                <p className="text-[11px] text-muted-foreground">
                  {product.code} · {product.soldThisMonth} sold
                </p>
              </div>
              <div className="flex gap-1.5">
                {(["best-seller", "new-arrival"] as const).map((tag) => {
                  const on = product.tags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() =>
                        updateProduct(product.id, {
                          tags: on
                            ? product.tags.filter((t) => t !== tag)
                            : [...product.tags, tag],
                        })
                      }
                      className={[
                        "rounded-sm border px-2 py-1 text-[11px] font-medium transition-colors",
                        on
                          ? "border-primary bg-secondary text-primary"
                          : "border-border text-muted-foreground hover:border-primary/40",
                      ].join(" ")}
                    >
                      {tag === "best-seller" ? "Most selling" : "New arrival"}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}

export function PricingTab() {
  const { settings, updateSettings } = useAdmin();
  const sample = 10000;
  const tax = gstAmount(sample, settings.gstRatePct, settings.pricesIncludeGst);
  return (
    <div className="space-y-5">
      <SectionCard
        title="GST"
        description="One switch for the whole storefront. Off means no tax line anywhere — cart, checkout, invoice and tracking."
        icon={Percent}
      >
        <ToggleRow
          label="Charge GST"
          hint="Disable for a tax-free trade counter."
          checked={settings.gstEnabled}
          onChange={(v) => updateSettings({ gstEnabled: v })}
        />
        <NumberRow
          label="GST rate"
          hint="5% is the silk saree slab under ₹1,000; 12% above."
          value={settings.gstRatePct}
          min={0}
          max={28}
          step={0.5}
          suffix="%"
          onChange={(v) => updateSettings({ gstRatePct: v })}
        />
        <ToggleRow
          label="Prices already include GST"
          hint="On: tax is carved out of the price. Off: tax is added at checkout."
          checked={settings.pricesIncludeGst}
          onChange={(v) => updateSettings({ pricesIncludeGst: v })}
        />
        <div className="bg-secondary/40 p-4 text-[11.5px] text-muted-foreground">
          Worked example on {inr(sample)} of sarees:{" "}
          {settings.gstEnabled ? (
            <>
              GST {settings.gstRatePct}% = <span className="tabular font-semibold">{inr(tax)}</span>{" "}
              {settings.pricesIncludeGst
                ? `(inside the price; taxable value ${inr(sample - tax)})`
                : `(added on top; buyer pays ${inr(sample + tax)})`}
            </>
          ) : (
            <>GST is disabled, so the buyer pays {inr(sample)}.</>
          )}
        </div>
      </SectionCard>

      <SectionCard
        title="Freight"
        description="Applied to the cart subtotal before tax."
        icon={Percent}
      >
        <NumberRow
          label="Free freight above"
          hint="Zero means every order ships free."
          value={settings.freeShippingAbove}
          min={0}
          max={1000000}
          step={500}
          prefix="₹"
          onChange={(v) => updateSettings({ freeShippingAbove: v })}
        />
        <NumberRow
          label="Flat freight below that"
          value={settings.shippingFlat}
          min={0}
          max={20000}
          step={50}
          prefix="₹"
          onChange={(v) => updateSettings({ shippingFlat: v })}
        />
      </SectionCard>
    </div>
  );
}
