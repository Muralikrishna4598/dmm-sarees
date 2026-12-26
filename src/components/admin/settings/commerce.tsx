import { Building2, Percent, ShoppingBag } from "lucide-react";

import { NumberRow, SectionCard, TextRow, ToggleRow } from "@/components/admin/controls";
import { useAdmin } from "@/lib/backend";
import { gstAmount } from "@/lib/backend/pricing";
import { inr } from "@/lib/format";

/** Store settings — identity, buying rules, tax. */

export function IdentityTab() {
  const { settings, updateSettings } = useAdmin();
  return (
    <div className="space-y-5">
      <SectionCard
        title="House identity"
        description="Printed on invoices, the tracking page and every buyer email."
        icon={Building2}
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
        <TextRow
          label="Phone"
          value={settings.phone}
          onChange={(v) => updateSettings({ phone: v })}
        />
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
    </div>
  );
}

export function BuyingRulesTab() {
  const { settings, updateSettings } = useAdmin();
  return (
    <div className="space-y-5">
      <SectionCard
        title="How buyers may order"
        description="Turn a buying mode off and it disappears from the shop, the product page and the cart."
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
        <div className="p-4">
          <p className="text-[13px] font-medium">Default mode on product pages</p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {(["pieces", "bundle"] as const).map((mode) => {
              const disabled = mode === "pieces" ? !settings.allowPieces : !settings.allowBundles;
              const active = settings.defaultBuyMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  disabled={disabled}
                  onClick={() => updateSettings({ defaultBuyMode: mode })}
                  className={[
                    "rounded-sm border p-3 text-left text-[12.5px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40",
                    active
                      ? "border-primary bg-secondary/70"
                      : "border-border hover:border-primary/40",
                  ].join(" ")}
                >
                  {mode === "pieces" ? "Per piece" : "Per bundle"}
                </button>
              );
            })}
          </div>
        </div>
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
          hint="Pieces in stock and bundles available on cards and product pages."
          checked={settings.showStock}
          onChange={(v) => updateSettings({ showStock: v })}
        />
        <ToggleRow
          label="Show the weaver"
          hint="Weaver name, village and rating on product pages."
          checked={settings.showWeaver}
          onChange={(v) => updateSettings({ showWeaver: v })}
        />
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
