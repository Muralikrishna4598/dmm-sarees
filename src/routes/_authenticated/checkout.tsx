import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Building2,
  CalendarClock,
  Check,
  Lock,
  MapPin,
  Video,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

import { PaymentCheckoutBlock, isCheckoutReturn } from "@/integrations/payments";
import { PaymentStep } from "@/components/checkout/payment-step";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { inr } from "@/lib/format";
import { firstOpenSlot, thirtyMinuteSlots } from "@/lib/slots";
import {
  FREE_SHIPPING_ABOVE,
  GST_RATE,
  SLOT_TIMES,
  slotDays,
  useStore,
  type OrderBuyer,
} from "@/lib/store";

export const Route = createFileRoute("/_authenticated/checkout")({
  head: () => ({
    meta: [
      { title: "Confirm Wholesale Order & Book a Slot" },
      {
        name: "description",
        content:
          "Enter your business details, confirm your wholesale saree order, book a video or showroom viewing slot and pay securely.",
      },
      { property: "og:title", content: "Confirm Wholesale Order & Book a Slot" },
      {
        property: "og:description",
        content: "Business details, order confirmation, viewing slot and secure payment.",
      },
    ],
  }),
  component: CheckoutPage,
});

const STEPS = ["Business details", "Confirm order", "Viewing slot", "Payment"] as const;

const EMPTY_BUYER: OrderBuyer = {
  business: "",
  contact: "",
  phone: "",
  email: "",
  gst: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
};

/* Sundays are never bookable — `slotDays` in the store skips them. */

