import { ArrowLeft, CreditCard, Landmark } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { inr } from "@/lib/format";

/**
 * Step 4 of checkout. The advance is mandatory before the viewing slot —
 * the desk does not host an unpaid slot. Cash on delivery is never offered.
 */
export interface PaymentStepProps {
  total: number;
  advanceAmount: number;
  advancePct: number;
  slotDate: string;
  slotTime: string;
  showOnline: boolean;
  onShowOnline: () => void;
  onBack: () => void;
  onFinish: (
    payment: { status: "paid" | "pending"; method: string; reference: string },
    advancePaid?: number,
  ) => void;
}

export function PaymentStep({
  total,
  advanceAmount,
  advancePct,
  slotDate,
  slotTime,
  showOnline,
  onShowOnline,
  onBack,
  onFinish,
}: PaymentStepProps) {
  return (
    <section className="rounded-sm border border-border bg-card p-4 sm:p-6">
      <div className="flex items-center gap-2">
        <CreditCard className="size-4 text-clay" />
        <h2 className="font-display text-xl">Payment</h2>
      </div>
      <p className="mt-1 text-[12px] text-muted-foreground">
        {advanceAmount > 0
          ? `An advance of ${advancePct}% is mandatory before the viewing slot — the desk does not host an unpaid slot. The balance is due the moment the slot ends, and nothing is packed until it is received.`
          : `The house has set the advance to 0%, so the full amount is payable after the viewing slot. Nothing is packed until it is received.`}{" "}
        Cash on delivery is not offered.
      </p>

      {advanceAmount === 0 ? (
        <div className="mt-4 rounded-sm border border-border p-3">
          <p className="text-[13px] font-semibold">Confirm now, pay after the slot</p>
          <p className="mt-0.5 text-[11.5px] leading-relaxed text-muted-foreground">
            We hold the pieces and the slot for you. The full {inr(total)} becomes payable the
            moment the slot ends.
          </p>
          <Button
            className="mt-3 w-full rounded-sm"
            onClick={() =>
              onFinish(
                {
                  status: "pending",
                  method: "Pay after viewing slot",
                  reference: "Due after slot",
                },
                0,
              )
            }
          >
            Confirm order · pay after the slot
          </Button>
        </div>
      ) : (
        <div className="mt-4 rounded-sm border border-primary/30 bg-secondary/40 p-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[13px] font-semibold">Pay {advancePct}% advance — mandatory</p>
              <p className="mt-0.5 text-[11.5px] leading-relaxed text-muted-foreground">
                {inr(advanceAmount)} now confirms your slot. {inr(total - advanceAmount)} is due
                after the slot.
              </p>
            </div>
            <Badge variant="secondary" className="rounded-sm text-[10px] uppercase">
              Required
            </Badge>
          </div>
          <Button
            className="mt-3 w-full rounded-sm"
            onClick={() =>
              onFinish(
                {
                  status: "pending",
                  method: `Advance ${advancePct}% · NEFT`,
                  reference: "Advance recorded",
                },
                advanceAmount,
              )
            }
          >
            Record advance of {inr(advanceAmount)} & confirm slot
          </Button>
        </div>
      )}

      <div className="mt-3 rounded-sm border border-border p-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[13px] font-semibold">Pay in full online</p>
            <p className="text-[11px] text-muted-foreground">
              Secured hosted checkout · UPI, cards, netbanking, wallets
            </p>
          </div>
          <Badge variant="secondary" className="rounded-sm text-[10px] uppercase">
            Instant
          </Badge>
        </div>
        {!showOnline ? (
          <Button variant="outline" className="mt-3 w-full rounded-sm" onClick={onShowOnline}>
            Open secure checkout
          </Button>
        ) : (
          <p className="mt-3 text-[11px] text-muted-foreground">
            The secure checkout is open below — complete it to confirm this order.
          </p>
        )}
      </div>

      <div className="mt-3 rounded-sm border border-border p-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="flex items-center gap-1.5 text-[13px] font-semibold">
              <Landmark className="size-3.5 text-clay" /> NEFT / RTGS transfer
            </p>
            <p className="text-[11px] text-muted-foreground">
              Dharmavaram Loom House · HDFC Bank · A/c 50100234567890 · IFSC HDFC0001234
            </p>
          </div>
        </div>
        <Button
          className="mt-3 w-full rounded-sm"
          onClick={() =>
            onFinish(
              {
                status: "pending",
                method: "NEFT / RTGS",
                reference: "Awaiting transfer",
              },
              total,
            )
          }
        >
          Place order & pay by NEFT
        </Button>
      </div>

      <p className="mt-3 rounded-sm bg-secondary/60 p-2.5 text-[11px] leading-relaxed text-muted-foreground">
        No cash on delivery. After the viewing slot the balance is payable in full; until it is
        received the order stays on hold and the packing desk does not start.
      </p>

      <div className="mt-4 flex items-center justify-between gap-3">
        <Button variant="ghost" className="rounded-sm" onClick={onBack}>
          <ArrowLeft className="size-4" /> Back
        </Button>
        <p className="text-[11px] text-muted-foreground">
          Slot: {slotDate} · {slotTime}
        </p>
      </div>
    </section>
  );
}
