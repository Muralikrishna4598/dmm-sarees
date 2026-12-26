import { createFileRoute, Link } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Wholesale Terms & Conditions — Loom House" },
      {
        name: "description",
        content:
          "Trade terms for wholesale silk saree buying: minimums, bundle pricing, GST invoicing, payment, viewing slots, packing, shipping and damage-only returns.",
      },
      { property: "og:title", content: "Wholesale Terms & Conditions — Loom House" },
      {
        property: "og:description",
        content: "Minimums, bundle pricing, GST, payment, packing, shipping and returns.",
      },
    ],
  }),
  component: TermsPage,
});

const SECTIONS = [
  {
    title: "1. Wholesale trade only",
    body: [
      "Dharmavaram Loom House sells exclusively to registered businesses — retail counters, boutiques, exporters and event houses. We do not sell single pieces to individuals.",
      "By placing an order you confirm that you buy for resale and that the GSTIN you provide, if any, belongs to your business.",
    ],
  },
  {
    title: "2. Minimums and bundle pricing",
    body: [
      "The minimum order is six pieces, mixed across any designs. A bundle counts as its full piece count.",
      "Every design carries two rates: a piece rate and a bundle rate. Bundle rates are discounted by 4–12% depending on the design and are shown before you add to cart. Bundle sarees are cut from the same warp so colour matches across the bundle.",
      "Stock counts shown on the site are the actual pieces on the shelf. If a batch sells out between your cart and payment, we call you before charging.",
    ],
  },
  {
    title: "3. Prices, GST and invoicing",
    body: [
      "All prices are wholesale, ex-Dharmavaram, in Indian Rupees, exclusive of GST unless stated. GST at 5% is added at checkout on silk sarees.",
      "A GST invoice and a piece-wise packing list accompany every dispatch. Freight is free above ₹25,000 order value; below that a flat ₹850 applies.",
    ],
  },
  {
    title: "4. Payment",
    body: [
      "Pay online by UPI, card or netbanking through our hosted checkout, or by NEFT/RTGS to the account shown at checkout. Packing begins once payment is received.",
      "Orders paid by NEFT are held for 48 hours pending receipt. Unpaid orders are released back to stock after that window.",
    ],
  },
  {
    title: "5. Viewing slots",
    body: [
      "After confirming an order you may book a 30-minute video call or showroom visit to see the exact pieces in that order. Slots are free and can be rescheduled up to two hours before the start.",
      "Designs may be swapped or bundle sizes changed during the slot; the order value is adjusted before payment.",
    ],
  },
  {
    title: "6. Packing",
    body: [
      "Choose packing with video or standard packing. With video, we record every piece, the count and the sealed box and share the clip on WhatsApp before dispatch. Standard packing ships with a piece-wise packing list and is typically a day faster.",
      "Packing starts within your selected window and is completed within 48 working hours of payment.",
    ],
  },
  {
    title: "7. Shipping and delivery accuracy",
    body: [
      "Dispatches are handed to our courier partners with a tracking number shared by link with both the buyer and our dispatch desk. Delivery is typically 2–5 working days depending on the pin code.",
      "96.4% of dispatches reach the counter on or before the promised date. If we miss the promised date, freight is refunded to your account.",
    ],
  },
  {
    title: "8. Damage-only returns",
    body: [
      "Returns are accepted only for genuine weaving defects, broken zari, colour mismatch against the approved sample, wrong design dispatched, short quantity or transit damage. Change of mind is not a valid reason.",
      "Claims must be raised within 7 days of delivery from the order page, with photographs. We arrange pickup at our cost and credit the invoice value of the affected pieces within 7 working days of receipt.",
      "Sarees that have been cut, washed, worn, altered or fall-stitched cannot be returned.",
    ],
  },
  {
    title: "9. Liability",
    body: [
      "Our liability for any order is limited to the invoice value of that order. We are not liable for loss of retail margin, seasonal markdowns or consequential loss.",
      "Handloom silk varies slightly in shade and finish between batches. Such variation is inherent to hand weaving and is not a defect.",
    ],
  },
  {
    title: "10. Governing law",
    body: [
      "These terms are governed by the laws of India. Any dispute is subject to the exclusive jurisdiction of the courts at Anantapur, Andhra Pradesh.",
      "Terms may be updated; the version in force is the one published on this page at the time of your order.",
    ],
  },
];

function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:py-14">
      <p className="eyebrow text-clay">Trade terms</p>
      <h1 className="mt-2 font-display text-3xl sm:text-4xl lg:text-5xl">
        Wholesale terms & conditions
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        These terms apply to every wholesale order placed with Dharmavaram Loom House. They are
        written to be read, not to hide behind — if anything is unclear, ask the desk before you
        pay.
      </p>

      <div className="mt-8 space-y-7">
        {SECTIONS.map((section) => (
          <section key={section.title}>
            <h2 className="font-display text-xl">{section.title}</h2>
            <div className="mt-2 space-y-2.5">
              {section.body.map((para) => (
                <p key={para} className="text-[13.5px] leading-relaxed text-muted-foreground">
                  {para}
                </p>
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-3 rounded-sm border border-border bg-secondary/40 p-4">
        <p className="text-[12.5px] text-muted-foreground">
          Questions about a clause? The weaver-relations desk answers within a working day.
        </p>
        <div className="flex gap-2">
          <Button asChild size="sm" className="rounded-sm">
            <Link to="/contact">Ask the desk</Link>
          </Button>
          <Button asChild size="sm" variant="outline" className="rounded-sm">
            <Link to="/shop">Back to the loom</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