function CheckoutPage() {
  const {
    cart,
    cartPieces,
    subtotal,
    bulkSavings,
    gst,
    shipping,
    total,
    placeOrder,
    hydrated,
    settings,
  } = useStore();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [buyer, setBuyer] = useState<OrderBuyer>(EMPTY_BUYER);
  const [slotDate, setSlotDate] = useState("");
  const [slotTime, setSlotTime] = useState("");
  const [slotMode, setSlotMode] = useState<"video" | "visit">("video");
  const [showOnline, setShowOnline] = useState(false);
  const placedRef = useRef(false);
  const days = useMemo(() => slotDays(7), []);
  /* Only single 30-minute windows are bookable — one slot per order. */
  const slotTimes = thirtyMinuteSlots(
    settings.slotTimes.length > 0 ? settings.slotTimes : SLOT_TIMES,
    SLOT_TIMES,
  );
  const advanceAmount = Math.round((total * settings.advanceRequiredPct) / 100);

  useEffect(() => {
    if (isCheckoutReturn()) {
      setStep(3);
      setShowOnline(true);
    }
  }, []);

  /* Default to the next window that has not started — never one already run. */
  useEffect(() => {
    if (slotDate && slotTime) return;
    const next = firstOpenSlot(days, slotTimes);
    if (!next) return;
    setSlotDate((current) => current || next.date);
    setSlotTime((current) => current || next.time);
  }, [days, slotTimes, slotDate, slotTime]);

  const set = (key: keyof OrderBuyer) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setBuyer((b) => ({ ...b, [key]: e.target.value }));

  const errors = validateBuyer(buyer);
  const canContinue = Object.keys(errors).length === 0;

  function finish(
    payment: { status: "paid" | "pending"; method: string; reference: string },
    advancePaid = 0,
  ) {
    if (placedRef.current) return;
    placedRef.current = true;
    const paymentRecord =
      payment.status === "paid" ? { ...payment, paidAt: new Date().toISOString() } : payment;
    const order = placeOrder({
      buyer,
      slot: { date: slotDate, time: slotTime, mode: slotMode },
      payment: paymentRecord,
      advancePaid,
    });
    toast.success(`Order ${order.id} confirmed`, {
      description: "Your viewing slot is booked. Track everything from Orders.",
    });
    void navigate({ to: "/orders/$orderId", params: { orderId: order.id } });
  }

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 text-sm text-muted-foreground">Loading…</div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl">Nothing to order yet</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Your cart is empty, so there is no order to confirm. Add pieces or bundles first.
        </p>
        <Button asChild className="mt-6 rounded-sm">
          <Link to="/shop">Browse sarees</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
      <p className="eyebrow text-clay">Trade order</p>
      <h1 className="mt-2 font-display text-3xl sm:text-4xl">Confirm your order</h1>

      {/* Stepper */}
      <ol className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {STEPS.map((label, i) => {
          const done = i < step;
          const active = i === step;
          return (
            <li
              key={label}
              className={[
                "flex items-center gap-2 rounded-sm border px-3 py-2.5 text-[12px]",
                active
                  ? "border-primary bg-secondary/70 font-semibold text-foreground"
                  : done
                    ? "border-leaf/40 bg-leaf/5 text-foreground"
                    : "border-border text-muted-foreground",
              ].join(" ")}
            >
              <span
                className={[
                  "grid size-5 shrink-0 place-items-center rounded-full text-[10px] font-bold",
                  active
                    ? "bg-primary text-primary-foreground"
                    : done
                      ? "bg-leaf text-primary-foreground"
                      : "bg-secondary text-muted-foreground",
                ].join(" ")}
              >
                {done ? <Check className="size-3" /> : i + 1}
              </span>
              {label}
            </li>
          );
        })}
      </ol>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr] lg:items-start">
        <div className="space-y-4">
          {/* Step 1 */}
          {step === 0 && (
            <section className="rounded-sm border border-border bg-card p-4 sm:p-6">
              <div className="flex items-center gap-2">
                <Building2 className="size-4 text-clay" />
                <h2 className="font-display text-xl">Business details</h2>
              </div>
              <p className="mt-1 text-[12px] text-muted-foreground">
                These go on the GST invoice and the dispatch label.
              </p>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <Field label="Business / shop name" error={errors.business}>
                  <Input
                    value={buyer.business}
                    onChange={set("business")}
                    placeholder="Sri Lakshmi Silks"
                    className="rounded-sm"
                  />
                </Field>
                <Field label="Contact person" error={errors.contact}>
                  <Input
                    value={buyer.contact}
                    onChange={set("contact")}
                    placeholder="Venkatesh Iyer"
                    className="rounded-sm"
                  />
                </Field>
                <Field label="Mobile number" error={errors.phone}>
                  <Input
                    value={buyer.phone}
                    onChange={set("phone")}
                    placeholder="98450 22110"
                    inputMode="tel"
                    className="rounded-sm"
                  />
                </Field>
                <Field label="Email for invoice" error={errors.email}>
                  <Input
                    value={buyer.email}
                    onChange={set("email")}
                    placeholder="orders@shop.in"
                    type="email"
                    className="rounded-sm"
                  />
                </Field>
                <Field label="GSTIN (optional)" error={errors.gst}>
                  <Input
                    value={buyer.gst}
                    onChange={set("gst")}
                    placeholder="29ABCDE1234F1Z5"
                    className="rounded-sm uppercase"
                  />
                </Field>
                <Field label="Pincode" error={errors.pincode}>
                  <Input
                    value={buyer.pincode}
                    onChange={set("pincode")}
                    placeholder="560053"
                    inputMode="numeric"
                    className="rounded-sm"
                  />
                </Field>
                <div className="sm:col-span-2">
                  <Field label="Shop address" error={errors.address}>
                    <Input
                      value={buyer.address}
                      onChange={set("address")}
                      placeholder="42, Chickpet Main Road"
                      className="rounded-sm"
                    />
                  </Field>
                </div>
                <Field label="City" error={errors.city}>
                  <Input
                    value={buyer.city}
                    onChange={set("city")}
                    placeholder="Bengaluru"
                    className="rounded-sm"
                  />
                </Field>
                <Field label="State" error={errors.state}>
                  <Input
                    value={buyer.state}
                    onChange={set("state")}
                    placeholder="Karnataka"
                    className="rounded-sm"
                  />
                </Field>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                  <Lock className="size-3" /> Used only for this order and its invoice.
                </p>
                <Button className="rounded-sm" disabled={!canContinue} onClick={() => setStep(1)}>
                  Review order <ArrowRight className="size-4" />
                </Button>
              </div>
            </section>
          )}

          {/* Step 2 */}
          {step === 1 && (
            <section className="rounded-sm border border-border bg-card p-4 sm:p-6">
              <div className="flex items-center gap-2">
                <BadgeCheck className="size-4 text-clay" />
                <h2 className="font-display text-xl">Confirm the order</h2>
              </div>
              <p className="mt-1 text-[12px] text-muted-foreground">
                Check the pieces and bundle mix. You can still change quantities in the cart.
              </p>

              <div className="mt-4 divide-y divide-border">
                {cart.map((item) => (
                  <div
                    key={`${item.sareeId}-${item.mode}`}
                    className="flex items-center gap-3 py-3"
                  >
                    <img
                      src={item.saree.images[0]}
                      alt={item.saree.name}
                      className="size-14 rounded-sm object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-medium">{item.saree.name}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {item.mode === "bundle"
                          ? `Bundle of ${item.saree.bundleSize}`
                          : "Per piece"}{" "}
                        · {item.units} × {inr(item.unitPrice)} = {item.pieces} pcs
                      </p>
                    </div>
                    <p className="tabular shrink-0 text-[13px] font-semibold">
                      {inr(item.lineTotal)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-4 rounded-sm bg-secondary/60 p-3">
                <p className="eyebrow text-muted-foreground">Ship to</p>
                <p className="mt-1.5 text-[13px] font-medium">{buyer.business}</p>
                <p className="text-[12px] text-muted-foreground">
                  {buyer.address}, {buyer.city}, {buyer.state} {buyer.pincode}
                </p>
                <p className="text-[12px] text-muted-foreground">
                  {buyer.contact} · {buyer.phone} · {buyer.email}
                </p>
                {buyer.gst && (
                  <p className="mt-1 text-[11px] text-muted-foreground">GSTIN {buyer.gst}</p>
                )}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <Button variant="ghost" className="rounded-sm" onClick={() => setStep(0)}>
                  <ArrowLeft className="size-4" /> Edit details
                </Button>
                <Button className="rounded-sm" onClick={() => setStep(2)}>
                  Confirm & book slot <ArrowRight className="size-4" />
                </Button>
              </div>
            </section>
          )}

          {/* Step 3 */}
          {step === 2 && (
            <section className="rounded-sm border border-border bg-card p-4 sm:p-6">
              <div className="flex items-center gap-2">
                <CalendarClock className="size-4 text-clay" />
                <h2 className="font-display text-xl">Book a slot to view your sarees</h2>
              </div>
              <p className="mt-1 text-[12px] text-muted-foreground">
                We lay out exactly the pieces in this order. Join by video call, or visit the
                viewing room in Dharmavaram. One 30-minute slot per order — reschedule any time
                before it starts.
              </p>

              <div className="mt-4 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setSlotMode("video")}
                  className={[
                    "flex items-start gap-2 rounded-sm border p-3 text-left transition-colors",
                    slotMode === "video"
                      ? "border-primary bg-secondary/70"
                      : "border-border hover:border-primary/40",
                  ].join(" ")}
                >
                  <Video className="mt-0.5 size-4 text-clay" />
                  <span>
                    <span className="block text-[13px] font-semibold">Video call</span>
                    <span className="text-[11px] text-muted-foreground">
                      WhatsApp video · 30 min
                    </span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setSlotMode("visit")}
                  className={[
                    "flex items-start gap-2 rounded-sm border p-3 text-left transition-colors",
                    slotMode === "visit"
                      ? "border-primary bg-secondary/70"
                      : "border-border hover:border-primary/40",
                  ].join(" ")}
                >
                  <MapPin className="mt-0.5 size-4 text-clay" />
                  <span>
                    <span className="block text-[13px] font-semibold">Showroom visit</span>
                    <span className="text-[11px] text-muted-foreground">
                      Loom House, Dharmavaram
                    </span>
                  </span>
                </button>
              </div>

              <p className="eyebrow mt-5 text-muted-foreground">Pick a date</p>
              <div className="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-7">
                {days.map((d) => (
                  <button
                    key={d.iso}
                    type="button"
                    onClick={() => setSlotDate(d.iso)}
                    className={[
                      "rounded-sm border px-1 py-2 text-center transition-colors",
                      slotDate === d.iso
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border hover:border-primary/40",
                    ].join(" ")}
                  >
                    <span className="block text-[10px] uppercase opacity-70">{d.day}</span>
                    <span className="tabular block text-[12px] font-semibold">{d.date}</span>
                  </button>
                ))}
              </div>

              <p className="eyebrow mt-5 text-muted-foreground">Pick a time (IST)</p>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {slotTimes.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setSlotTime(t)}
                    className={[
                      "rounded-sm border px-3 py-2 text-left text-[12.5px] transition-colors",
                      slotTime === t
                        ? "border-primary bg-secondary/70 font-semibold"
                        : "border-border hover:border-primary/40",
                    ].join(" ")}
                  >
                    {t}
                  </button>
                ))}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <Button variant="ghost" className="rounded-sm" onClick={() => setStep(1)}>
                  <ArrowLeft className="size-4" /> Back
                </Button>
                <Button className="rounded-sm" onClick={() => setStep(3)}>
                  Continue to payment <ArrowRight className="size-4" />
                </Button>
              </div>
            </section>
          )}

          {/* Step 4 — advance is mandatory before the viewing slot */}
          {step === 3 && (
            <PaymentStep
              total={total}
              advanceAmount={advanceAmount}
              advancePct={settings.advanceRequiredPct}
              slotDate={slotDate}
              slotTime={slotTime}
              showOnline={showOnline}
              onShowOnline={() => setShowOnline(true)}
              onBack={() => setStep(2)}
              onFinish={finish}
            />
          )}
        </div>

        {/* Summary */}
        <aside className="rounded-sm border border-border bg-card p-4 lg:sticky lg:top-28">
          <h2 className="font-display text-lg">Order summary</h2>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            {cart.length} designs · {cartPieces} pieces
          </p>
          <dl className="mt-4 space-y-2.5 text-[13px]">
            <div className="flex items-center justify-between">
              <dt className="text-muted-foreground">Subtotal</dt>
              <dd className="tabular font-medium">{inr(subtotal)}</dd>
            </div>
            {bulkSavings > 0 && (
              <div className="flex items-center justify-between text-leaf">
                <dt>Bulk saving</dt>
                <dd className="tabular font-medium">− {inr(bulkSavings)}</dd>
              </div>
            )}
            <div className="flex items-center justify-between">
              <dt className="text-muted-foreground">GST ({Math.round(GST_RATE * 100)}%)</dt>
              <dd className="tabular font-medium">{inr(gst)}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-muted-foreground">Freight</dt>
              <dd className="tabular font-medium">{shipping === 0 ? "Free" : inr(shipping)}</dd>
            </div>
            <Separator />
            <div className="flex items-baseline justify-between">
              <dt className="font-display text-base">Payable</dt>
              <dd className="tabular font-display text-xl">{inr(total)}</dd>
            </div>
          </dl>
          <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
            Free freight above {inr(FREE_SHIPPING_ABOVE)}. Prices are wholesale, ex-Dharmavaram.
            Damage-only returns within 7 days of delivery.
          </p>
        </aside>
      </div>

      {step === 3 && showOnline && (
        <section className="mx-auto mt-6 w-full max-w-5xl rounded-sm border border-border bg-card p-4 sm:p-6">
          <h2 className="font-display text-xl">Secure checkout</h2>
          <p className="mt-1 mb-4 text-[12px] text-muted-foreground">
            Complete payment to confirm order value {inr(total)}. Your slot stays held for 60
            minutes.
          </p>
          <PaymentCheckoutBlock
            checkoutMode="all"
            onSuccess={(order) =>
              finish({
                status: "paid",
                method: "Online · hosted checkout",
                reference: order.orderId,
              })
            }
          />
        </section>
      )}
    </div>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string | undefined;
  children: React.ReactNode;
}) {
  return (
    <div>
      <Label className="text-[11px] tracking-wide text-muted-foreground uppercase">{label}</Label>
      <div className="mt-1.5">{children}</div>
      {error && <p className="mt-1 text-[11px] text-destructive">{error}</p>}
    </div>
  );
}

function validateBuyer(buyer: OrderBuyer): Partial<Record<keyof OrderBuyer, string>> {
  const errors: Partial<Record<keyof OrderBuyer, string>> = {};
  if (buyer.business.trim().length < 2) errors.business = "Enter your business name";
  if (buyer.contact.trim().length < 2) errors.contact = "Enter a contact person";
  if (!/^[0-9+\s-]{10,15}$/.test(buyer.phone.trim())) errors.phone = "Enter a valid mobile number";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(buyer.email.trim())) errors.email = "Enter a valid email";
  if (buyer.gst.trim() && !/^[0-9A-Z]{15}$/.test(buyer.gst.trim().toUpperCase()))
    errors.gst = "GSTIN should be 15 characters";
  if (buyer.address.trim().length < 5) errors.address = "Enter the shop address";
  if (buyer.city.trim().length < 2) errors.city = "Enter the city";
  if (buyer.state.trim().length < 2) errors.state = "Enter the state";
  if (!/^[0-9]{6}$/.test(buyer.pincode.trim())) errors.pincode = "Enter a 6-digit pincode";
  return errors;
}
