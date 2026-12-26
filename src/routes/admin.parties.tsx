import { createFileRoute } from "@tanstack/react-router";
import { Building2, Plus, Users, Video } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { AdminPageHeader, SectionCard, StatCard } from "@/components/admin/controls";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { newRecordId, partyKind, useAdmin } from "@/lib/backend";
import type { Employee, Party } from "@/lib/backend/schema";
import { inr } from "@/lib/format";

export const Route = createFileRoute("/admin/parties")({
  head: () => ({
    meta: [
      { title: "Suppliers, Weavers & Team — Loom House" },
      {
        name: "description",
        content:
          "A party with a GSTIN is a registered supplier; without one it is a weaver. Assign the employee who handles each party and who can host video calls.",
      },
      { property: "og:title", content: "Suppliers, Weavers & Team — Loom House" },
      {
        property: "og:description",
        content: "Party records, GSTIN classification and team roles.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: PartiesPage,
});

function emptyParty(): Party {
  return {
    id: newRecordId("pt"),
    name: "",
    companyName: "",
    gstin: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    state: "Andhra Pradesh",
    pincode: "",
    materials: "",
    looms: 0,
    specialty: "",
    rating: 4.5,
    contactEmployeeId: "",
    active: true,
    notes: "",
  };
}

function emptyEmployee(): Employee {
  return {
    id: newRecordId("emp"),
    name: "",
    role: "",
    phone: "",
    email: "",
    salary: 0,
    joined: new Date().toISOString().slice(0, 10),
    status: "active",
    attendance: 100,
    canTakeVideoCalls: false,
    handlesPartyIds: [],
  };
}

function PartiesPage() {
  const {
    parties,
    employees,
    suppliers,
    weavers,
    addParty,
    updateParty,
    removeParty,
    addEmployee,
    updateEmployee,
    removeEmployee,
  } = useAdmin();
  const [partyDraft, setPartyDraft] = useState<Party | null>(null);
  const [empDraft, setEmpDraft] = useState<Employee | null>(null);

  const employeeName = (id: string) => employees.find((e) => e.id === id)?.name ?? "—";

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="Relationships"
        title="Suppliers, weavers & team"
        description="GSTIN decides the classification: a party with a GSTIN is a company supplier, without one it is an individual weaver. Every party has one employee who owns the relationship."
        actions={
          <>
            <Button
              variant="outline"
              className="rounded-sm"
              onClick={() => setEmpDraft(emptyEmployee())}
            >
              <Users className="size-4" /> Add employee
            </Button>
            <Button className="rounded-sm" onClick={() => setPartyDraft(emptyParty())}>
              <Plus className="size-4" /> Add party
            </Button>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={Building2}
          label="Suppliers"
          value={String(suppliers.length)}
          note="GSTIN registered"
        />
        <StatCard icon={Users} label="Weavers" value={String(weavers.length)} note="no GSTIN" />
        <StatCard
          icon={Users}
          label="Team"
          value={String(employees.length)}
          note={`${employees.filter((e) => e.status === "active").length} active`}
        />
        <StatCard
          icon={Video}
          label="Video hosts"
          value={String(employees.filter((e) => e.canTakeVideoCalls).length)}
          note="can host viewing calls"
          tone="good"
        />
      </div>

      <Tabs defaultValue="suppliers">
        <TabsList className="h-auto w-full justify-start gap-1 rounded-sm bg-secondary/60 p-1">
          {(
            [
              ["suppliers", `Suppliers (${suppliers.length})`],
              ["weavers", `Weavers (${weavers.length})`],
              ["team", `Team (${employees.length})`],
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

        <TabsContent value="suppliers" className="mt-4">
          <SectionCard
            title="Registered suppliers"
            description="Zari, yarn, dyeing and packaging companies."
            icon={Building2}
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-[12.5px]">
                <thead className="bg-secondary/50 text-[10.5px] uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th className="px-4 py-2.5 font-semibold">Company</th>
                    <th className="px-4 py-2.5 font-semibold">GSTIN</th>
                    <th className="px-4 py-2.5 font-semibold">Supplies</th>
                    <th className="px-4 py-2.5 font-semibold">City</th>
                    <th className="px-4 py-2.5 font-semibold">Handled by</th>
                    <th className="px-4 py-2.5 text-right font-semibold">Rating</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {suppliers.map((p) => (
                    <tr key={p.id} className="hover:bg-secondary/30">
                      <td className="px-4 py-2.5">
                        <button
                          type="button"
                          onClick={() => setPartyDraft(p)}
                          className="text-left font-medium text-primary hover:underline"
                        >
                          {p.companyName || p.name}
                        </button>
                        <p className="text-[10.5px] text-muted-foreground">{p.phone}</p>
                      </td>
                      <td className="px-4 py-2.5 font-mono text-[11px]">{p.gstin}</td>
                      <td className="px-4 py-2.5 text-muted-foreground">{p.materials}</td>
                      <td className="px-4 py-2.5">{p.city}</td>
                      <td className="px-4 py-2.5">{employeeName(p.contactEmployeeId)}</td>
                      <td className="tabular px-4 py-2.5 text-right">{p.rating.toFixed(1)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionCard>
        </TabsContent>

        <TabsContent value="weavers" className="mt-4">
          <SectionCard
            title="Weavers"
            description="Individual loom owners paid per piece."
            icon={Users}
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-[12.5px]">
                <thead className="bg-secondary/50 text-[10.5px] uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th className="px-4 py-2.5 font-semibold">Weaver</th>
                    <th className="px-4 py-2.5 font-semibold">Village</th>
                    <th className="px-4 py-2.5 text-right font-semibold">Looms</th>
                    <th className="px-4 py-2.5 font-semibold">Specialty</th>
                    <th className="px-4 py-2.5 font-semibold">Handled by</th>
                    <th className="px-4 py-2.5 text-right font-semibold">Rating</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {weavers.map((p) => (
                    <tr key={p.id} className="hover:bg-secondary/30">
                      <td className="px-4 py-2.5">
                        <button
                          type="button"
                          onClick={() => setPartyDraft(p)}
                          className="text-left font-medium text-primary hover:underline"
                        >
                          {p.name}
                        </button>
                        <p className="text-[10.5px] text-muted-foreground">{p.phone}</p>
                      </td>
                      <td className="px-4 py-2.5">{p.city}</td>
                      <td className="tabular px-4 py-2.5 text-right">{p.looms}</td>
                      <td className="px-4 py-2.5 text-muted-foreground">{p.specialty}</td>
                      <td className="px-4 py-2.5">{employeeName(p.contactEmployeeId)}</td>
                      <td className="tabular px-4 py-2.5 text-right">{p.rating.toFixed(1)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionCard>
        </TabsContent>

        <TabsContent value="team" className="mt-4">
          <SectionCard
            title="Team & roles"
            description="Roles decide who hosts video calls and which parties they own."
            icon={Users}
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] text-left text-[12.5px]">
                <thead className="bg-secondary/50 text-[10.5px] uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th className="px-4 py-2.5 font-semibold">Employee</th>
                    <th className="px-4 py-2.5 font-semibold">Owns</th>
                    <th className="px-4 py-2.5 font-semibold">Video</th>
                    <th className="px-4 py-2.5 text-right font-semibold">Attendance</th>
                    <th className="px-4 py-2.5 text-right font-semibold">Salary</th>
                    <th className="px-4 py-2.5 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {employees.map((e) => (
                    <tr key={e.id} className="hover:bg-secondary/30">
                      <td className="px-4 py-2.5">
                        <button
                          type="button"
                          onClick={() => setEmpDraft(e)}
                          className="text-left font-medium text-primary hover:underline"
                        >
                          {e.name}
                        </button>
                        <p className="text-[10.5px] text-muted-foreground">{e.role}</p>
                      </td>
                      <td className="px-4 py-2.5 text-muted-foreground">
                        {e.handlesPartyIds.length === 0
                          ? "—"
                          : e.handlesPartyIds
                              .map((id) => parties.find((p) => p.id === id)?.name ?? id)
                              .join(", ")}
                      </td>
                      <td className="px-4 py-2.5">
                        {e.canTakeVideoCalls ? (
                          <Badge className="rounded-sm text-[10px] uppercase">host</Badge>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </td>
                      <td className="tabular px-4 py-2.5 text-right">{e.attendance}%</td>
                      <td className="tabular px-4 py-2.5 text-right">{inr(e.salary)}</td>
                      <td className="px-4 py-2.5">
                        <Badge
                          variant={e.status === "active" ? "secondary" : "outline"}
                          className="rounded-sm text-[10px] uppercase"
                        >
                          {e.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionCard>
        </TabsContent>
      </Tabs>

      <PartyDialog
        party={partyDraft}
        employees={employees}
        onClose={() => setPartyDraft(null)}
        onSave={(next, isNew) => {
          if (isNew) {
            addParty(next);
            toast.success("Party added", {
              description: `${next.name} · ${partyKind(next) === "supplier" ? "supplier" : "weaver"}`,
            });
          } else {
            updateParty(next.id, next);
            toast.success("Party updated");
          }
          setPartyDraft(null);
        }}
        onDelete={(id) => {
          removeParty(id);
          setPartyDraft(null);
          toast.success("Party removed");
        }}
      />

      <EmployeeDialog
        employee={empDraft}
        parties={parties}
        onClose={() => setEmpDraft(null)}
        onSave={(next, isNew) => {
          if (isNew) {
            addEmployee(next);
            toast.success("Employee added", { description: next.name });
          } else {
            updateEmployee(next.id, next);
            toast.success("Employee updated");
          }
          setEmpDraft(null);
        }}
        onDelete={(id) => {
          removeEmployee(id);
          setEmpDraft(null);
          toast.success("Employee removed");
        }}
      />
    </div>
  );
}

function PartyDialog({
  party,
  employees,
  onClose,
  onSave,
  onDelete,
}: {
  party: Party | null;
  employees: Employee[];
  onClose: () => void;
  onSave: (party: Party, isNew: boolean) => void;
  onDelete: (id: string) => void;
}) {
  const [draft, setDraft] = useState<Party | null>(party);
  const [lastId, setLastId] = useState<string | null>(null);
  if ((party?.id ?? null) !== lastId) {
    setLastId(party?.id ?? null);
    setDraft(party);
  }
  if (!party || !draft) return null;
  const isNew = !party.name;
  const set = (patch: Partial<Party>) => setDraft({ ...draft, ...patch });
  const kind = partyKind(draft);

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[88vh] w-[94vw] max-w-2xl overflow-y-auto rounded-sm">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">
            {isNew ? "New party" : draft.name || "Party"}
          </DialogTitle>
          <DialogDescription className="text-[12px]">
            {kind === "supplier"
              ? "GSTIN present — treated as a registered company supplier."
              : "No GSTIN — treated as an individual weaver."}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Contact name">
            <Input
              value={draft.name}
              onChange={(e) => set({ name: e.target.value })}
              className="h-9 rounded-sm"
            />
          </Field>
          <Field label="Company name">
            <Input
              value={draft.companyName}
              onChange={(e) => set({ companyName: e.target.value })}
              placeholder="Blank for a weaver"
              className="h-9 rounded-sm"
            />
          </Field>
          <Field label="GSTIN">
            <Input
              value={draft.gstin}
              onChange={(e) => set({ gstin: e.target.value.toUpperCase() })}
              placeholder="29ABCDE1234F1Z5"
              className="h-9 rounded-sm font-mono text-[12px]"
            />
          </Field>
          <Field label="Handled by">
            <Select
              value={draft.contactEmployeeId || "none"}
              onValueChange={(v) => set({ contactEmployeeId: v === "none" ? "" : v })}
            >
              <SelectTrigger className="h-9 rounded-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Unassigned</SelectItem>
                {employees.map((e) => (
                  <SelectItem key={e.id} value={e.id}>
                    {e.name} · {e.role}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Phone">
            <Input
              value={draft.phone}
              onChange={(e) => set({ phone: e.target.value })}
              className="h-9 rounded-sm"
            />
          </Field>
          <Field label="Email">
            <Input
              value={draft.email}
              onChange={(e) => set({ email: e.target.value })}
              className="h-9 rounded-sm"
            />
          </Field>
          <Field label="City / village">
            <Input
              value={draft.city}
              onChange={(e) => set({ city: e.target.value })}
              className="h-9 rounded-sm"
            />
          </Field>
          <Field label="State">
            <Input
              value={draft.state}
              onChange={(e) => set({ state: e.target.value })}
              className="h-9 rounded-sm"
            />
          </Field>
          <Field label="Pincode">
            <Input
              value={draft.pincode}
              onChange={(e) => set({ pincode: e.target.value })}
              className="h-9 rounded-sm"
            />
          </Field>
          <Field label="Supplies / specialty">
            <Input
              value={draft.materials}
              onChange={(e) => set({ materials: e.target.value })}
              placeholder="Tested gold zari"
              className="h-9 rounded-sm"
            />
          </Field>
          <Field label="Looms">
            <Input
              type="number"
              value={draft.looms}
              onChange={(e) => set({ looms: Number(e.target.value) || 0 })}
              className="tabular h-9 rounded-sm"
            />
          </Field>
          <Field label="Rating (0–5)">
            <Input
              type="number"
              step={0.1}
              value={draft.rating}
              onChange={(e) => set({ rating: Number(e.target.value) || 0 })}
              className="tabular h-9 rounded-sm"
            />
          </Field>
        </div>

        <Field label="Full address">
          <Textarea
            value={draft.address}
            onChange={(e) => set({ address: e.target.value })}
            className="rounded-sm"
            rows={2}
          />
        </Field>
        <Field label="Internal notes">
          <Textarea
            value={draft.notes}
            onChange={(e) => set({ notes: e.target.value })}
            className="rounded-sm"
            rows={2}
          />
        </Field>

        <div className="flex flex-wrap items-center justify-between gap-2">
          {!isNew ? (
            <Button
              variant="ghost"
              className="rounded-sm text-destructive"
              onClick={() => onDelete(draft.id)}
            >
              Delete party
            </Button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <Button variant="outline" className="rounded-sm" onClick={onClose}>
              Cancel
            </Button>
            <Button className="rounded-sm" onClick={() => onSave(draft, isNew)}>
              {isNew ? "Add party" : "Save"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function EmployeeDialog({
  employee,
  parties,
  onClose,
  onSave,
  onDelete,
}: {
  employee: Employee | null;
  parties: Party[];
  onClose: () => void;
  onSave: (employee: Employee, isNew: boolean) => void;
  onDelete: (id: string) => void;
}) {
  const [draft, setDraft] = useState<Employee | null>(employee);
  const [lastId, setLastId] = useState<string | null>(null);
  if ((employee?.id ?? null) !== lastId) {
    setLastId(employee?.id ?? null);
    setDraft(employee);
  }
  if (!employee || !draft) return null;
  const isNew = !employee.name;
  const set = (patch: Partial<Employee>) => setDraft({ ...draft, ...patch });

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[88vh] w-[94vw] max-w-2xl overflow-y-auto rounded-sm">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">
            {isNew ? "New employee" : draft.name || "Employee"}
          </DialogTitle>
          <DialogDescription className="text-[12px]">
            Video hosts are the only people a buyer can be assigned to for a viewing call.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Name">
            <Input
              value={draft.name}
              onChange={(e) => set({ name: e.target.value })}
              className="h-9 rounded-sm"
            />
          </Field>
          <Field label="Role">
            <Input
              value={draft.role}
              onChange={(e) => set({ role: e.target.value })}
              placeholder="Cluster supervisor"
              className="h-9 rounded-sm"
            />
          </Field>
          <Field label="Phone">
            <Input
              value={draft.phone}
              onChange={(e) => set({ phone: e.target.value })}
              className="h-9 rounded-sm"
            />
          </Field>
          <Field label="Email">
            <Input
              value={draft.email}
              onChange={(e) => set({ email: e.target.value })}
              className="h-9 rounded-sm"
            />
          </Field>
          <Field label="Salary / month">
            <Input
              type="number"
              value={draft.salary}
              onChange={(e) => set({ salary: Number(e.target.value) || 0 })}
              className="tabular h-9 rounded-sm"
            />
          </Field>
          <Field label="Joined">
            <Input
              type="date"
              value={draft.joined}
              onChange={(e) => set({ joined: e.target.value })}
              className="h-9 rounded-sm"
            />
          </Field>
          <Field label="Attendance %">
            <Input
              type="number"
              value={draft.attendance}
              onChange={(e) => set({ attendance: Number(e.target.value) || 0 })}
              className="tabular h-9 rounded-sm"
            />
          </Field>
          <Field label="Status">
            <Select
              value={draft.status}
              onValueChange={(v) => set({ status: v as Employee["status"] })}
            >
              <SelectTrigger className="h-9 rounded-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="on-leave">On leave</SelectItem>
              </SelectContent>
            </Select>
          </Field>
        </div>

        <label className="flex items-center gap-2 rounded-sm border border-border p-3 text-[12.5px]">
          <input
            type="checkbox"
            checked={draft.canTakeVideoCalls}
            onChange={(e) => set({ canTakeVideoCalls: e.target.checked })}
            className="size-4 accent-primary"
          />
          Can host buyer video calls
        </label>

        <div className="rounded-sm border border-border p-3">
          <p className="eyebrow text-muted-foreground">Parties this employee owns</p>
          <div className="mt-2 grid max-h-40 gap-1 overflow-y-auto sm:grid-cols-2">
            {parties.map((p) => {
              const checked = draft.handlesPartyIds.includes(p.id);
              return (
                <label key={p.id} className="flex items-center gap-2 text-[12px]">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) =>
                      set({
                        handlesPartyIds: e.target.checked
                          ? [...draft.handlesPartyIds, p.id]
                          : draft.handlesPartyIds.filter((id) => id !== p.id),
                      })
                    }
                    className="size-3.5 accent-primary"
                  />
                  {p.name}
                  <span className="text-[10px] text-muted-foreground">
                    {partyKind(p) === "supplier" ? "supplier" : "weaver"}
                  </span>
                </label>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          {!isNew ? (
            <Button
              variant="ghost"
              className="rounded-sm text-destructive"
              onClick={() => onDelete(draft.id)}
            >
              Delete employee
            </Button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <Button variant="outline" className="rounded-sm" onClick={onClose}>
              Cancel
            </Button>
            <Button className="rounded-sm" onClick={() => onSave(draft, isNew)}>
              {isNew ? "Add employee" : "Save"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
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
