import { createFileRoute } from "@tanstack/react-router";
import { ClipboardList, Mail, MessageSquare, Package, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { AdminPageHeader, SectionCard, StatCard } from "@/components/admin/controls";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { newRecordId, useAdmin } from "@/lib/backend";
import { totalGstOnPurchaseOrder } from "@/lib/backend/pricing";
import type { Enquiry, PreOrder, PurchaseOrder } from "@/lib/backend/schema";
import { formatDate, inr } from "@/lib/format";

export const Route = createFileRoute("/admin/procurement")({
  head: () => ({
    meta: [
      { title: "Procurement — Supplier POs, Pre-orders, Enquiries" },
      {
        name: "description",
        content:
          "Raise purchase orders to suppliers with GST, track wholesaler pre-orders that are not on the website, answer supplier and wholesaler enquiries, and send cart reminders.",
      },
      { property: "og:title", content: "Procurement — Supplier POs, Pre-orders, Enquiries" },
      { property: "og:description", content: "Buying side of the house, in one desk." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ProcurementPage,
});

const PO_STATUS: PurchaseOrder["status"][] = ["draft", "sent", "received", "cancelled"];
const PRE_STATUS: PreOrder["status"][] = ["new", "quoted", "confirmed", "closed"];
const ENQ_STATUS: Enquiry["status"][] = ["new", "contacted", "converted", "closed"];

function ProcurementPage() {
  const {
    suppliers,
    employees,
    purchaseOrders,
    preOrders,
    enquiries,
    reminders,
    addPurchaseOrder,
    updatePurchaseOrder,
    updatePreOrder,
    updateEnquiry,
    markReminderSent,
  } = useAdmin();

  const [po, setPo] = useState({
    supplierId: suppliers[0]?.id ?? "",
    material: "",
    quantity: 10,
    unit: "kg",
    rate: 0,
    gstPct: 5,
    expectedAt: new Date().toISOString().slice(0, 10),
    employeeId: employees[0]?.id ?? "",
    notes: "",
  });

  const poTotal = po.rate * po.quantity + totalGstOnPurchaseOrder(po.rate, po.quantity, po.gstPct);
  const openPOs = purchaseOrders.filter((p) => p.status === "draft" || p.status === "sent");
  const newEnquiries = enquiries.filter((e) => e.status === "new");
  const pendingReminders = reminders.filter((r) => !r.sent);

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="Buying side"
        title="Procurement & demand"
        description="What we buy from suppliers, what wholesalers ask for before it exists on the site, and who inside the house owns each thread."
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={ClipboardList}
          label="Open POs"
          value={String(openPOs.length)}
          note="draft or sent"
        />
        <StatCard
          icon={Package}
          label="Pre-orders"
          value={String(preOrders.filter((p) => p.status !== "closed").length)}
          note="not on the website"
        />
        <StatCard
          icon={Mail}
          label="New enquiries"
          value={String(newEnquiries.length)}
          note="supplier + wholesaler"
          tone={newEnquiries.length > 0 ? "warn" : "default"}
        />
        <StatCard
          icon={MessageSquare}
          label="Cart reminders"
          value={String(pendingReminders.length)}
          note="queued to send"
        />
      </div>

      <Tabs defaultValue="po">
        <TabsList className="h-auto w-full justify-start gap-1 rounded-sm bg-secondary/60 p-1">
          {(
            [
              ["po", `Purchase orders (${purchaseOrders.length})`],
              ["pre", `Pre-orders (${preOrders.length})`],
              ["enq", `Enquiries (${enquiries.length})`],
              ["rem", `Cart reminders (${pendingReminders.length})`],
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

        <TabsContent value="po" className="mt-4 space-y-5">
          <SectionCard
            title="Raise a purchase order"
            description="GST is computed on rate × quantity at the supplier's slab."
            icon={Plus}
          >
            <div className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
              <Field label="Supplier">
                <Select
                  value={po.supplierId}
                  onValueChange={(v) => setPo({ ...po, supplierId: v })}
                >
                  <SelectTrigger className="h-9 rounded-sm">
                    <SelectValue placeholder="Choose" />
                  </SelectTrigger>
                  <SelectContent>
                    {suppliers.map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.companyName || s.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Material">
                <Input
                  value={po.material}
                  onChange={(e) => setPo({ ...po, material: e.target.value })}
                  placeholder="Tested gold zari"
                  className="h-9 rounded-sm"
                />
              </Field>
              <Field label="Quantity">
                <Input
                  type="number"
                  value={po.quantity}
                  onChange={(e) => setPo({ ...po, quantity: Number(e.target.value) || 0 })}
                  className="tabular h-9 rounded-sm"
                />
              </Field>
              <Field label="Unit">
                <Input
                  value={po.unit}
                  onChange={(e) => setPo({ ...po, unit: e.target.value })}
                  className="h-9 rounded-sm"
                />
              </Field>
              <Field label="Rate / unit">
                <Input
                  type="number"
                  value={po.rate}
                  onChange={(e) => setPo({ ...po, rate: Number(e.target.value) || 0 })}
                  className="tabular h-9 rounded-sm"
                />
              </Field>
              <Field label="GST %">
                <Input
                  type="number"
                  value={po.gstPct}
                  onChange={(e) => setPo({ ...po, gstPct: Number(e.target.value) || 0 })}
                  className="tabular h-9 rounded-sm"
                />
              </Field>
              <Field label="Expected">
                <Input
                  type="date"
                  value={po.expectedAt}
                  onChange={(e) => setPo({ ...po, expectedAt: e.target.value })}
                  className="h-9 rounded-sm"
                />
              </Field>
              <Field label="Ordered by">
                <Select
                  value={po.employeeId}
                  onValueChange={(v) => setPo({ ...po, employeeId: v })}
                >
                  <SelectTrigger className="h-9 rounded-sm">
                    <SelectValue placeholder="Choose" />
                  </SelectTrigger>
                  <SelectContent>
                    {employees.map((e) => (
                      <SelectItem key={e.id} value={e.id}>
                        {e.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border p-4">
              <p className="text-[12px] text-muted-foreground">
                Order value incl. GST{" "}
                <span className="tabular font-semibold text-foreground">{inr(poTotal)}</span>
              </p>
              <Button
                className="rounded-sm"
                onClick={() => {
                  if (!po.material.trim() || po.rate <= 0) {
                    toast.error("Add a material and a rate first");
                    return;
                  }
                  addPurchaseOrder({
                    id: newRecordId("po"),
                    supplierId: po.supplierId,
                    material: po.material,
                    quantity: po.quantity,
                    unit: po.unit,
                    rate: po.rate,
                    gstPct: po.gstPct,
                    expectedAt: po.expectedAt,
                    status: "draft",
                    employeeId: po.employeeId,
                    notes: po.notes,
                  });
                  setPo({ ...po, material: "", rate: 0, quantity: 10 });
                  toast.success("Purchase order raised");
                }}
              >
                <Plus className="size-4" /> Raise PO
              </Button>
            </div>
          </SectionCard>

          <SectionCard
            title="Purchase orders"
            description="Status moves draft → sent → received."
            icon={ClipboardList}
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] text-left text-[12.5px]">
                <thead className="bg-secondary/50 text-[10.5px] uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th className="px-4 py-2.5 font-semibold">PO</th>
                    <th className="px-4 py-2.5 font-semibold">Supplier</th>
                    <th className="px-4 py-2.5 font-semibold">Material</th>
                    <th className="px-4 py-2.5 text-right font-semibold">Qty</th>
                    <th className="px-4 py-2.5 text-right font-semibold">Value</th>
                    <th className="px-4 py-2.5 font-semibold">Expected</th>
                    <th className="px-4 py-2.5 font-semibold">By</th>
                    <th className="px-4 py-2.5 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {purchaseOrders.map((order) => {
                    const supplier = suppliers.find((s) => s.id === order.supplierId);
                    const value =
                      order.rate * order.quantity +
                      totalGstOnPurchaseOrder(order.rate, order.quantity, order.gstPct);
                    return (
                      <tr key={order.id} className="hover:bg-secondary/30">
                        <td className="px-4 py-2.5 font-mono text-[11px]">{order.id}</td>
                        <td className="px-4 py-2.5">
                          {supplier?.companyName || supplier?.name || "—"}
                        </td>
                        <td className="px-4 py-2.5 text-muted-foreground">{order.material}</td>
                        <td className="tabular px-4 py-2.5 text-right">
                          {order.quantity} {order.unit}
                        </td>
                        <td className="tabular px-4 py-2.5 text-right">{inr(value)}</td>
                        <td className="px-4 py-2.5 text-muted-foreground">
                          {formatDate(order.expectedAt)}
                        </td>
                        <td className="px-4 py-2.5 text-muted-foreground">
                          {employees.find((e) => e.id === order.employeeId)?.name ?? "—"}
                        </td>
                        <td className="px-4 py-2.5">
                          <Select
                            value={order.status}
                            onValueChange={(v) =>
                              updatePurchaseOrder(order.id, {
                                status: v as PurchaseOrder["status"],
                              })
                            }
                          >
                            <SelectTrigger className="h-8 w-[120px] rounded-sm text-[11.5px]">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {PO_STATUS.map((s) => (
                                <SelectItem key={s} value={s}>
                                  {s}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </SectionCard>
        </TabsContent>

        <TabsContent value="pre" className="mt-4">
          <SectionCard
            title="Wholesaler pre-orders"
            description="Requirements buyers ask for that are not in the catalogue yet."
            icon={Package}
          >
            {preOrders.length === 0 ? (
              <p className="p-4 text-[12.5px] text-muted-foreground">No pre-orders yet.</p>
            ) : (
              preOrders.map((order) => (
                <div
                  key={order.id}
                  className="grid gap-2 p-4 sm:grid-cols-[1.4fr_1fr_1fr_auto] sm:items-center"
                >
                  <div className="min-w-0">
                    <p className="text-[13px] font-medium">{order.business}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {order.contact} · {order.phone}
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      {order.pieces} pcs · {inr(order.budgetPerPiece)}/pc · {order.colors} · needed{" "}
                      {formatDate(order.neededBy)}
                    </p>
                  </div>
                  <Select
                    value={order.employeeId || "none"}
                    onValueChange={(v) =>
                      updatePreOrder(order.id, { employeeId: v === "none" ? "" : v })
                    }
                  >
                    <SelectTrigger className="h-8 rounded-sm text-[11.5px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Unassigned</SelectItem>
                      {employees.map((e) => (
                        <SelectItem key={e.id} value={e.id}>
                          {e.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select
                    value={order.status}
                    onValueChange={(v) =>
                      updatePreOrder(order.id, { status: v as PreOrder["status"] })
                    }
                  >
                    <SelectTrigger className="h-8 rounded-sm text-[11.5px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PRE_STATUS.map((s) => (
                        <SelectItem key={s} value={s}>
                          {s}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Badge variant="secondary" className="rounded-sm text-[10px] uppercase">
                    {order.status}
                  </Badge>
                </div>
              ))
            )}
          </SectionCard>
        </TabsContent>

        <TabsContent value="enq" className="mt-4">
          <SectionCard
            title="Enquiries"
            description="Supplier offers and wholesaler enquiries, routed to an owner."
            icon={Mail}
          >
            {enquiries.length === 0 ? (
              <p className="p-4 text-[12.5px] text-muted-foreground">No enquiries yet.</p>
            ) : (
              enquiries.map((enquiry) => (
                <div
                  key={enquiry.id}
                  className="grid gap-2 p-4 sm:grid-cols-[1.4fr_1fr_1fr_auto] sm:items-center"
                >
                  <div className="min-w-0">
                    <p className="text-[13px] font-medium">
                      {enquiry.company || enquiry.name}
                      <span className="ml-2 rounded-sm bg-secondary px-1.5 py-0.5 text-[10px] uppercase text-muted-foreground">
                        {enquiry.type}
                      </span>
                    </p>
                    <p className="line-clamp-2 text-[11px] text-muted-foreground">
                      {enquiry.message}
                    </p>
                    <p className="text-[10.5px] text-muted-foreground">
                      {enquiry.phone} · {formatDate(enquiry.createdAt)}
                    </p>
                  </div>
                  <Select
                    value={enquiry.employeeId || "none"}
                    onValueChange={(v) =>
                      updateEnquiry(enquiry.id, { employeeId: v === "none" ? "" : v })
                    }
                  >
                    <SelectTrigger className="h-8 rounded-sm text-[11.5px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Unassigned</SelectItem>
                      {employees.map((e) => (
                        <SelectItem key={e.id} value={e.id}>
                          {e.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select
                    value={enquiry.status}
                    onValueChange={(v) =>
                      updateEnquiry(enquiry.id, { status: v as Enquiry["status"] })
                    }
                  >
                    <SelectTrigger className="h-8 rounded-sm text-[11.5px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ENQ_STATUS.map((s) => (
                        <SelectItem key={s} value={s}>
                          {s}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Badge variant="secondary" className="rounded-sm text-[10px] uppercase">
                    {enquiry.status}
                  </Badge>
                </div>
              ))
            )}
          </SectionCard>
        </TabsContent>

        <TabsContent value="rem" className="mt-4">
          <SectionCard
            title="Cart reminders"
            description="Buyers who configured a bulk cart and left. Sending marks the reminder done."
            icon={MessageSquare}
          >
            {reminders.length === 0 ? (
              <p className="p-4 text-[12.5px] text-muted-foreground">No reminders queued.</p>
            ) : (
              reminders.map((reminder) => (
                <div key={reminder.id} className="flex flex-wrap items-center gap-3 p-4">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12.5px] font-medium">{reminder.contact}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {reminder.channel} · {reminder.pieces} pcs · {inr(reminder.value)} ·{" "}
                      {formatDate(reminder.createdAt)}
                    </p>
                  </div>
                  {reminder.sent ? (
                    <Badge variant="secondary" className="rounded-sm text-[10px] uppercase">
                      sent
                    </Badge>
                  ) : (
                    <Button
                      variant="outline"
                      className="rounded-sm"
                      onClick={() => {
                        markReminderSent(reminder.id);
                        toast.success(`Reminder sent by ${reminder.channel}`);
                      }}
                    >
                      Send {reminder.channel}
                    </Button>
                  )}
                </div>
              ))
            )}
          </SectionCard>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <Label className="text-[11px] uppercase tracking-wide text-muted-foreground">{label}</Label>
      <div className="mt-1.5">{children}</div>
    </div>
  );
}
