import { createFileRoute } from "@tanstack/react-router";
import { BarChart3, Building2, Store, Users } from "lucide-react";
import { useMemo, useState } from "react";

import { AdminPageHeader, Bar, SectionCard, StatCard } from "@/components/admin/controls";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAdmin } from "@/lib/backend";
import { landingCost, marginPct } from "@/lib/backend/pricing";
import { formatDate, inr, inrCompact } from "@/lib/format";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/admin/reports")({
  head: () => ({
    meta: [
      { title: "Rankings — Designs, Buyers, Team, Suppliers" },
      {
        name: "description",
        content:
          "Rank designs by price, margin or units sold; wholesalers by order value; team by attendance and salary; suppliers by reliability.",
      },
      { property: "og:title", content: "Rankings — Designs, Buyers, Team, Suppliers" },
      { property: "og:description", content: "Who and what actually earns the house money." },
      { property: "robots", content: "noindex" },
    ],
  }),
  component: ReportsPage,
});

function ReportsPage() {
  const { products, colors, parties, employees, suppliers } = useAdmin();
  const { orders } = useStore();
  const [colorFilter, setColorFilter] = useState("all");
  const [sort, setSort] = useState<"sold" | "price" | "margin">("sold");

  const designs = useMemo(() => {
    return products
      .filter((p) => (colorFilter === "all" ? true : p.color === colorFilter))
      .sort((a, b) => {
        if (sort === "price") return b.pricePerPiece - a.pricePerPiece;
        if (sort === "margin") return marginPct(b) - marginPct(a);
        return b.soldThisMonth - a.soldThisMonth;
      });
  }, [products, colorFilter, sort]);

  const wholesalers = useMemo(() => {
    const map = new Map<
      string,
      {
        business: string;
        city: string;
        orders: number;
        pieces: number;
        value: number;
        last: string;
      }
    >();
    for (const order of orders) {
      const key = order.buyer.business;
      const pieces = order.lines.reduce((a, l) => a + l.pieces, 0);
      const existing = map.get(key);
      if (existing) {
        existing.orders += 1;
        existing.pieces += pieces;
        existing.value += order.total;
        if (order.createdAt > existing.last) existing.last = order.createdAt;
      } else {
        map.set(key, {
          business: key,
          city: order.buyer.city,
          orders: 1,
          pieces,
          value: order.total,
          last: order.createdAt,
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => b.value - a.value);
  }, [orders]);

  const maxSold = Math.max(1, ...products.map((p) => p.soldThisMonth));
  const maxValue = Math.max(1, ...wholesalers.map((w) => w.value));

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="Analysis"
        title="Rankings"
        description="Best sellers, biggest buyers, and the people and suppliers behind them. Everything is computed from live records, not a static report."
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={BarChart3}
          label="Units sold (month)"
          value={String(products.reduce((a, p) => a + p.soldThisMonth, 0))}
          note="all designs"
        />
        <StatCard
          icon={Store}
          label="Wholesalers"
          value={String(wholesalers.length)}
          note="with at least one order"
        />
        <StatCard
          icon={Users}
          label="Team cost"
          value={inrCompact(employees.reduce((a, e) => a + e.salary, 0))}
          note="per month"
        />
        <StatCard
          icon={Building2}
          label="Suppliers"
          value={String(suppliers.length)}
          note="GSTIN registered"
          tone="good"
        />
      </div>

      <Tabs defaultValue="designs">
        <TabsList className="h-auto w-full justify-start gap-1 rounded-sm bg-secondary/60 p-1">
          {(
            [
              ["designs", "Designs"],
              ["buyers", "Wholesalers"],
              ["team", "Team"],
              ["suppliers", "Suppliers"],
            ] as Array<[string, string]>
          ).map(([value, label]) => (
            <TabsTrigger
              key={value}
              value={value}
              className="rounded-sm px-2.5 py-1.5 text-[12px] data-[state=active]:bg-card"
            >
              {label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="designs" className="mt-4">
          <SectionCard
            title="Design ranking"
            description="Sort by units sold, price or margin; filter by palette colour."
            icon={BarChart3}
          >
            <div className="grid gap-2 p-4 sm:grid-cols-2">
              <Select value={colorFilter} onValueChange={setColorFilter}>
                <SelectTrigger className="h-9 rounded-sm text-[12.5px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All colours</SelectItem>
                  {colors.map((c) => (
                    <SelectItem key={c.id} value={c.name}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={sort} onValueChange={(v) => setSort(v as typeof sort)}>
                <SelectTrigger className="h-9 rounded-sm text-[12.5px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sold">Sort: units sold</SelectItem>
                  <SelectItem value="price">Sort: price</SelectItem>
                  <SelectItem value="margin">Sort: margin</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {designs.map((p) => (
              <div
                key={p.id}
                className="grid gap-2 p-4 sm:grid-cols-[1.4fr_1fr_auto] sm:items-center"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-[13px] font-medium">
                    <span>{p.name}</span>
                    {p.tags.includes("best-seller") && (
                      <Badge className="rounded-sm text-[9.5px] uppercase">best seller</Badge>
                    )}
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    {p.code} · {p.color} · landing {inr(landingCost(p))}
                  </p>
                </div>
                <div>
                  <Bar value={p.soldThisMonth} max={maxSold} tone="gold" />
                  <p className="mt-1 text-[10.5px] text-muted-foreground">
                    {p.soldThisMonth} pcs this month · {p.stockPieces} in stock
                  </p>
                </div>
                <div className="text-right">
                  <p className="tabular text-[13px] font-semibold">{inr(p.pricePerPiece)}</p>
                  <p className="tabular text-[10.5px] text-leaf">
                    {marginPct(p).toFixed(1)}% margin
                  </p>
                </div>
              </div>
            ))}
          </SectionCard>
        </TabsContent>

        <TabsContent value="buyers" className="mt-4">
          <SectionCard
            title="Wholesaler ranking"
            description="Ranked by total order value across all orders."
            icon={Store}
          >
            {wholesalers.length === 0 ? (
              <p className="p-4 text-[12.5px] text-muted-foreground">No orders yet.</p>
            ) : (
              wholesalers.map((w) => (
                <div
                  key={w.business}
                  className="grid gap-2 p-4 sm:grid-cols-[1.4fr_1fr_auto] sm:items-center"
                >
                  <div className="min-w-0">
                    <p className="text-[13px] font-medium">{w.business}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {w.city} · {w.orders} order{w.orders === 1 ? "" : "s"} · {w.pieces} pcs · last{" "}
                      {formatDate(w.last)}
                    </p>
                  </div>
                  <Bar value={w.value} max={maxValue} />
                  <p className="tabular text-right text-[13px] font-semibold">{inr(w.value)}</p>
                </div>
              ))
            )}
          </SectionCard>
        </TabsContent>

        <TabsContent value="team" className="mt-4">
          <SectionCard
            title="Team ranking"
            description="Attendance and salary, with the parties each person owns."
            icon={Users}
          >
            {[...employees]
              .sort((a, b) => b.attendance - a.attendance)
              .map((e) => (
                <div
                  key={e.id}
                  className="grid gap-2 p-4 sm:grid-cols-[1.4fr_1fr_auto] sm:items-center"
                >
                  <div className="min-w-0">
                    <p className="text-[13px] font-medium">
                      {e.name}
                      {e.canTakeVideoCalls && (
                        <Badge
                          variant="secondary"
                          className="ml-2 rounded-sm text-[9.5px] uppercase"
                        >
                          video host
                        </Badge>
                      )}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {e.role} · {e.handlesPartyIds.length} part
                      {e.handlesPartyIds.length === 1 ? "y" : "ies"} · joined {formatDate(e.joined)}
                    </p>
                  </div>
                  <div>
                    <Bar value={e.attendance} max={100} />
                    <p className="mt-1 text-[10.5px] text-muted-foreground">
                      {e.attendance}% attendance
                    </p>
                  </div>
                  <p className="tabular text-right text-[13px] font-semibold">{inr(e.salary)}</p>
                </div>
              ))}
          </SectionCard>
        </TabsContent>

        <TabsContent value="suppliers" className="mt-4">
          <SectionCard
            title="Supplier ranking"
            description="Rated suppliers, with the employee who owns the relationship."
            icon={Building2}
          >
            {[...suppliers]
              .sort((a, b) => b.rating - a.rating)
              .map((s) => (
                <div
                  key={s.id}
                  className="grid gap-2 p-4 sm:grid-cols-[1.4fr_1fr_auto] sm:items-center"
                >
                  <div className="min-w-0">
                    <p className="text-[13px] font-medium">{s.companyName || s.name}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {s.materials} · {s.city} · GSTIN {s.gstin || "—"}
                    </p>
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    Handled by {employees.find((e) => e.id === s.contactEmployeeId)?.name ?? "—"}
                  </p>
                  <p className="tabular text-right text-[13px] font-semibold">
                    {s.rating.toFixed(1)}
                  </p>
                </div>
              ))}
            <p className="border-t border-border p-3 text-[11px] text-muted-foreground">
              {parties.length} parties in total · {suppliers.length} suppliers ·{" "}
              {parties.length - suppliers.length} weavers
            </p>
          </SectionCard>
        </TabsContent>
      </Tabs>
    </div>
  );
}
