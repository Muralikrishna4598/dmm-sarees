import { createFileRoute } from "@tanstack/react-router";
import { BadgeCheck, Loader2, Lock, Mail, Save, ShieldCheck, UserCog } from "lucide-react";
import { useEffect, useState } from "react";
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
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useStaffAuth } from "@/lib/backend/auth";
import { inr } from "@/lib/format";
import { updateMyProfile } from "@/lib/staff.functions";
import {
  COUNTRY_OPTIONS,
  DEPARTMENT_OPTIONS,
  EMPLOYMENT_OPTIONS,
  GENDER_OPTIONS,
  ROLE_OPTIONS,
  STATE_OPTIONS,
  type StaffGender,
  type StaffMember,
} from "@/lib/staff.schema";

export const Route = createFileRoute("/admin/profile")({
  head: () => ({
    meta: [
      { title: "My Details — Loom House Control Room" },
      {
        name: "description",
        content:
          "Your own staff record: name, phone, role, department, salary, address and video-call availability. The sign-in email is fixed.",
      },
      { property: "og:title", content: "My Details — Loom House Control Room" },
      { property: "og:description", content: "Edit your own staff record." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: MyDetailsPage,
});

function blankDraft(email: string): StaffMember {
  return {
    id: "",
    userId: null,
    name: "",
    email,
    phone: "",
    gender: "male",
    roleTitle: "Owner",
    department: "Management",
    employmentType: "full-time",
    salary: 0,
    joined: new Date().toISOString().slice(0, 10),
    status: "active",
    country: "India",
    state: "Andhra Pradesh",
    city: "Dharmavaram",
    address: "",
    pincode: "",
    canHostVideo: true,
    notes: "",
    isAdmin: false,
    isSuperAdmin: false,
    hasLogin: true,
  };
}

function MyDetailsPage() {
  const { member, email, isAdmin, userId, refresh } = useStaffAuth();
  const [draft, setDraft] = useState<StaffMember | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!draft) setDraft(member ?? blankDraft(email));
  }, [member, email, draft]);

  if (!draft) {
    return (
      <div className="flex items-center gap-2 py-16 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" /> Loading your record…
      </div>
    );
  }

  const set = (patch: Partial<StaffMember>) => setDraft({ ...draft, ...patch });

  async function save() {
    if (!draft) return;
    if (draft.name.trim().length < 2) {
      toast.error("Add your name first");
      return;
    }
    setBusy(true);
    try {
      await updateMyProfile({
        data: {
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
        },
      });
      await refresh();
      toast.success("Your details are saved");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save your details");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="My account"
        title="My details"
        description="This is your own staff record. Everything here is editable except the sign-in email, which belongs to your Cloud account."
        actions={
          <Button className="rounded-sm" disabled={busy} onClick={() => void save()}>
            {busy ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
            Save details
          </Button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={ShieldCheck}
          label="Access level"
          value={isAdmin ? "Admin" : "Staff"}
          note={isAdmin ? "every setting" : "dashboard & orders"}
          tone="good"
        />
        <StatCard
          icon={UserCog}
          label="Role"
          value={draft.roleTitle || "—"}
          note={draft.department ?? ""}
        />
        <StatCard
          icon={BadgeCheck}
          label="Salary"
          value={draft.salary > 0 ? inr(draft.salary) : "—"}
          note={EMPLOYMENT_OPTIONS.find((o) => o.value === draft.employmentType)?.label ?? ""}
        />
        <StatCard
          icon={BadgeCheck}
          label="Status"
          value={draft.status === "active" ? "Active" : draft.status}
          note={draft.joined ? `since ${draft.joined}` : "no joining date"}
        />
      </div>

      <SectionCard
        title="Identity"
        description="Your name and contact details as they appear on internal records."
        icon={UserCog}
      >
        <div className="grid gap-3 p-4 sm:grid-cols-2">
          <Field label="Full name">
            <Input
              value={draft.name}
              onChange={(e) => set({ name: e.target.value })}
              placeholder="Your name"
              className="h-9 rounded-sm"
            />
          </Field>

          <Field label="Sign-in email (fixed)">
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={email}
                readOnly
                disabled
                className="h-9 rounded-sm pl-8 text-muted-foreground"
              />
              <Lock className="pointer-events-none absolute top-1/2 right-2.5 size-3 -translate-y-1/2 text-muted-foreground" />
            </div>
            <p className="mt-1 text-[10.5px] text-muted-foreground">
              Your login email cannot be changed from here.
            </p>
          </Field>

          <Field label="Phone">
            <Input
              value={draft.phone}
              onChange={(e) => set({ phone: e.target.value })}
              placeholder="+91 …"
              className="h-9 rounded-sm"
            />
          </Field>

          <Field label="Gender">
            <div className="flex gap-2">
              {GENDER_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => set({ gender: option.value as StaffGender })}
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
        </div>
      </SectionCard>

      <SectionCard
        title="Role & pay"
        description="Your job role, section, employment type and salary."
        icon={ShieldCheck}
      >
        <div className="grid gap-3 p-4 sm:grid-cols-2">
          <Field label="Job role">
            <Select value={draft.roleTitle} onValueChange={(v) => set({ roleTitle: v })}>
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
            <Select value={draft.department} onValueChange={(v) => set({ department: v })}>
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
              onValueChange={(v) => set({ employmentType: v as StaffMember["employmentType"] })}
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
              onChange={(e) => set({ salary: Number(e.target.value) || 0 })}
              className="tabular h-9 rounded-sm"
            />
          </Field>

          <Field label="Joined on">
            <Input
              type="date"
              value={draft.joined}
              onChange={(e) => set({ joined: e.target.value })}
              className="h-9 rounded-sm"
            />
          </Field>

          <div className="flex items-center justify-between gap-3 rounded-sm border border-border px-3 py-2">
            <div>
              <p className="text-[12.5px] font-medium">Host viewing video calls</p>
              <p className="text-[10.5px] text-muted-foreground">Appears in the slot host list.</p>
            </div>
            <Switch
              checked={draft.canHostVideo}
              onCheckedChange={(v) => set({ canHostVideo: v })}
            />
          </div>
        </div>
      </SectionCard>

      <SectionCard title="Address" description="Where you work from." icon={UserCog}>
        <div className="grid gap-3 p-4 sm:grid-cols-2">
          <Field label="Country">
            <Select value={draft.country} onValueChange={(v) => set({ country: v })}>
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
            <Select value={draft.state} onValueChange={(v) => set({ state: v })}>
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
              onChange={(e) => set({ city: e.target.value })}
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

          <div className="sm:col-span-2">
            <Field label="Address">
              <Textarea
                value={draft.address}
                onChange={(e) => set({ address: e.target.value })}
                className="rounded-sm"
                rows={2}
              />
            </Field>
          </div>

          <div className="sm:col-span-2">
            <Field label="Internal notes">
              <Textarea
                value={draft.notes}
                onChange={(e) => set({ notes: e.target.value })}
                className="rounded-sm"
                rows={2}
              />
            </Field>
          </div>
        </div>
      </SectionCard>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-sm border border-border bg-secondary/40 p-3">
        <p className="text-[11.5px] text-muted-foreground">
          Signed in as <span className="font-medium text-foreground">{email}</span>
          {userId ? "" : " · session still loading"}
        </p>
        <div className="flex items-center gap-2">
          <Badge
            variant={isAdmin ? "default" : "secondary"}
            className="rounded-sm text-[10px] uppercase"
          >
            {isAdmin ? "admin access" : "staff access"}
          </Badge>
          <Button className="rounded-sm" disabled={busy} onClick={() => void save()}>
            {busy ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
            Save details
          </Button>
        </div>
      </div>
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
