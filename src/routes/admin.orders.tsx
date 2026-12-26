import { createFileRoute, Link } from "@tanstack/react-router";
import { BadgeIndianRupee, Package, ShieldCheck, Truck, Video } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { AdminPageHeader, SectionCard, StatCard } from "@/components/admin/controls";
import { StatusBadge } from "@/components/order-status";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAdmin } from "@/lib/backend";
import { formatDate, inr } from "@/lib/format";
import { ORDER_STEPS, useStore, type OrderStatus } from "@/lib/store";

export const Route = createFileRoute("/admin/orders")({
  head: () => ({
    meta: [
      { title: "Order Desk — Payments, Slots, Packing, Dispatch" },
      {
        name: "description",
        content:
          "Track every wholesale order: payment and advance, viewing slot host, packing video, dispatch and the shared tracking link.",
      },
      { property: "og:title", content: "Order Desk — Payments, Slots, Packing, Dispatch" },
      { property: "og:description", content: "One desk from confirmation to delivery." },
      { property: "robots", content: "noindex" },
    ],
  }),
  component: OrderDesk,
});

function OrderDesk() {
  const { orders, updateOrder, setPackaging } = useStore();
  const { videoEmployees, employees, settings } = useAdmin();
  const [statusFilter, setStatusFilter] = useState<"all" | OrderStatus>("all");

  const rows = useMemo(
    () => (statusFilter === "all" ? orders : orders.filter((o) => o.status === statusFilter)),
    [orders, statusFilter],
  );

  const awaitingPayment = orders.filter((o) => o.payment.status === "pending");
  const unassigned = orders.filter((o) => o.slot && !o.assignedEmployeeId);
  const packing = orders.filter((o) => o.status === "packing" || o.status === "packed");
  const inTransit = orders.filter((o) => o.status === "shipped");

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="Operations"
        title="Order desk"
        description="Every order the storefront creates lands here. Advance rule, slot host, packing choice and dispatch are all set from this table."
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={BadgeIndianRupee}
          label="Awaiting payment"
          value={String(awaitingPayment.length)}
          note={`${settings.advanceRequiredPct}% advance rule`}
          tone={awaitingPayment.length > 0 ? "warn" : "default"}
        />
        <StatCard
          icon={Video}
          label="Slots unassigned"
          value={String(unassigned.length)}
          note="need a video host"
          tone={unassigned.length > 0 ? "warn" : "default"}
        />
        <StatCard
          icon={Package}
          label="In packing"
          value={String(packing.length)}
          note="video or standard"
        />
        <StatCard
          icon={Truck}
          label="In transit"
          value={String(inTransit.length)}
          note="tracking shared"
          tone="good"
        />
      </div>

      <SectionCard
        title="All orders"
        description="Change status, assign the host, record payment or dispatch in place."
        icon={ShieldCheck}
      >
        <div className="flex flex-wrap items-center gap-2 p-4">
          <Select
            value={statusFilter}
            onValueChange={(v) => setStatusFilter(v as typeof statusFilter)}
          >
            <SelectTrigger className="h-9 w-[170px] rounded-sm text-[12.5px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {ORDER_STEPS.map((s) => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-[11.5px] text-muted-foreground">
            {rows.length} order{rows.length === 1 ? "" : "s"} shown
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1080px] text-left text-[12.5px]">
            <thead className="bg-secondary/50 text-[10.5px] uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Order</th>
                <th className="px-4 py-2.5 font-semibold">Buyer</th>
                <th className="px-4 py-2.5 text-right font-semibold">Pieces</th>
                <th className="px-4 py-2.5 text-right font-semibold">Value</th>
                <th className="px-4 py-2.5 font-semibold">Payment</th>
                <th className="px-4 py-2.5 font-semibold">Slot host</th>
                <th className="px-4 py-2.5 font-semibold">Packing</th>
                <th className="px-4 py-2.5 font-semibold">Status</th>
                <th className="px-4 py-2.5 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((order, index) => (
                <tr key={`${order.id}-${index}`} className="hover:bg-secondary/30">
                  <td className="px-4 py-2.5">
                    <Link
                      to="/orders/$orderId"
                      params={{ orderId: order.id }}
                      className="font-medium text-primary hover:underline"
                    >
                      {order.id}
                    </Link>
                    <p className="text-[10.5px] text-muted-foreground">
                      {formatDate(order.createdAt)}
                    </p>
                  </td>
                  <td className="px-4 py-2.5">
                    <p className="font-medium">{order.buyer.business}</p>
                    <p className="text-[10.5px] text-muted-foreground">
                      {order.buyer.city} · {order.buyer.gst ? "GST buyer" : "no GSTIN"}
                    </p>
                  </td>
                  <td className="tabular px-4 py-2.5 text-right">
                    {order.lines.reduce((a, l) => a + l.pieces, 0)}
                  </td>
                  <td className="tabular px-4 py-2.5 text-right font-medium">{inr(order.total)}</td>
                  <td className="px-4 py-2.5">
                    <Badge
                      variant={order.payment.status === "paid" ? "default" : "outline"}
                      className="rounded-sm text-[10px] uppercase"
                    >
                      {order.payment.status}
                    </Badge>
                    <p className="mt-0.5 text-[10.5px] text-muted-foreground">
                      advance {inr(order.advance ?? 0)}
                    </p>
                  </td>
                  <td className="px-4 py-2.5">
                    <Select
                      value={order.assignedEmployeeId ?? "none"}
                      onValueChange={(v) =>
                        updateOrder(order.id, { assignedEmployeeId: v === "none" ? null : v })
                      }
                    >
                      <SelectTrigger className="h-8 w-[150px] rounded-sm text-[11.5px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Unassigned</SelectItem>
                        {videoEmployees.map((e) => (
                          <SelectItem key={e.id} value={e.id}>
                            {e.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </td>
                  <td className="px-4 py-2.5">
                    {order.packaging ? (
                      <Badge variant="secondary" className="rounded-sm text-[10px] uppercase">
                        {order.packaging === "video" ? "with video" : "standard"}
                      </Badge>
                    ) : settings.videoPackingEnabled ? (
                      <div className="flex gap-1">
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 rounded-sm px-2 text-[11px]"
                          onClick={() => {
                            setPackaging(order.id, "video");
                            toast.success("Packing with video started");
                          }}
                        >
                          Video
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 rounded-sm px-2 text-[11px]"
                          onClick={() => {
                            setPackaging(order.id, "plain");
                            toast.success("Standard packing started");
                          }}
                        >
                          Plain
                        </Button>
                      </div>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </td>
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-1.5">
                      <StatusBadge status={order.status} />
                      <Select
                        value={order.status}
                        onValueChange={(v) =>
                          updateOrder(order.id, {
                            status: v as OrderStatus,
                            events: [
                              ...order.events,
                              { label: `Status set to ${v}`, at: new Date().toISOString() },
                            ],
                          })
                        }
                      >
                        <SelectTrigger className="h-7 w-[110px] rounded-sm text-[11px]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {ORDER_STEPS.map((s) => (
                            <SelectItem key={s} value={s}>
                              {s}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    {order.payment.status === "pending" ? (
                      <Button
                        size="sm"
                        className="h-7 rounded-sm px-2 text-[11px]"
                        onClick={() => {
                          updateOrder(order.id, {
                            payment: {
                              ...order.payment,
                              status: "paid",
                              paidAt: new Date().toISOString(),
                            },
                            advance: order.total,
                            events: [
                              ...order.events,
                              {
                                label: "Payment recorded at the desk",
                                at: new Date().toISOString(),
                              },
                            ],
                          });
                          toast.success("Payment recorded");
                        }}
                      >
                        Mark paid
                      </Button>
                    ) : order.status !== "shipped" && order.status !== "delivered" ? (
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 rounded-sm px-2 text-[11px]"
                        onClick={() => {
                          const awb = `D${Math.floor(1000000000 + Math.random() * 8999999999)}`;
                          updateOrder(order.id, {
                            status: "shipped",
                            tracking: {
                              courier: "DTDC Surface",
                              awb,
                              eta: new Date(Date.now() + 3 * 86400000).toISOString(),
                            },
                            events: [
                              ...order.events,
                              {
                                label: "Shipped · DTDC",
                                at: new Date().toISOString(),
                                note: `AWB ${awb}`,
                              },
                            ],
                          });
                          toast.success("Dispatched", { description: `AWB ${awb}` });
                        }}
                      >
                        Dispatch
                      </Button>
                    ) : (
                      <span className="text-[11px] text-muted-foreground">
                        {order.tracking?.awb ?? "—"}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="border-t border-border p-3 text-[11px] text-muted-foreground">
          {employees.length} team members · {videoEmployees.length} can host video calls. Dispatch
          generates an AWB and shares the tracking link with the buyer automatically.
        </p>
      </SectionCard>
    </div>
  );
}
