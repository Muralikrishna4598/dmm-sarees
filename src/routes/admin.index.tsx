import { createFileRoute, Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowRight,
  BadgeIndianRupee,
  Boxes,
  CalendarClock,
  IndianRupee,
  Mail,
  Package,
  Percent,
  TrendingUp,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { AdminPageHeader, Bar, SectionCard, StatCard } from "@/components/admin/controls";
import { StatusBadge } from "@/components/order-status";
import { Badge } from "@/components/ui/badge";
import { useAdmin } from "@/lib/backend";
import { averageMarginPct, landingCost, marginPct, stockValue } from "@/lib/backend/pricing";
import { formatDate, inr, inrCompact } from "@/lib/format";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/admin/")({
  head: () => ({
    meta: [
      { title: "Control Room Overview — Loom House" },
      {
        name: "description",
        content:
          "Revenue, margin, stock value, open orders, enquiries and configuration alerts for the wholesale saree house.",
      },
      { property: "og:title", content: "Control Room Overview — Loom House" },
      { property: "og:description", content: "One screen for revenue, margin, stock and alerts." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminOverview,
});

function AdminOverview() {
  const { orders } = useStore();
  const {
    settings,
    products,
    parties,
    employees,
    enquiries,
    preOrders,
    reminders,
    purchaseOrders,
    suppliers,
    weavers,
  } = useAdmin();

  const revenue = orders.reduce((a, o) => a + o.total, 0);
  const pieces = orders.reduce((a, o) => a + o.lines.reduce((b, l) => b + l.pieces, 0), 0);
  const open = orders.filter((o) => o.status !== "delivered");
  const awaitingPayment = orders.filter((o) => o.payment.status === "pending");
  const lowStock = products.filter((p) => p.active && p.stockPieces < 40);
  const unassignedSlots = orders.filter((o) => o.slot && !o.assignedEmployeeId);
  const newEnquiries = enquiries.filter((e) => e.status === "new");
  const openPreOrders = preOrders.filter((p) => p.status === "new" || p.status === "quoted");
  const pendingReminders = reminders.filter((r) => !r.sent);
  const openPOs = purchaseOrders.filter((p) => p.status === "draft" || p.status === "sent");
  const thinnest = [...products].sort((a, b) => marginPct(a) - marginPct(b))[0];

  // Order value by month, last six months (oldest first).
  const monthly = Array.from({ length: 6 }, (_, index) => {
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth() - (5 - index));
    return {
      key: `${date.getFullYear()}-${date.getMonth()}`,
      label: date.toLocaleString("en-IN", { month: "short" }),
      value: 0,
      pieces: 0,
    };
  });
  for (const order of orders) {
    const created = new Date(order.createdAt);
    if (Number.isNaN(created.getTime())) continue;
    const bucket = monthly.find((m) => m.key === `${created.getFullYear()}-${created.getMonth()}`);
    if (!bucket) continue;
    bucket.value += order.total;
    bucket.pieces += order.lines.reduce((a, l) => a + l.pieces, 0);
  }

  // Pipeline: whatever statuses actually exist, counted.
  const pipeline = Object.entries(
    orders.reduce<Record<string, number>>((acc, order) => {
      acc[order.status] = (acc[order.status] ?? 0) + 1;
      return acc;
    }, {}),
  ).sort((a, b) => b[1] - a[1]);
  const pipelineMax = pipeline.reduce((a, [, count]) => Math.max(a, count), 0);

  const alerts = [
    {
      show: lowStock.length > 0,
      icon: Boxes,
      title: `${lowStock.length} design${lowStock.length === 1 ? "" : "s"} below 40 pieces`,
      body: lowStock.map((p) => `${p.code} · ${p.name}`).join(" · "),
      to: "/admin/products" as const,
      cta: "Open inventory",
    },
    {
      show: awaitingPayment.length > 0,
      icon: BadgeIndianRupee,
      title: `${awaitingPayment.length} order${awaitingPayment.length === 1 ? "" : "s"} awaiting payment`,
      body: `Advance rule: ${settings.advanceRequiredPct}% before packing starts.`,
      to: "/admin/orders" as const,
      cta: "Open order desk",
    },
    {
      show: unassignedSlots.length > 0,
      icon: CalendarClock,
      title: `${unassignedSlots.length} viewing slot${unassignedSlots.length === 1 ? "" : "s"} without a host`,
      body: "Assign a team member who can take video calls.",
      to: "/admin/orders" as const,
      cta: "Assign hosts",
    },
    {
      show: newEnquiries.length > 0,
      icon: Mail,
      title: `${newEnquiries.length} new enquir${newEnquiries.length === 1 ? "y" : "ies"}`,
      body: "Wholesaler and supplier enquiries waiting for a first reply.",
      to: "/admin/procurement" as const,
      cta: "Open enquiries",
    },
  ].filter((a) => a.show);

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="Control room"
        title="House overview"
        description="Everything below is live configuration — the storefront reads these values, it never hardcodes them."
        actions={
          <>
            <Link
              to="/admin/settings"
              className="inline-flex items-center gap-1.5 rounded-sm border border-border bg-card px-3 py-2 text-[12.5px] font-medium transition-colors hover:bg-secondary"
            >
              Store settings
            </Link>
            <Link
              to="/admin/products"
              className="inline-flex items-center gap-1.5 rounded-sm bg-primary px-3 py-2 text-[12.5px] font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Add a design <ArrowRight className="size-3.5" />
            </Link>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={IndianRupee}
          label="Order value"
          value={inr(revenue)}
          note={`${orders.length} orders · ${pieces} pieces`}
        />
        <StatCard
          icon={Percent}
          label="Average margin"
          value={`${averageMarginPct(products).toFixed(1)}%`}
          note="selling price vs landing cost"
          tone="good"
        />
        <StatCard
          icon={Boxes}
          label="Stock at cost"
          value={inrCompact(stockValue(products))}
          note={`${products.reduce((a, p) => a + p.stockPieces, 0)} pieces on the shelf`}
        />
        <StatCard
          icon={Package}
          label="Open orders"
          value={String(open.length)}
          note={`${openPOs.length} supplier POs open`}
          tone={open.length > 0 ? "warn" : "default"}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.5fr_1fr] xl:items-start">
        <section className="rounded-sm border border-border bg-card">
          <div className="flex flex-wrap items-start justify-between gap-2 border-b border-border p-4">
            <div>
              <div className="flex items-center gap-2">
                <TrendingUp className="size-4 text-clay" />
                <h2 className="font-display text-[17px]">Order value, last six months</h2>
              </div>
              <p className="mt-1 text-[11.5px] text-muted-foreground">
                {inr(monthly.reduce((a, m) => a + m.value, 0))} booked ·{" "}
                {monthly.reduce((a, m) => a + m.pieces, 0)} pieces
              </p>
            </div>
            <Badge variant="secondary" className="rounded-sm text-[9.5px] uppercase">
              {settings.gstEnabled ? `GST ${settings.gstRatePct}%` : "No GST"}
            </Badge>
          </div>
          <div className="h-[230px] w-full p-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthly} margin={{ top: 10, right: 12, bottom: 0, left: -16 }}>
                <defs>
                  <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-chart-1)" stopOpacity={0.32} />
                    <stop offset="100%" stopColor="var(--color-chart-1)" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--color-border)"
                  vertical={false}
                />
                <XAxis
                  dataKey="label"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 10, fill: "var(--color-muted-foreground)" }}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={56}
                  tick={{ fontSize: 10, fill: "var(--color-muted-foreground)" }}
                  tickFormatter={(value: number) => inrCompact(value)}
                />
                <Tooltip
                  contentStyle={{
                    background: "var(--color-popover)",
                    border: "1px solid var(--color-border)",
                    borderRadius: 2,
                    fontSize: 12,
                    color: "var(--color-popover-foreground)",
                  }}
                  formatter={(value) => [inr(Number(value)), "Order value"]}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="var(--color-chart-1)"
                  strokeWidth={1.6}
                  fill="url(#revenueFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <SectionCard
          title="Order pipeline"
          description="Where every order currently sits."
          icon={Package}
        >
          {pipeline.length === 0 ? (
            <p className="p-4 text-[12.5px] text-muted-foreground">No orders yet.</p>
          ) : (
            pipeline.map(([status, count]) => (
              <div key={status} className="p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <StatusBadge status={status as never} />
                  <span className="tabular text-[12px] font-medium">{count}</span>
                </div>
                <div className="mt-2">
                  <Bar value={count} max={pipelineMax} />
                </div>
              </div>
            ))
          )}
        </SectionCard>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.35fr_1fr] xl:items-start">
        <SectionCard
          title="Needs a decision"
          description="Live alerts computed from inventory, orders and enquiries."
          icon={AlertTriangle}
        >
          {alerts.length === 0 ? (
            <p className="p-4 text-[12.5px] text-muted-foreground">
              Nothing pending. Stock, payments, slots and enquiries are all clear.
            </p>
          ) : (
            alerts.map((alert) => (
              <div key={alert.title} className="flex items-start gap-3 p-4">
                <alert.icon className="mt-0.5 size-4 shrink-0 text-destructive" />
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-medium">{alert.title}</p>
                  <p className="mt-0.5 line-clamp-2 text-[11.5px] text-muted-foreground">
                    {alert.body}
                  </p>
                </div>
                <Link
                  to={alert.to}
                  className="shrink-0 text-[11.5px] font-medium text-primary hover:underline"
                >
                  {alert.cta}
                </Link>
              </div>
            ))
          )}
        </SectionCard>

        <SectionCard
          title="Live configuration"
          description="What the storefront is currently enforcing."
          icon={TrendingUp}
        >
          <div className="grid grid-cols-2 gap-px bg-border">
            {[
              [
                "Buy modes",
                [settings.allowPieces && "Pieces", settings.allowBundles && "Bundles"]
                  .filter(Boolean)
                  .join(" + ") || "None",
              ],
              ["Order minimum", `${settings.minOrderPieces} pieces`],
              [
                "GST",
                settings.gstEnabled
                  ? `${settings.gstRatePct}% ${settings.pricesIncludeGst ? "inclusive" : "extra"}`
                  : "Disabled",
              ],
              ["Advance", `${settings.advanceRequiredPct}%`],
              ["COD", settings.codEnabled ? `Up to ${inrCompact(settings.codMaxValue)}` : "Off"],
              ["Packing video", settings.videoPackingEnabled ? "Offered" : "Hidden"],
              [
                "Viewing",
                [settings.slotVideoEnabled && "Video", settings.slotVisitEnabled && "Visit"]
                  .filter(Boolean)
                  .join(" + ") || "None",
              ],
              ["Social feed", settings.socialFeedEnabled ? "On" : "Off"],
            ].map(([k, v]) => (
              <div key={k} className="bg-card p-3">
                <p className="text-[10px] tracking-wide text-muted-foreground uppercase">{k}</p>
                <p className="mt-0.5 text-[12.5px] font-medium">{v}</p>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between gap-2 p-3">
            <p className="text-[11px] text-muted-foreground">
              {parties.length} parties · {employees.length} employees · {suppliers.length} suppliers
              · {weavers.length} weavers
            </p>
            <Link to="/admin/settings" className="text-[11.5px] font-medium text-primary">
              Change
            </Link>
          </div>
        </SectionCard>
      </div>

      <SectionCard
        title="Recent orders"
        description="Pieces, packing choice and payment state."
        icon={Package}
      >
        {orders.length === 0 ? (
          <p className="p-4 text-[12.5px] text-muted-foreground">No orders yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-[12.5px]">
              <thead className="bg-secondary/50 text-[10.5px] tracking-wide text-muted-foreground uppercase">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Order</th>
                  <th className="px-4 py-2.5 font-semibold">Buyer</th>
                  <th className="px-4 py-2.5 font-semibold">Pieces</th>
                  <th className="px-4 py-2.5 font-semibold">Packing</th>
                  <th className="px-4 py-2.5 font-semibold">Status</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {orders.slice(0, 6).map((o, index) => (
                  <tr key={`${o.id}-${index}`} className="hover:bg-secondary/30">
                    <td className="px-4 py-2.5">
                      <Link
                        to="/orders/$orderId"
                        params={{ orderId: o.id }}
                        className="font-medium text-primary hover:underline"
                      >
                        {o.id}
                      </Link>
                      <p className="text-[10.5px] text-muted-foreground">
                        {formatDate(o.createdAt)}
                      </p>
                    </td>
                    <td className="px-4 py-2.5">
                      <p className="font-medium">{o.buyer.business}</p>
                      <p className="text-[10.5px] text-muted-foreground">{o.buyer.city}</p>
                    </td>
                    <td className="tabular px-4 py-2.5">
                      {o.lines.reduce((a, l) => a + l.pieces, 0)}
                    </td>
                    <td className="px-4 py-2.5 text-muted-foreground">
                      {o.packaging === "video"
                        ? "With video"
                        : o.packaging === "plain"
                          ? "Standard"
                          : "—"}
                    </td>
                    <td className="px-4 py-2.5">
                      <StatusBadge status={o.status} />
                    </td>
                    <td className="tabular px-4 py-2.5 text-right font-medium">{inr(o.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>

      <div className="grid gap-4 xl:grid-cols-2">
        <SectionCard
          title="Pre-orders & enquiries"
          description="Requirements that are not on the website yet."
          icon={Mail}
        >
          {openPreOrders.length === 0 && newEnquiries.length === 0 ? (
            <p className="p-4 text-[12.5px] text-muted-foreground">Nothing new.</p>
          ) : (
            <>
              {openPreOrders.map((p) => (
                <div key={p.id} className="flex items-start justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <p className="text-[13px] font-medium">{p.business}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {p.pieces} pcs · {inr(p.budgetPerPiece)}/pc · needed {formatDate(p.neededBy)}
                    </p>
                  </div>
                  <Badge variant="secondary" className="shrink-0 rounded-sm text-[10px] uppercase">
                    {p.status}
                  </Badge>
                </div>
              ))}
              {newEnquiries.map((e) => (
                <div key={e.id} className="flex items-start justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <p className="text-[13px] font-medium">{e.company || e.name}</p>
                    <p className="line-clamp-1 text-[11px] text-muted-foreground">{e.message}</p>
                  </div>
                  <Badge variant="secondary" className="shrink-0 rounded-sm text-[10px] uppercase">
                    {e.type}
                  </Badge>
                </div>
              ))}
            </>
          )}
        </SectionCard>

        <SectionCard
          title="Cart reminders queued"
          description="Buyers who left a bulk cart and asked to be nudged."
          icon={Mail}
        >
          {pendingReminders.length === 0 ? (
            <p className="p-4 text-[12.5px] text-muted-foreground">No reminders queued.</p>
          ) : (
            pendingReminders.map((r) => (
              <div key={r.id} className="flex items-center justify-between gap-3 p-4">
                <div className="min-w-0">
                  <p className="truncate text-[12.5px] font-medium">{r.contact}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {r.channel} · {r.pieces} pcs · {inr(r.value)}
                  </p>
                </div>
                <Link
                  to="/admin/procurement"
                  className="shrink-0 text-[11.5px] font-medium text-primary"
                >
                  Send
                </Link>
              </div>
            ))
          )}
        </SectionCard>
      </div>

      <p className="text-[11px] leading-relaxed text-muted-foreground">
        Margin is computed per design as (selling price − landing cost) ÷ selling price. Landing
        cost is bare cost + freight + other per piece. Average margin across {products.length}{" "}
        designs: {averageMarginPct(products).toFixed(1)}%.
        {thinnest && (
          <>
            {" "}
            Thinnest line: {thinnest.name} at {marginPct(thinnest).toFixed(1)}% (
            {inr(landingCost(thinnest))} landing cost).
          </>
        )}
      </p>
    </div>
  );
}
