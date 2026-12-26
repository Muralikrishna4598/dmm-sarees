import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BadgeCheck,
  Boxes,
  CalendarClock,
  CreditCard,
  PackageCheck,
  Scissors,
  ShieldCheck,
  Sparkles,
  Truck,
  Video,
} from "lucide-react";

import { SareeCard } from "@/components/saree-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAdmin } from "@/lib/backend";
import { IMAGES, unitPrice } from "@/lib/catalog";
import { inr } from "@/lib/format";
import { allowedModes, inStock, resolveMode } from "@/lib/storefront";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dharmavaram Silk Sarees by Piece or Bundle | Loom House" },
      {
        name: "description",
        content:
          "Pure-silk Dharmavaram sarees direct from handloom weavers. Buy by piece or bundle, book a viewing slot, choose video-verified packing and track the box to your counter.",
      },
      { property: "og:title", content: "Dharmavaram Silk Sarees by Piece or Bundle | Loom House" },
      {
        property: "og:description",
        content:
          "Silk sarees by piece or bundle from handloom families. GST invoices, video packing, tracked shipping.",
      },
      { property: "og:image", content: IMAGES.hero },
      { name: "twitter:image", content: IMAGES.hero },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Store",
          name: "Dharmavaram Loom House",
          description:
            "Dharmavaram silk saree house working directly with handloom weavers since 1978.",
          address: {
            "@type": "PostalAddress",
            streetAddress: "14 Silk Market Road",
            addressLocality: "Dharmavaram",
            addressRegion: "Andhra Pradesh",
            postalCode: "515671",
            addressCountry: "IN",
          },
          telephone: "+91-90000-11221",
          priceRange: "₹3,950 – ₹7,100 per piece",
        }),
      },
    ],
  }),
  component: HomePage,
});

const TRUST = [
  {
    icon: BadgeCheck,
    title: "GST invoice, always",
    body: "Every dispatch carries a GST invoice and a piece-by-piece packing list.",
  },
  {
    icon: Video,
    title: "Video-verified packing",
    body: "Choose a packing video of your exact sarees before the box is sealed.",
  },
  {
    icon: Truck,
    title: "Tracked dispatch in 48h",
    body: "Packed and handed to the courier within two working days of payment.",
  },
  {
    icon: ShieldCheck,
    title: "Damage-only returns",
    body: "7-day return window on genuine weaving or transit damage, with pickup.",
  },
];

const STEPS = [
  {
    icon: Boxes,
    title: "Pick pieces or bundles",
    body: "Shop by the piece, or take a bundle of 4–8 and save on the same saree.",
  },
  {
    icon: CalendarClock,
    title: "Book a viewing slot",
    body: "Reserve a 30-minute video call or a showroom visit to see exactly what you ordered.",
  },
  {
    icon: CreditCard,
    title: "Pay securely",
    body: "UPI, cards, netbanking or NEFT — with an instant GST invoice on payment.",
  },
  {
    icon: PackageCheck,
    title: "Pack with or without video",
    body: "Ask for a packing video, or go standard. Packing starts within your chosen window.",
  },
  {
    icon: Truck,
    title: "Track to your counter",
    body: "A shared tracking link for you and us, with delivery-accuracy updates until it lands.",
  },
];

