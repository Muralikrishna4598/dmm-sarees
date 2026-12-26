import { createFileRoute } from "@tanstack/react-router";
import {
  Building2,
  CheckCircle2,
  CreditCard,
  IndianRupee,
  Layers,
  Plus,
  Power,
  Settings2,
  Trash2,
  Users,
} from "lucide-react";
import { useState } from "react";

import {
  AdminPageHeader,
  SectionCard,
  StatCard,
  TextRow,
  ToggleRow,
} from "@/components/admin/controls";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useStaffAuth } from "@/lib/backend/auth";
import { useAdmin, type NewCompanyInput } from "@/lib/backend";
import type { Company, CompanyPlanId, CompanyStatus } from "@/lib/backend/schema";
import { formatDate, inr, inrCompact } from "@/lib/format";

export const Route = createFileRoute("/admin/platform")({
  head: () => ({
    meta: [
      { title: "Platform — Companies & Plans | Loom House" },
      {
        name: "description",
        content:
          "Super admin console: open company stores, assign the store admin, track licences and payments, and set the defaults every new house starts from.",
      },
      { property: "og:title", content: "Platform — Companies & Plans" },
      { property: "og:description", content: "Every house on the platform, in one ledger." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: PlatformConsole,
});

const STATUS_TONE: Record<CompanyStatus, string> = {
  active: "bg-primary text-primary-foreground",
  trial: "bg-secondary text-secondary-foreground",
  suspended: "bg-destructive/10 text-destructive",
};

const EMPTY_FORM: NewCompanyInput = {
  name: "",
  adminName: "",
  adminEmail: "",
  adminPhone: "",
  city: "",
  state: "Andhra Pradesh",
  gstin: "",
  planId: "starter",
  status: "trial",
  notes: "",
};

function PlatformConsole() {
  const { isSuperAdmin } = useStaffAuth();
  const {
    platform,
    activeCompany,
    switchCompany,
    createCompany,
    updateCompany,
    removeCompany,
    recordCompanyPayment,
    updatePlan,
    updatePlatformSettings,
  } = useAdmin();

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<NewCompanyInput>(EMPTY_FORM);
  const [payFor, setPayFor] = useState<Company | null>(null);
  const [payAmount, setPayAmount] = useState("");

  const companies = platform.companies;
  const active = companies.filter((c) => c.status === "active").length;
  const mrr = companies
    .filter((c) => c.status !== "suspended")
    .reduce((sum, c) => sum + c.monthlyFee, 0);
  const collected = companies.reduce(
    (sum, c) => sum + c.payments.reduce((a, p) => a + p.amount, 0),
    0,
  );

  if (!isSuperAdmin) {
    return (
      <div className="mx-auto max-w-xl">
        <SectionCard title="Super admin only" icon={Power}>
          <p className="p-4 text-[12.5px] leading-relaxed text-muted-foreground">
            Company stores, plans and platform defaults are held by the owner account. Ask the owner
            to grant super admin if you need this console.
          </p>
        </SectionCard>
      </div>
    );
  }

  function submit() {
    if (!form.name.trim() || !form.adminEmail.trim()) return;
    createCompany(form);
    setForm(EMPTY_FORM);
    setOpen(false);
  }

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="Super admin"
        title="Companies on the platform"
        description="Each company is one silk house with its own catalogue, team and storefront rules. Opening a company hands its admin the portal; they set the store up themselves."
        actions={
          <Button className="rounded-sm" onClick={() => setOpen(true)}>
            <Plus className="size-4" /> New company
          </Button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={Building2}
          label="Companies"
          value={String(companies.length)}
          note={`${active} active · ${companies.length - active} trial or held`}
        />
        <StatCard
          icon={IndianRupee}
          label="Monthly run rate"
          value={inr(mrr)}
          note="live licences"
          tone="good"
        />
        <StatCard
          icon={CreditCard}
          label="Collected"
          value={inrCompact(collected)}
          note="all recorded payments"
        />
        <StatCard
          icon={Users}
          label="Store admins"
          value={String(new Set(companies.map((c) => c.adminEmail)).size)}
          note="one owner per house"
        />
      </div>

      <SectionCard
        title="Company ledger"
        description="Plan, owner, catalogue usage and licence state. Open a company to work inside its store."
        icon={Building2}
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-[12.5px]">
            <thead className="bg-secondary/50 text-[10.5px] tracking-wide text-muted-foreground uppercase">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Company</th>
                <th className="px-4 py-2.5 font-semibold">Store admin</th>
                <th className="px-4 py-2.5 font-semibold">Plan</th>
                <th className="px-4 py-2.5 font-semibold">Catalogue</th>
                <th className="px-4 py-2.5 font-semibold">Next due</th>
                <th className="px-4 py-2.5 font-semibold">Status</th>
                <th className="px-4 py-2.5 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {companies.map((company) => {
                const plan = platform.plans.find((p) => p.id === company.planId);
                const used = company.store.products.length;
                const cap = company.limits.maxProducts;
                return (
                  <tr key={company.id} className="align-top hover:bg-secondary/30">
                    <td className="px-4 py-3">
                      <p className="font-medium">{company.name}</p>
                      <p className="text-[10.5px] text-muted-foreground">
                        {company.city} · joined {formatDate(company.joinedAt)}
                      </p>
                      {activeCompany.id === company.id && (
                        <Badge variant="secondary" className="mt-1 rounded-sm text-[9px] uppercase">
                          open now
                        </Badge>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium">{company.adminName}</p>
                      <p className="truncate text-[10.5px] text-muted-foreground">
                        {company.adminEmail}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p>{plan?.name ?? company.planId}</p>
                      <p className="text-[10.5px] text-muted-foreground">
                        {inr(company.monthlyFee)}/mo
                      </p>
                    </td>
                    <td className="tabular px-4 py-3">
                      {used}
                      {cap > 0 ? ` / ${cap}` : " / ∞"}
                      <p className="text-[10.5px] text-muted-foreground">
                        {company.store.employees.length} staff
                      </p>
                    </td>
                    <td className="px-4 py-3">{formatDate(company.nextDueAt)}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-sm px-1.5 py-0.5 text-[10px] font-semibold uppercase ${STATUS_TONE[company.status]}`}
                      >
                        {company.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap justify-end gap-1">
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 rounded-sm text-[11px]"
                          onClick={() => switchCompany(company.id)}
                        >
                          Open
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 rounded-sm text-[11px]"
                          onClick={() => {
                            setPayFor(company);
                            setPayAmount(String(company.monthlyFee));
                          }}
                        >
                          Payment
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 rounded-sm text-[11px]"
                          onClick={() =>
                            updateCompany(company.id, {
                              status: company.status === "suspended" ? "active" : "suspended",
                            })
                          }
                        >
                          {company.status === "suspended" ? "Restore" : "Hold"}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 rounded-sm text-[11px] text-destructive"
                          onClick={() => removeCompany(company.id)}
                          aria-label={`Delete ${company.name}`}
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </SectionCard>

      <div className="grid gap-4 xl:grid-cols-2 xl:items-start">
        <SectionCard
          title="Plans"
          description="What a house gets, and what it pays. Limits of 0 mean unlimited."
          icon={Layers}
        >
          {platform.plans.map((plan) => (
            <div key={plan.id} className="space-y-2 border-b border-border p-4 last:border-0">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-[13px] font-medium">{plan.name}</p>
                  <p className="text-[11px] text-muted-foreground">{plan.blurb}</p>
                </div>
                <Badge variant="secondary" className="rounded-sm text-[10px]">
                  {inr(plan.monthlyFee)}/mo
                </Badge>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <label className="block">
                  <span className="text-[10px] tracking-wide text-muted-foreground uppercase">
                    Fee
                  </span>
                  <Input
                    type="number"
                    value={plan.monthlyFee}
                    onChange={(e) => updatePlan(plan.id, { monthlyFee: Number(e.target.value) })}
                    className="tabular mt-1 h-8 rounded-sm text-[12px]"
                  />
                </label>
                <label className="block">
                  <span className="text-[10px] tracking-wide text-muted-foreground uppercase">
                    Designs
                  </span>
                  <Input
                    type="number"
                    value={plan.limits.maxProducts}
                    onChange={(e) =>
                      updatePlan(plan.id, {
                        limits: { ...plan.limits, maxProducts: Number(e.target.value) },
                      })
                    }
                    className="tabular mt-1 h-8 rounded-sm text-[12px]"
                  />
                </label>
                <label className="block">
                  <span className="text-[10px] tracking-wide text-muted-foreground uppercase">
                    Staff
                  </span>
                  <Input
                    type="number"
                    value={plan.limits.maxEmployees}
                    onChange={(e) =>
                      updatePlan(plan.id, {
                        limits: { ...plan.limits, maxEmployees: Number(e.target.value) },
                      })
                    }
                    className="tabular mt-1 h-8 rounded-sm text-[12px]"
                  />
                </label>
              </div>
              <p className="text-[10.5px] text-muted-foreground">{plan.features.join(" · ")}</p>
            </div>
          ))}
        </SectionCard>

        <SectionCard
          title="Platform defaults"
          description="Every new company starts from these switches; the store admin can change them afterwards."
          icon={Settings2}
        >
          <div className="divide-y divide-border">
            <TextRow
              label="Platform name"
              value={platform.settings.platformName}
              onChange={(v) => updatePlatformSettings({ platformName: v })}
            />
            <TextRow
              label="Support email"
              value={platform.settings.supportEmail}
              onChange={(v) => updatePlatformSettings({ supportEmail: v })}
            />
            <TextRow
              label="Support phone"
              value={platform.settings.supportPhone}
              onChange={(v) => updatePlatformSettings({ supportPhone: v })}
            />
            <ToggleRow
              label="Allow self sign-up"
              hint="Off means only you can open a company."
              checked={platform.settings.allowSelfSignup}
              onChange={(v) => updatePlatformSettings({ allowSelfSignup: v })}
            />
            <ToggleRow
              label="Show platform credit"
              hint="A small “powered by” line in the storefront footer."
              checked={platform.settings.showPlatformCredit}
              onChange={(v) => updatePlatformSettings({ showPlatformCredit: v })}
            />
            <div className="p-4">
              <p className="text-[10px] tracking-wide text-muted-foreground uppercase">
                New house starts with
              </p>
              <p className="mt-1 text-[12px]">
                {Object.entries(platform.settings.defaultModules)
                  .filter(([, on]) => on)
                  .map(([key]) => key.replace(/([A-Z])/g, " $1").toLowerCase())
                  .join(" · ")}
              </p>
              <p className="mt-1 text-[11px] text-muted-foreground">
                {Object.values(platform.settings.defaultPermissions).filter(Boolean).length} of{" "}
                {Object.values(platform.settings.defaultPermissions).length} admin permissions
                granted by default.
              </p>
            </div>
          </div>
        </SectionCard>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-sm sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-display text-xl">Open a company store</DialogTitle>
            <DialogDescription className="text-[12px]">
              The person named here becomes that store's admin and sets it up themselves.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Company name" className="sm:col-span-2">
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Sri Lakshmi Silks"
                className="h-9 rounded-sm"
              />
            </Field>
            <Field label="Store admin name">
              <Input
                value={form.adminName}
                onChange={(e) => setForm({ ...form, adminName: e.target.value })}
                className="h-9 rounded-sm"
              />
            </Field>
            <Field label="Admin email">
              <Input
                type="email"
                value={form.adminEmail}
                onChange={(e) => setForm({ ...form, adminEmail: e.target.value })}
                className="h-9 rounded-sm"
              />
            </Field>
            <Field label="Admin phone">
              <Input
                value={form.adminPhone}
                onChange={(e) => setForm({ ...form, adminPhone: e.target.value })}
                className="h-9 rounded-sm"
              />
            </Field>
            <Field label="GSTIN">
              <Input
                value={form.gstin}
                onChange={(e) => setForm({ ...form, gstin: e.target.value })}
                className="tabular h-9 rounded-sm"
              />
            </Field>
            <Field label="City">
              <Input
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="h-9 rounded-sm"
              />
            </Field>
            <Field label="State">
              <Input
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                className="h-9 rounded-sm"
              />
            </Field>
            <Field label="Plan">
              <Select
                value={form.planId}
                onValueChange={(v) => setForm({ ...form, planId: v as CompanyPlanId })}
              >
                <SelectTrigger className="h-9 rounded-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {platform.plans.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name} · {inr(p.monthlyFee)}/mo
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Status">
              <Select
                value={form.status}
                onValueChange={(v) => setForm({ ...form, status: v as CompanyStatus })}
              >
                <SelectTrigger className="h-9 rounded-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="trial">Trial</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="suspended">Suspended</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field label="Notes" className="sm:col-span-2">
              <Textarea
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                rows={2}
                className="rounded-sm text-[12.5px]"
              />
            </Field>
          </div>
          <DialogFooter>
            <Button variant="outline" className="rounded-sm" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button className="rounded-sm" onClick={submit}>
              <CheckCircle2 className="size-4" /> Create company
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={payFor !== null} onOpenChange={(v) => !v && setPayFor(null)}>
        <DialogContent className="rounded-sm sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-display text-lg">Record a payment</DialogTitle>
            <DialogDescription className="text-[12px]">
              {payFor?.name} · next due moves 30 days out.
            </DialogDescription>
          </DialogHeader>
          <Field label="Amount received">
            <Input
              type="number"
              value={payAmount}
              onChange={(e) => setPayAmount(e.target.value)}
              className="tabular h-9 rounded-sm"
            />
          </Field>
          <DialogFooter>
            <Button variant="outline" className="rounded-sm" onClick={() => setPayFor(null)}>
              Cancel
            </Button>
            <Button
              className="rounded-sm"
              onClick={() => {
                if (!payFor) return;
                recordCompanyPayment(payFor.id, {
                  at: new Date().toISOString().slice(0, 10),
                  amount: Number(payAmount) || 0,
                  method: "upi",
                  reference: "manual entry",
                  note: "Licence renewal",
                });
                setPayFor(null);
              }}
            >
              Save payment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Field({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <Label className="text-[10.5px] tracking-wide text-muted-foreground uppercase">{label}</Label>
      <div className="mt-1">{children}</div>
    </div>
  );
}
