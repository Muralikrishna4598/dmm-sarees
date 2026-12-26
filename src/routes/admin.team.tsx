import { createFileRoute } from "@tanstack/react-router";
import {
  BadgeIndianRupee,
  Loader2,
  Plus,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
  Video,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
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
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useStaffAuth } from "@/lib/backend/auth";
import { inr, inrCompact } from "@/lib/format";
import {
  createStaffMember,
  listStaffMembers,
  removeStaffMember,
  setStaffAccess,
  updateStaffMember,
} from "@/lib/staff.functions";
import {
  ACCESS_OPTIONS,
  COUNTRY_OPTIONS,
  DEPARTMENT_OPTIONS,
  EMPLOYMENT_OPTIONS,
  GENDER_OPTIONS,
  ROLE_OPTIONS,
  STATE_OPTIONS,
  STATUS_OPTIONS,
  type StaffAccess,
  type StaffMember,
} from "@/lib/staff.schema";

export const Route = createFileRoute("/admin/team")({
  head: () => ({
    meta: [
      { title: "Team & Access — Employees, Roles, Salaries" },
      {
        name: "description",
        content:
          "Add employees with role, section, gender, state, country and salary. Give or revoke admin access per employee.",
      },
      { property: "og:title", content: "Team & Access — Employees, Roles, Salaries" },
      {
        property: "og:description",
        content: "Payroll records and control-room access in one table.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: TeamPage,
});

type Draft = StaffMember & { password: string; accessLevel: StaffAccess };

function blankDraft(): Draft {
  return {
    id: "",
    userId: null,
    name: "",
    email: "",
    phone: "",
    gender: "male",
    roleTitle: "Order desk",
    department: "Operations",
    employmentType: "full-time",
    salary: 0,
    joined: new Date().toISOString().slice(0, 10),
    status: "active",
    country: "India",
    state: "Andhra Pradesh",
    city: "Dharmavaram",
    address: "",
    pincode: "515671",
    canHostVideo: false,
    notes: "",
    isAdmin: false,
    isSuperAdmin: false,
    hasLogin: false,
    password: "",
    accessLevel: "staff",
  };
}

function toDraft(member: StaffMember): Draft {
  return {
    ...member,
    password: "",
    accessLevel: member.isSuperAdmin
      ? "super-admin"
      : member.isAdmin
        ? "admin"
        : member.hasLogin
          ? "staff"
          : "none",
  };
}

function TeamPage() {
  const { isAdmin, userId } = useStaffAuth();
  const [members, setMembers] = useState<StaffMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const result = await listStaffMembers();
      setMembers(result.members);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not load the team");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) void load();
  }, [isAdmin, load]);

  if (!isAdmin) {
    return (
      <div className="rounded-sm border border-border bg-card p-6">
        <p className="eyebrow text-clay">Admins only</p>
        <h1 className="mt-2 font-display text-2xl">Team & access</h1>
        <p className="mt-2 text-[13px] text-muted-foreground">
          Only an admin can see payroll or change who has control-room access.
        </p>
      </div>
    );
  }

  const payroll = members.reduce((sum, m) => sum + m.salary, 0);
  const admins = members.filter((m) => m.isAdmin).length;
  const hosts = members.filter((m) => m.canHostVideo).length;

  async function save() {
    if (!draft) return;
    if (draft.name.trim().length < 2) {
      toast.error("Add the employee's name");
      return;
    }
    if (isNew && draft.accessLevel !== "none" && draft.email.trim().length < 5) {
      toast.error("Add an email so this employee can sign in");
      return;
    }
    setBusy(true);
    try {
      const profile = {
        name: draft.name,
        phone: draft.phone,
        gender: draft.gender,
        roleTitle: draft.roleTitle,
        department: draft.department,
        employmentType: draft.employmentType,
        salary: draft.salary,
        joined: draft.joined,
        country: draft.country,
        state: draft.state,
        city: draft.city,
        address: draft.address,
        pincode: draft.pincode,
        canHostVideo: draft.canHostVideo,
        notes: draft.notes,
      };

      if (isNew) {
        await createStaffMember({
          data: {
            ...profile,
            email: draft.email,
            accessLevel: draft.accessLevel,
            ...(draft.accessLevel !== "none" && draft.password ? { password: draft.password } : {}),
          },
        });
        toast.success("Employee added", { description: draft.name });
      } else {
        await updateStaffMember({ data: { ...profile, id: draft.id } });
        toast.success("Employee updated", { description: draft.name });
      }
      setDraft(null);
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save the employee");
    } finally {
      setBusy(false);
    }
  }

  async function toggleAdmin(member: StaffMember, enabled: boolean) {
    try {
      await setStaffAccess({ data: { id: member.id, accessLevel: enabled ? "admin" : "staff" } });
      toast.success(enabled ? "Admin access granted" : "Admin access revoked", {
        description: member.name,
      });
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not change access");
    }
  }

  async function remove(member: StaffMember) {
    try {
      await removeStaffMember({ data: { id: member.id } });
      toast.success("Employee removed", { description: member.name });
      setDraft(null);
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not remove the employee");
    }
  }

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="People"
        title="Team & access"
        description="Every employee with their role, section, salary and control-room access. Admin sees every setting; staff sees the dashboard and order desk only."
        actions={
          <Button
            className="rounded-sm"
            onClick={() => {
              setDraft(blankDraft());
              setIsNew(true);
            }}
          >
            <UserPlus className="size-4" /> Add employee
          </Button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={Users}
          label="Headcount"
          value={String(members.length)}
          note={`${members.filter((m) => m.status === "active").length} active`}
        />
        <StatCard
          icon={BadgeIndianRupee}
          label="Monthly payroll"
          value={inrCompact(payroll)}
          note={`${inr(payroll)} / month`}
        />
        <StatCard
          icon={ShieldCheck}
          label="Admins"
          value={String(admins)}
          note="full settings"
          tone="good"
        />
        <StatCard icon={Video} label="Video hosts" value={String(hosts)} note="can host slots" />
      </div>

      <SectionCard
        title="Employees"
        description="Click a name to edit the record. Toggle admin access in place."
        icon={Users}
      >
        {loading ? (
          <div className="flex items-center gap-2 p-6 text-[12.5px] text-muted-foreground">
            <Loader2 className="size-4 animate-spin" /> Loading the team…
          </div>
        ) : members.length === 0 ? (
          <div className="p-6 text-[12.5px] text-muted-foreground">
            No employees yet. Add the first one — you can give them a login and an access level.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-left text-[12.5px]">
              <thead className="bg-secondary/50 text-[10.5px] tracking-wide text-muted-foreground uppercase">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Employee</th>
                  <th className="px-4 py-2.5 font-semibold">Section</th>
                  <th className="px-4 py-2.5 font-semibold">Contact</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Salary</th>
                  <th className="px-4 py-2.5 font-semibold">Access</th>
                  <th className="px-4 py-2.5 font-semibold">Status</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Admin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {members.map((member) => (
                  <tr key={member.id} className="hover:bg-secondary/30">
                    <td className="px-4 py-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          setDraft(toDraft(member));
                          setIsNew(false);
                        }}
                        className="text-left font-medium text-primary hover:underline"
                      >
                        {member.name || "Unnamed"}
                      </button>
                      <p className="text-[10.5px] text-muted-foreground">
                        {member.roleTitle} · {member.gender}
                      </p>
                    </td>
                    <td className="px-4 py-2.5">
                      <p>{member.department}</p>
                      <p className="text-[10.5px] text-muted-foreground">{member.employmentType}</p>
                    </td>
                    <td className="px-4 py-2.5">
                      <p className="text-[11.5px]">{member.phone || "—"}</p>
                      <p className="text-[10.5px] text-muted-foreground">
                        {member.email || "no login"}
                      </p>
                    </td>
                    <td className="tabular px-4 py-2.5 text-right">{inr(member.salary)}</td>
                    <td className="px-4 py-2.5">
                      <Badge
                        variant={
                          member.isAdmin ? "default" : member.hasLogin ? "secondary" : "outline"
                        }
                        className="rounded-sm text-[10px] uppercase"
                      >
                        {member.isAdmin ? "admin" : member.hasLogin ? "staff" : "no login"}
                      </Badge>
                    </td>
                    <td className="px-4 py-2.5">
                      <Badge
                        variant={member.status === "active" ? "secondary" : "outline"}
                        className="rounded-sm text-[10px] uppercase"
                      >
                        {member.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <Switch
                        checked={member.isAdmin}
                        disabled={!member.hasLogin || member.userId === userId}
                        onCheckedChange={(next) => void toggleAdmin(member, next)}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="border-t border-border p-3 text-[11px] text-muted-foreground">
          You cannot revoke your own admin access. Removing an employee also removes their login.
        </p>
      </SectionCard>

      <Dialog open={draft !== null} onOpenChange={(open) => !open && setDraft(null)}>
        <DialogContent className="max-h-[88vh] w-[94vw] max-w-3xl overflow-y-auto rounded-sm">
          {draft && (
            <>
              <DialogHeader>
                <DialogTitle className="font-display text-xl">
                  {isNew ? "Add employee" : draft.name || "Employee"}
                </DialogTitle>
                <DialogDescription className="text-[12px]">
                  {isNew
                    ? "Set the payroll record and, if they need the control room, a login and access level."
                    : "Edit the payroll record. Access is changed from the table."}
                </DialogDescription>
              </DialogHeader>

              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Full name">
                  <Input
                    value={draft.name}
                    onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                    className="h-9 rounded-sm"
                  />
                </Field>

                <Field label="Email (login)">
                  <Input
                    type="email"
                    value={draft.email}
                    disabled={!isNew}
                    onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                    placeholder="name@dharmavaramloomhouse.in"
                    className="h-9 rounded-sm"
                  />
                </Field>

                <Field label="Phone">
                  <Input
                    value={draft.phone}
                    onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                    className="h-9 rounded-sm"
                  />
                </Field>

                <Field label="Gender">
                  <div className="flex gap-2">
                    {GENDER_OPTIONS.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setDraft({ ...draft, gender: option.value })}
                        className={[
                          "flex-1 rounded-sm border px-2 py-2 text-[12px] font-medium transition-colors",
                          draft.gender === option.value
                            ? "border-primary bg-secondary/70"
                            : "border-border hover:border-primary/40",
                        ].join(" ")}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </Field>

                <Field label="Job role">
                  <Select
                    value={draft.roleTitle}
                    onValueChange={(v) => setDraft({ ...draft, roleTitle: v })}
                  >
                    <SelectTrigger className="h-9 rounded-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ROLE_OPTIONS.map((role) => (
                        <SelectItem key={role} value={role}>
                          {role}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>

                <Field label="Section / department">
                  <Select
                    value={draft.department}
                    onValueChange={(v) => setDraft({ ...draft, department: v })}
                  >
                    <SelectTrigger className="h-9 rounded-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {DEPARTMENT_OPTIONS.map((dept) => (
                        <SelectItem key={dept} value={dept}>
                          {dept}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>

                <Field label="Employment type">
                  <Select
                    value={draft.employmentType}
                    onValueChange={(v) =>
                      setDraft({ ...draft, employmentType: v as StaffMember["employmentType"] })
                    }
                  >
                    <SelectTrigger className="h-9 rounded-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {EMPLOYMENT_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>

                <Field label="Monthly salary (₹)">
                  <Input
                    type="number"
                    value={draft.salary}
                    onChange={(e) => setDraft({ ...draft, salary: Number(e.target.value) || 0 })}
                    className="tabular h-9 rounded-sm"
                  />
                </Field>

                <Field label="Joined on">
                  <Input
                    type="date"
                    value={draft.joined}
                    onChange={(e) => setDraft({ ...draft, joined: e.target.value })}
                    className="h-9 rounded-sm"
                  />
                </Field>

                <Field label="Status">
                  <Select
                    value={draft.status}
                    onValueChange={(v) =>
                      setDraft({ ...draft, status: v as StaffMember["status"] })
                    }
                  >
                    <SelectTrigger className="h-9 rounded-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUS_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>

                <Field label="Country">
                  <Select
                    value={draft.country}
                    onValueChange={(v) => setDraft({ ...draft, country: v })}
                  >
                    <SelectTrigger className="h-9 rounded-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {COUNTRY_OPTIONS.map((country) => (
                        <SelectItem key={country} value={country}>
                          {country}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>

                <Field label="State">
                  <Select
                    value={draft.state}
                    onValueChange={(v) => setDraft({ ...draft, state: v })}
                  >
                    <SelectTrigger className="h-9 rounded-sm">
                      <SelectValue placeholder="Select a state" />
                    </SelectTrigger>
                    <SelectContent>
                      {STATE_OPTIONS.map((state) => (
                        <SelectItem key={state} value={state}>
                          {state}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>

                <Field label="City / town">
                  <Input
                    value={draft.city}
                    onChange={(e) => setDraft({ ...draft, city: e.target.value })}
                    className="h-9 rounded-sm"
                  />
                </Field>

                <Field label="Pincode">
                  <Input
                    value={draft.pincode}
                    onChange={(e) => setDraft({ ...draft, pincode: e.target.value })}
                    className="h-9 rounded-sm"
                  />
                </Field>

                <div className="sm:col-span-2">
                  <Field label="Address">
                    <Textarea
                      value={draft.address}
                      onChange={(e) => setDraft({ ...draft, address: e.target.value })}
                      rows={2}
                      className="rounded-sm"
                    />
                  </Field>
                </div>
              </div>

              {isNew && (
                <div className="rounded-sm border border-border p-3">
                  <p className="eyebrow text-muted-foreground">Control room access</p>
                  <div className="mt-2 grid gap-2 sm:grid-cols-3">
                    {ACCESS_OPTIONS.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setDraft({ ...draft, accessLevel: option.value })}
                        className={[
                          "rounded-sm border p-2.5 text-left transition-colors",
                          draft.accessLevel === option.value
                            ? "border-primary bg-secondary/70"
                            : "border-border hover:border-primary/40",
                        ].join(" ")}
                      >
                        <p className="text-[12px] font-medium">{option.label}</p>
                        <p className="mt-0.5 text-[10.5px] leading-snug text-muted-foreground">
                          {option.hint}
                        </p>
                      </button>
                    ))}
                  </div>

                  {draft.accessLevel !== "none" && (
                    <div className="mt-3">
                      <Field label="Temporary password">
                        <Input
                          type="text"
                          value={draft.password}
                          onChange={(e) => setDraft({ ...draft, password: e.target.value })}
                          placeholder="At least 8 characters"
                          className="h-9 rounded-sm"
                        />
                      </Field>
                      <p className="mt-1 text-[10.5px] text-muted-foreground">
                        Share this with the employee — they sign in at /admin/login and can change
                        their details from My details.
                      </p>
                    </div>
                  )}
                </div>
              )}

              <div className="flex items-center justify-between gap-3 rounded-sm border border-border px-3 py-2">
                <div>
                  <p className="text-[12.5px] font-medium">Host viewing video calls</p>
                  <p className="text-[10.5px] text-muted-foreground">
                    Appears in the slot host list on the order desk.
                  </p>
                </div>
                <Switch
                  checked={draft.canHostVideo}
                  onCheckedChange={(v) => setDraft({ ...draft, canHostVideo: v })}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                {!isNew ? (
                  <Button
                    variant="ghost"
                    className="rounded-sm text-destructive"
                    onClick={() => void remove(draft)}
                  >
                    <Trash2 className="size-4" /> Remove employee
                  </Button>
                ) : (
                  <span />
                )}
                <div className="flex gap-2">
                  <Button variant="outline" className="rounded-sm" onClick={() => setDraft(null)}>
                    Cancel
                  </Button>
                  <Button className="rounded-sm" disabled={busy} onClick={() => void save()}>
                    {busy ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : isNew ? (
                      <Plus className="size-4" />
                    ) : null}
                    {isNew ? "Add employee" : "Save changes"}
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <Label className="text-[11px] tracking-wide text-muted-foreground uppercase">{label}</Label>
      <div className="mt-1.5">{children}</div>
    </div>
  );
}