function HomePage() {
  const { settings, activeProducts } = useAdmin();
  const live = inStock(activeProducts);
  const mode = resolveMode(settings) ?? "pieces";
  const modes = allowedModes(settings);

  // Collections are set in the control room: a design tagged best-seller or
  // new-arrival here is exactly what the home page shows.
  const bestSellers = live.filter((s) => s.tags.includes("best-seller")).slice(0, 4);
  const newArrivals = live.filter((s) => s.tags.includes("new-arrival")).slice(0, 4);
  const bestList = bestSellers.length > 0 ? bestSellers : [...live].sort((a, b) => b.soldThisMonth - a.soldThisMonth).slice(0, 4);
  const newList = newArrivals.length > 0 ? newArrivals : live.slice(0, 4);
  const heroSaree = live[0];

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border bg-secondary/30">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.02fr_1fr] lg:items-center lg:gap-14 lg:py-20">
          <div>
            <p className="eyebrow flex items-center gap-2 text-clay">
              <span className="inline-block h-px w-8 bg-clay" />
              Dharmavaram · handloom silk
            </p>
            <h1 className="mt-4 font-display text-[2.6rem] leading-[1.05] tracking-tight sm:text-5xl lg:text-[3.9rem]">
              Silk, sold the way
              <br className="hidden sm:block" /> retailers actually buy it.
            </h1>
            <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
              Pure-silk Dharmavaram sarees straight from the family that weaves them — by the piece
              or by the bundle. Book a slot, see your exact sarees on video, pay, and track the box
              to your counter.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Button asChild size="lg" className="rounded-sm">
                <Link to="/shop">
                  Browse sarees <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="rounded-sm">
                <Link to="/about">Our story</Link>
              </Button>
            </div>

            <dl className="mt-9 grid max-w-lg grid-cols-2 gap-x-6 gap-y-4 border-t border-border pt-6 sm:grid-cols-4">
              {[
                ["48h", "dispatch window"],
                [String(settings.minOrderPieces), "piece minimum"],
                ["2–5", "day delivery"],
                [settings.gstEnabled ? `${settings.gstRatePct}%` : "No", "GST invoice"],
              ].map(([value, label]) => (
                <div key={label}>
                  <dt className="tabular font-display text-2xl text-primary">{value}</dt>
                  <dd className="mt-0.5 text-[11px] tracking-wide text-muted-foreground uppercase">
                    {label}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative">
            <div className="overflow-hidden rounded-sm border border-border bg-card shadow-[0_40px_80px_-50px_oklch(0.35_0.1_25/0.6)]">
              <img
                src={IMAGES.hero}
                alt="Folded Dharmavaram silk sarees in maroon, teal and gold zari on a carved wooden table"
                className="aspect-[4/3] w-full object-cover lg:aspect-[5/4]"
              />
            </div>
            {heroSaree && (
              <div className="absolute -bottom-5 left-4 right-4 rounded-sm border border-border bg-card/95 p-3.5 backdrop-blur sm:left-6 sm:right-auto sm:w-72">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-display text-sm">{heroSaree.name}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {mode === "bundle"
                        ? `Bundle of ${heroSaree.bundleSize} · save ${heroSaree.bundleDiscountPct}%`
                        : "Priced per piece"}
                    </p>
                  </div>
                  <p className="tabular shrink-0 text-sm font-semibold text-primary">
                    {inr(unitPrice(heroSaree, mode))}
                  </p>
                </div>
                <div className="mt-2.5 h-1 w-full overflow-hidden rounded-full bg-secondary">
                  <div className="h-full w-2/3 rounded-full bg-gold" />
                </div>
                <p className="mt-1.5 text-[10px] text-muted-foreground">
                  {heroSaree.stockPieces} pieces in the current batch
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Trust strip */}
      <section className="border-b border-border bg-background">
        <div className="mx-auto grid max-w-7xl gap-px bg-border px-0 sm:grid-cols-2 lg:grid-cols-4">
          {TRUST.map((item) => (
            <div key={item.title} className="bg-background p-5 sm:p-6">
              <item.icon className="size-5 text-clay" />
              <h3 className="mt-3 font-display text-[15px]">{item.title}</h3>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted-foreground">
                {item.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Best sellers */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow flex items-center gap-2 text-clay">
              <Sparkles className="size-3.5" /> Most selling this season
            </p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl">
              The lines our retailers reorder
            </h2>
            <p className="mt-2 max-w-xl text-sm text-muted-foreground">
              Ranked by pieces dispatched in the last 30 days across our partner counters.
            </p>
          </div>
          <Link
            to="/shop"
            className="group inline-flex items-center gap-1.5 text-sm font-medium text-primary"
          >
            View all {live.length} designs
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {bestList.map((saree) => (
            <SareeCard key={saree.id} saree={saree} mode={mode} />
          ))}
        </div>
      </section>

      {/* Bulk model */}
      <section className="border-y border-border bg-secondary/40">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
          <div className="max-w-2xl">
            <p className="eyebrow text-clay">Two ways to buy</p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl">
              Pieces for testing, bundles for margin
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {modes.length > 1
                ? "Every design is priced twice. Take a few pieces to test a counter, then switch the same saree to a bundle and the per-piece rate drops automatically."
                : modes[0] === "bundle"
                  ? "The house is selling by the bundle this season — sealed packs from one warp, priced with the bulk discount."
                  : "The house is selling by the piece this season — mix any designs and the cart minimum applies to the order."}
            </p>
          </div>

          <div className="mt-8 grid gap-4 lg:grid-cols-2">
            {modes.includes("pieces") && heroSaree && (
              <div className="rounded-sm border border-border bg-card p-6">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-xl">By the piece</h3>
                  <Badge variant="secondary" className="rounded-sm text-[10px] uppercase">
                    No minimum per design
                  </Badge>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  Mix any designs. The {settings.minOrderPieces}-piece order minimum applies to the
                  cart, not to a single saree.
                </p>
                <ul className="mt-5 space-y-2.5 text-sm">
                  {[
                    ["Piece rate", `${inr(heroSaree.pricePerPiece)} / piece`],
                    ["Cart minimum", `${settings.minOrderPieces} pieces`],
                    ["Viewing slot", "Video or showroom"],
                    ["Packing", "Standard or with video"],
                  ].map(([k, v]) => (
                    <li
                      key={k}
                      className="flex items-center justify-between gap-3 border-b border-border/60 pb-2.5"
                    >
                      <span className="text-muted-foreground">{k}</span>
                      <span className="font-medium text-foreground">{v}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {modes.includes("bundle") && heroSaree && (
              <div className="relative overflow-hidden rounded-sm border border-primary/25 bg-primary p-6 text-primary-foreground silk-weave">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-xl">By the bundle</h3>
                  <Badge className="rounded-sm bg-gold text-[10px] font-semibold text-accent-foreground uppercase">
                    Save up to {heroSaree.bundleDiscountPct}%
                  </Badge>
                </div>
                <p className="mt-2 text-sm text-primary-foreground/75">
                  A sealed bundle of {heroSaree.bundleSize} identical sarees, cut from the same warp
                  so the colour matches across the counter.
                </p>
                <ul className="mt-5 space-y-2.5 text-sm">
                  {[
                    [
                      "Bundle rate",
                      `${inr(unitPrice(heroSaree, "bundle"))} / ${heroSaree.bundleSize} pcs`,
                    ],
                    [
                      "Per piece",
                      `${inr(unitPrice(heroSaree, "bundle") / heroSaree.bundleSize)} / piece`,
                    ],
                    ["Colour match", "Same warp, guaranteed"],
                    ["Packing", "Muslin bag + box"],
                  ].map(([k, v]) => (
                    <li
                      key={k}
                      className="flex items-center justify-between gap-3 border-b border-primary-foreground/15 pb-2.5"
                    >
                      <span className="text-primary-foreground/70">{k}</span>
                      <span className="font-medium">{v}</span>
                    </li>
                  ))}
                </ul>
                <Button asChild variant="secondary" className="mt-5 w-full rounded-sm">
                  <Link to="/shop" search={{ mode: "bundle" }}>
                    Shop bundles <ArrowRight className="size-4" />
                  </Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* New arrivals */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow flex items-center gap-2 text-clay">
              <Scissors className="size-3.5" /> Fresh off the loom
            </p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl">New arrivals</h2>
            <p className="mt-2 max-w-xl text-sm text-muted-foreground">
              Woven in the last 30 days. Small batches — the stock count is the real count.
            </p>
          </div>
          <Link
            to="/shop"
            search={{ sort: "new" }}
            className="group inline-flex items-center gap-1.5 text-sm font-medium text-primary"
          >
            See the new batch
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {newList.map((saree) => (
            <SareeCard key={saree.id} saree={saree} mode={mode} />
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="border-y border-border bg-background">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
          <div className="max-w-2xl">
            <p className="eyebrow text-clay">The flow</p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl">
              From cart to counter in five steps
            </h2>
          </div>
          <ol className="mt-9 grid gap-px overflow-hidden rounded-sm border border-border bg-border sm:grid-cols-2 lg:grid-cols-5">
            {STEPS.map((step, i) => (
              <li key={step.title} className="bg-card p-5">
                <div className="flex items-center justify-between">
                  <step.icon className="size-5 text-clay" />
                  <span className="tabular font-display text-lg text-border">0{i + 1}</span>
                </div>
                <h3 className="mt-3 font-display text-[15px]">{step.title}</h3>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted-foreground">
                  {step.body}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 pt-14 pb-4 sm:px-6">
        <div className="overflow-hidden rounded-sm border border-primary/20 bg-primary px-6 py-10 text-primary-foreground silk-weave sm:px-10 lg:py-14">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <p className="eyebrow text-gold">Open a trade account</p>
              <h2 className="mt-3 font-display text-3xl sm:text-4xl">
                Bring the loom house to your counter
              </h2>
              <p className="mt-2 text-sm text-primary-foreground/75">
                Tell us your city, counter size and the designs you liked. Our weaver-relations desk
                replies within one working day with a bundle sheet.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg" variant="secondary" className="rounded-sm">
                <Link to="/contact">Enquire now</Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="rounded-sm border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
              >
                <Link to="/terms">Terms & conditions</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
