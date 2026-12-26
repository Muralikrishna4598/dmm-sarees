import { createFileRoute } from "@tanstack/react-router";
import { MapPin, Scissors } from "lucide-react";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { IMAGES, SUPPLIERS, WEAVERS } from "@/lib/catalog";

export const Route = createFileRoute("/weavers")({
  head: () => ({
    meta: [
      { title: "The Weavers Behind Our Dharmavaram Silk — Loom House" },
      {
        name: "description",
        content:
          "A few of the handloom families weaving Dharmavaram silk for the house, and the zari, yarn and dyeing suppliers behind every bundle.",
      },
      { property: "og:title", content: "The Weavers Behind Our Dharmavaram Silk — Loom House" },
      {
        property: "og:description",
        content: "The handloom families and material suppliers behind every bundle.",
      },
      { property: "og:image", content: IMAGES.loom },
      { name: "twitter:image", content: IMAGES.loom },
    ],
  }),
  component: WeaversPage,
});

/** Only a handful of families are shown publicly — the rest are on the packing list. */
const FEATURED = WEAVERS.slice(0, 3);

function WeaversPage() {
  return (
    <div>
      <section className="border-b border-border bg-secondary/30">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:py-14">
          <div>
            <p className="eyebrow text-clay">Behind the loom</p>
            <h1 className="mt-3 font-display text-3xl sm:text-4xl lg:text-5xl">
              The families we buy from
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
              No agent sits between the loom and your counter. Each cluster is supervised by a named
              member of the house, paid per accepted piece, and every material lot is traceable to a
              supplier.
            </p>
            <div className="mt-5 flex flex-wrap gap-6 text-[12px] text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Scissors className="size-3.5 text-clay" /> Pit-loom weaving only
              </span>
              <span className="flex items-center gap-1.5">
                <MapPin className="size-3.5 text-clay" /> Dharmavaram · Venkatagiri · Punganur
              </span>
            </div>
          </div>
          <div className="overflow-hidden rounded-sm border border-border">
            <img
              src={IMAGES.loom}
              alt="Weaver at a pit loom weaving a gold zari Dharmavaram silk saree"
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
        <Tabs defaultValue="weavers">
          <TabsList className="h-auto w-full justify-start gap-1 rounded-sm bg-secondary/60 p-1 sm:w-auto">
            <TabsTrigger value="weavers" className="rounded-sm px-3 py-1.5 text-[13px]">
              Weaving families
            </TabsTrigger>
            <TabsTrigger value="suppliers" className="rounded-sm px-3 py-1.5 text-[13px]">
              Material suppliers
            </TabsTrigger>
          </TabsList>

          <TabsContent value="weavers" className="mt-5">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURED.map((w) => (
                <article key={w.id} className="rounded-sm border border-border bg-card p-4">
                  <h2 className="font-display text-lg">{w.name}</h2>
                  <p className="text-[11.5px] text-muted-foreground">
                    {w.village} · {w.cluster}
                  </p>

                  <p className="mt-3 text-[12.5px] text-muted-foreground">{w.specialty}</p>

                  <dl className="mt-3 grid grid-cols-2 gap-2 border-t border-border pt-3 text-center">
                    <div>
                      <dt className="text-[10px] tracking-wide text-muted-foreground uppercase">
                        Looms
                      </dt>
                      <dd className="tabular text-[15px] font-semibold">{w.looms}</dd>
                    </div>
                    <div>
                      <dt className="text-[10px] tracking-wide text-muted-foreground uppercase">
                        With us since
                      </dt>
                      <dd className="tabular text-[15px] font-semibold">{w.since}</dd>
                    </div>
                  </dl>
                </article>
              ))}
            </div>
            <p className="mt-4 text-[11.5px] text-muted-foreground">
              A few of the families we buy from are shown here. Every dispatch names the family that
              wove each piece on the packing list.
            </p>
          </TabsContent>

          <TabsContent value="suppliers" className="mt-5">
            <div className="overflow-x-auto rounded-sm border border-border bg-card">
              <table className="w-full min-w-[560px] text-left text-[12.5px]">
                <thead className="bg-secondary/60 text-[10.5px] tracking-wide text-muted-foreground uppercase">
                  <tr>
                    <th className="px-4 py-2.5 font-semibold">Supplier</th>
                    <th className="px-4 py-2.5 font-semibold">Material</th>
                    <th className="px-4 py-2.5 font-semibold">City</th>
                    <th className="px-4 py-2.5 font-semibold">Lead time</th>
                    <th className="px-4 py-2.5 font-semibold">Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {SUPPLIERS.map((s) => (
                    <tr key={s.id}>
                      <td className="px-4 py-3 font-medium">{s.name}</td>
                      <td className="px-4 py-3 text-muted-foreground">{s.material}</td>
                      <td className="px-4 py-3 text-muted-foreground">{s.city}</td>
                      <td className="tabular px-4 py-3">{s.leadTimeDays} days</td>
                      <td className="tabular px-4 py-3">{s.rate}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-[11.5px] text-muted-foreground">
              Zari lots are hallmarked and tested in-house before they reach a loom.
            </p>
          </TabsContent>
        </Tabs>
      </section>
    </div>
  );
}
