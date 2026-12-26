import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Handshake, Leaf, Scissors, Users } from "lucide-react";

import { Button } from "@/components/ui/button";
import { IMAGES } from "@/lib/catalog";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About the Loom House — Dharmavaram Silk Since 1978" },
      {
        name: "description",
        content:
          "The family behind Dharmavaram Loom House: how a 1978 pit-loom shed became a silk house supplying counters across South India, and the weavers who stayed with it.",
      },
      { property: "og:title", content: "About the Loom House — Dharmavaram Silk Since 1978" },
      {
        property: "og:description",
        content: "Three generations, one weaving street, and the families who never left it.",
      },
      { property: "og:image", content: IMAGES.loom },
      { name: "twitter:image", content: IMAGES.loom },
    ],
  }),
  component: AboutPage,
});

const FOUNDERS = [
  {
    name: "Saroja Devi",
    role: "Founder · 1978",
    body: "Started with two pit looms in a rented shed on Silk Market Road, weaving temple-border sarees for the Dharmavaram Sunday market. Her rule was simple: a saree leaves the house only if she would wear it herself.",
  },
  {
    name: "Ramanuja Rao",
    role: "Co-founder · weaving",
    body: "A master weaver from Venkatagiri who joined in 1981 and built the house's first warp-sharing system — the reason a bundle from us matches colour across every piece.",
  },
  {
    name: "Kamala Bai",
    role: "Co-founder · zari & quality",
    body: "Ran the zari testing bench for three decades. Every lot of gold and half-fine zari is still tested against her written standard before it goes near a loom.",
  },
];

const TIMELINE = [
  {
    year: "1978",
    title: "Two looms, one street",
    body: "Saroja Devi and her husband sell their first twenty sarees to a counter in Anantapur.",
  },
  {
    year: "1991",
    title: "The weaver circle",
    body: "Eleven families in Dharmavaram and Punganur begin weaving exclusively for the house, paid per accepted piece rather than per day.",
  },
  {
    year: "2004",
    title: "Bundles, not bales",
    body: "The house starts cutting bundles from a single warp so retailers can sell a colour story instead of a mixed pile.",
  },
  {
    year: "2016",
    title: "Second generation",
    body: "The founder's daughter and nephew take over buying and dispatch, and the first GST-registered wholesale invoices go out.",
  },
  {
    year: "Today",
    title: "Twenty-six families",
    body: "Still no agents. Still paid per accepted piece. Every dispatch carries a named weaver on the packing list.",
  },
];

const VALUES = [
  {
    icon: Scissors,
    title: "Woven, not printed",
    body: "Every border is built thread by thread on a pit loom. Nothing in this house is power-loom or print.",
  },
  {
    icon: Handshake,
    title: "Paid per accepted piece",
    body: "Weavers are paid on quality accepted, not on hours. Rejected pieces come back to us, never to them.",
  },
  {
    icon: Leaf,
    title: "Small batches",
    body: "We cut short runs so a design stays scarce. When a batch is gone, it is gone until the next warp.",
  },
  {
    icon: Users,
    title: "Named on the list",
    body: "The packing list names the family that wove each piece, so the counter can tell the story too.",
  },
];

function AboutPage() {
  return (
    <div>
      <section className="border-b border-border bg-secondary/30">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:py-16">
          <div>
            <p className="eyebrow text-clay">About the house</p>
            <h1 className="mt-3 font-display text-3xl leading-tight sm:text-4xl lg:text-5xl">
              Three generations on the same weaving street.
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground">
              Dharmavaram Loom House began in 1978 with two pit looms and a rented shed. Nearly
              fifty years later we still buy from the family that weaves the saree — no agent in
              between, no bale bought blind at a market.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild className="rounded-sm">
                <Link to="/shop">
                  Browse sarees <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" className="rounded-sm">
                <Link to="/weavers">Meet the weavers</Link>
              </Button>
            </div>
          </div>
          <div className="overflow-hidden rounded-sm border border-border">
            <img
              src={IMAGES.loom}
              alt="A weaver at a traditional pit loom weaving a gold zari Dharmavaram silk saree"
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.15fr] lg:gap-14">
          <div>
            <p className="eyebrow text-clay">The idea</p>
            <h2 className="mt-3 font-display text-3xl">Why the house exists</h2>
          </div>
          <div className="space-y-4 text-[13.5px] leading-relaxed text-muted-foreground">
            <p>
              In the seventies, a Dharmavaram weaver had two ways to sell: hand the saree to a
              commission agent who set the price, or sit in the market and hope. Saroja Devi watched
              her neighbours take the first route and lose a season's margin to it.
            </p>
            <p>
              Her idea was unglamorous and it still runs the house: buy directly, pay on the day the
              piece is accepted, and sell only to shops that will come back next season. That is why
              there is no retail counter here and no agent on the road.
            </p>
            <p>
              The second idea came from Ramanuja Rao. If a shop buys six sarees of one colour, all
              six should come off the same warp so the counter can display them together. That is
              what a bundle is — and it is still cut the same way today.
            </p>
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-secondary/40">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
          <p className="eyebrow text-clay">The people who built it</p>
          <h2 className="mt-3 font-display text-3xl">Founders & co-founders</h2>
          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FOUNDERS.map((person) => (
              <article key={person.name} className="rounded-sm border border-border bg-card p-5">
                <span className="grid size-10 place-items-center rounded-sm bg-primary font-display text-base text-primary-foreground">
                  {person.name.charAt(0)}
                </span>
                <h3 className="mt-3 font-display text-lg">{person.name}</h3>
                <p className="text-[11px] tracking-wide text-clay uppercase">{person.role}</p>
                <p className="mt-2 text-[12.5px] leading-relaxed text-muted-foreground">
                  {person.body}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr] lg:gap-14">
          <div>
            <p className="eyebrow text-clay">The long view</p>
            <h2 className="mt-3 font-display text-3xl">From two looms to twenty-six families</h2>
            <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">
              Some of the families weaving for us today have been on the same warp since the
              eighties. Their children now run the looms.
            </p>
          </div>
          <ol className="relative space-y-5 border-l border-border pl-5">
            {TIMELINE.map((item) => (
              <li key={item.year} className="relative">
                <span className="absolute top-1.5 -left-[26px] size-2.5 rounded-full bg-gold ring-4 ring-background" />
                <p className="tabular font-display text-lg text-primary">{item.year}</p>
                <h3 className="mt-0.5 font-display text-[15px]">{item.title}</h3>
                <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">
                  {item.body}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="border-t border-border bg-background">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
          <h2 className="font-display text-3xl">What we will not change</h2>
          <div className="mt-7 grid gap-px overflow-hidden rounded-sm border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((value) => (
              <div key={value.title} className="bg-card p-5">
                <value.icon className="size-5 text-clay" />
                <h3 className="mt-3 font-display text-[15px]">{value.title}</h3>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted-foreground">
                  {value.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-4 sm:px-6">
        <div className="overflow-hidden rounded-sm border border-primary/20 bg-primary px-6 py-10 text-primary-foreground silk-weave sm:px-10 lg:py-14">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <p className="eyebrow text-gold">Come and see</p>
              <h2 className="mt-3 font-display text-3xl sm:text-4xl">
                The viewing room is open six days a week
              </h2>
              <p className="mt-2 text-sm text-primary-foreground/75">
                Ten in the morning to seven in the evening, closed for lunch between one and two. No
                Sunday slots — the looms rest, and so do we.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg" variant="secondary" className="rounded-sm">
                <Link to="/contact">Talk to the desk</Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="rounded-sm border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
              >
                <Link to="/terms">Read the trade terms</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
