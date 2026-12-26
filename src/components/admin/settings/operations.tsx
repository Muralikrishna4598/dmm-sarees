import { Bell, CalendarClock, CreditCard, Package, Plus, X } from "lucide-react";
import { useState } from "react";

import { NumberRow, SectionCard, ToggleRow } from "@/components/admin/controls";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAdmin } from "@/lib/backend";

/** Store settings — payments, packing & viewing, notifications. */

export function PaymentsTab() {
  const { settings, updatePaymentMethod, updateSettings } = useAdmin();
  return (
    <div className="space-y-5">
      <SectionCard
        title="Payment methods"
        description="Only enabled methods reach the checkout. The online gateway stays mounted either way."
        icon={CreditCard}
      >
        {settings.paymentMethods.map((method) => (
          <div key={method.id} className="p-4">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-[13px] font-medium">{method.label}</p>
                <p className="mt-0.5 text-[11.5px] text-muted-foreground">{method.note}</p>
              </div>
              <ToggleRowInline
                checked={method.enabled}
                onChange={(v) => updatePaymentMethod(method.id, { enabled: v })}
              />
            </div>
            <Input
              value={method.note}
              onChange={(e) => updatePaymentMethod(method.id, { note: e.target.value })}
              className="mt-2 h-8 rounded-sm text-[12px]"
              aria-label={`${method.label} note`}
            />
          </div>
        ))}
      </SectionCard>

      <SectionCard
        title="Cash on delivery"
        description="COD is a credit decision, not a payment method — cap it."
        icon={Package}
      >
        <ToggleRow
          label="Allow COD"
          hint="Off hides the option at checkout entirely."
          checked={settings.codEnabled}
          onChange={(v) => updateSettings({ codEnabled: v })}
        />
        <NumberRow
          label="COD ceiling"
          hint="Orders above this must pay online or by NEFT."
          value={settings.codMaxValue}
          min={0}
          max={1000000}
          step={1000}
          prefix="₹"
          onChange={(v) => updateSettings({ codMaxValue: v })}
        />
      </SectionCard>

      <SectionCard
        title="Advance before we start"
        description="Blocks packing until the advance is recorded on the order."
        icon={CreditCard}
      >
        <NumberRow
          label="Advance required"
          hint="0% means pay on dispatch. 100% means pay before the viewing slot."
          value={settings.advanceRequiredPct}
          min={0}
          max={100}
          step={5}
          suffix="%"
          onChange={(v) => updateSettings({ advanceRequiredPct: v })}
        />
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

export function PackingTab() {
  const { settings, updateSettings } = useAdmin();
  const [draft, setDraft] = useState("");

  return (
    <div className="space-y-5">
      <SectionCard
        title="Packing video"
        description="Buyers choose video-verified packing after payment. Charge for it or give it away."
        icon={Package}
      >
        <ToggleRow
          label="Offer packing video"
          hint="Off removes the choice from the order page."
          checked={settings.videoPackingEnabled}
          onChange={(v) => updateSettings({ videoPackingEnabled: v })}
        />
        <NumberRow
          label="Video packing fee"
          hint="Added to the order total when the buyer opts in."
          value={settings.videoPackingFee}
          min={0}
          max={20000}
          step={50}
          prefix="₹"
          onChange={(v) => updateSettings({ videoPackingFee: v })}
        />
      </SectionCard>

      <SectionCard
        title="Viewing slots"
        description="How a buyer inspects the order before it is packed."
        icon={CalendarClock}
      >
        <ToggleRow
          label="Video call slots"
          hint="Hosted by a team member flagged for video calls."
          checked={settings.slotVideoEnabled}
          onChange={(v) => updateSettings({ slotVideoEnabled: v })}
        />
        <ToggleRow
          label="Showroom visit slots"
          hint="Buyer comes to the Dharmavaram viewing room."
          checked={settings.slotVisitEnabled}
          onChange={(v) => updateSettings({ slotVisitEnabled: v })}
        />
        <div className="p-4">
          <p className="text-[13px] font-medium">Slot times</p>
          <p className="mt-0.5 text-[11.5px] text-muted-foreground">
            These exact strings appear in the booking picker.
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {settings.slotTimes.map((time) => (
              <span
                key={time}
                className="inline-flex items-center gap-1 rounded-sm border border-border bg-secondary/50 px-2 py-1 text-[11.5px]"
              >
                {time}
                <button
                  type="button"
                  aria-label={`Remove ${time}`}
                  onClick={() =>
                    updateSettings({ slotTimes: settings.slotTimes.filter((t) => t !== time) })
                  }
                  className="text-muted-foreground hover:text-destructive"
                >
                  <X className="size-3" />
                </button>
              </span>
            ))}
          </div>
          <div className="mt-2 flex gap-2">
            <Input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="07:00 PM – 08:00 PM"
              className="h-9 rounded-sm text-[12px]"
            />
            <Button
              type="button"
              variant="outline"
              className="rounded-sm"
              onClick={() => {
                const next = draft.trim();
                if (!next || settings.slotTimes.includes(next)) return;
                updateSettings({ slotTimes: [...settings.slotTimes, next] });
                setDraft("");
              }}
            >
              <Plus className="size-3.5" /> Add
            </Button>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}

export function NotificationsTab() {
  const { settings, updateSettings } = useAdmin();
  return (
    <div className="space-y-5">
      <SectionCard
        title="Channels"
        description="Default channels for order updates. Each order can override them."
        icon={Bell}
      >
        <ToggleRow
          label="SMS"
          hint="Dispatch and delivery messages."
          checked={settings.notifySms}
          onChange={(v) => updateSettings({ notifySms: v })}
        />
        <ToggleRow
          label="Email"
          hint="Invoice, packing video link and tracking link."
          checked={settings.notifyEmail}
          onChange={(v) => updateSettings({ notifyEmail: v })}
        />
        <ToggleRow
          label="WhatsApp"
          hint="The channel most Indian retailers actually read."
          checked={settings.notifyWhatsapp}
          onChange={(v) => updateSettings({ notifyWhatsapp: v })}
        />
      </SectionCard>

      <SectionCard
        title="Abandoned bulk cart"
        description="Nudge a buyer who configured a cart and left."
        icon={Bell}
      >
        <ToggleRow
          label="Send cart reminders"
          hint="Queues a reminder the buyer can be sent from the procurement desk."
          checked={settings.cartReminderEnabled}
          onChange={(v) => updateSettings({ cartReminderEnabled: v })}
        />
        <NumberRow
          label="Wait before reminding"
          value={settings.cartReminderHours}
          min={1}
          max={168}
          suffix="hrs"
          onChange={(v) => updateSettings({ cartReminderHours: v })}
        />
      </SectionCard>
    </div>
  );
}
