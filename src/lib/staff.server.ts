/* eslint-disable @typescript-eslint/no-explicit-any */
import { supabaseAdmin } from "@/integrations/supabase/client.server";

import type { StaffAccess, StaffMember } from "./staff.schema";

/**
 * STAFF REPOSITORY — server only.
 *
 * Accounts live in Cloud auth; the payroll/HR record lives in `public.staff`;
 * the access level lives in `public.user_roles` (`admin` / `staff` / `buyer`).
 * Everything here runs with the service role, so every caller must be
 * authorised by the server function before it reaches this module.
 */

const db = supabaseAdmin as any;

const COLUMNS =
  "id, user_id, name, email, phone, gender, role_title, department, employment_type, salary, joined, status, country, state, city, address, pincode, can_host_video, notes";

interface StaffRow {
  id: string;
  user_id: string | null;
  name: string | null;
  email: string | null;
  phone: string | null;
  gender: string | null;
  role_title: string | null;
  department: string | null;
  employment_type: string | null;
  salary: number | null;
  joined: string | null;
  status: string | null;
  country: string | null;
  state: string | null;
  city: string | null;
  address: string | null;
  pincode: string | null;
  can_host_video: boolean | null;
  notes: string | null;
}

function mapRow(row: StaffRow, isAdmin: boolean, isSuperAdmin: boolean): StaffMember {
  return {
    id: String(row.id),
    userId: row.user_id ?? null,
    name: String(row.name ?? ""),
    email: String(row.email ?? ""),
    phone: String(row.phone ?? ""),
    gender: (row.gender as StaffMember["gender"]) ?? "male",
    roleTitle: String(row.role_title ?? "Staff"),
    department: String(row.department ?? "Operations"),
    employmentType: (row.employment_type as StaffMember["employmentType"]) ?? "full-time",
    salary: Number(row.salary ?? 0),
    joined: row.joined ? String(row.joined).slice(0, 10) : "",
    status: (row.status as StaffMember["status"]) ?? "active",
    country: String(row.country ?? "India"),
    state: String(row.state ?? ""),
    city: String(row.city ?? ""),
    address: String(row.address ?? ""),
    pincode: String(row.pincode ?? ""),
    canHostVideo: Boolean(row.can_host_video),
    notes: String(row.notes ?? ""),
    isAdmin,
    isSuperAdmin,
    hasLogin: Boolean(row.user_id),
  };
}

/** Map of user id → role names, for every account that has a role. */
async function rolesByUser(): Promise<Map<string, string[]>> {
  const { data } = await db.from("user_roles").select("user_id, role");
  const map = new Map<string, string[]>();
  for (const row of (data ?? []) as Array<{ user_id: string; role: string }>) {
    const list = map.get(row.user_id) ?? [];
    list.push(row.role);
    map.set(row.user_id, list);
  }
  return map;
}

export async function listStaff(): Promise<StaffMember[]> {
  const { data, error } = await db
    .from("staff")
    .select(COLUMNS)
    .order("created_at", { ascending: true });
  if (error) throw new Error(error.message);
  const roles = await rolesByUser();
  return ((data ?? []) as StaffRow[]).map((row) => {
    const held = roles.get(String(row.user_id)) ?? [];
    const superAdmin = held.includes("super_admin");
    return mapRow(row, superAdmin || held.includes("admin"), superAdmin);
  });
}

export async function staffForUser(userId: string): Promise<StaffMember | null> {
  const { data } = await db.from("staff").select(COLUMNS).eq("user_id", userId).maybeSingle();
  if (!data) return null;
  const roles = await rolesFor(userId);
  const superAdmin = roles.includes("super_admin");
  return mapRow(data as StaffRow, superAdmin || roles.includes("admin"), superAdmin);
}

export async function rolesFor(userId: string): Promise<string[]> {
  const { data } = await db.from("user_roles").select("role").eq("user_id", userId);
  return ((data ?? []) as Array<{ role: string }>).map((row) => row.role);
}

/** True when at least one account already holds an admin-level role. */
export async function anyAdminExists(): Promise<boolean> {
  const { data } = await db
    .from("user_roles")
    .select("user_id")
    .in("role", ["super_admin", "admin"])
    .limit(1);
  return ((data ?? []) as unknown[]).length > 0;
}

/** How many owners hold the super-admin role — never let this reach zero. */
export async function countSuperAdmins(): Promise<number> {
  const { data } = await db.from("user_roles").select("user_id").eq("role", "super_admin");
  return ((data ?? []) as unknown[]).length;
}

/** Authorise the caller with their own (RLS-scoped) client. */
export async function callerIsAdmin(client: unknown, userId: string): Promise<boolean> {
  const scoped = client as any;
  const { data, error } = await scoped.from("user_roles").select("role").eq("user_id", userId);
  if (error) return false;
  return ((data ?? []) as Array<{ role: string }>).some(
    (row) => row.role === "admin" || row.role === "super_admin",
  );
}

/** Only the owner may change the permission switches themselves. */
export async function callerIsSuperAdmin(client: unknown, userId: string): Promise<boolean> {
  const scoped = client as any;
  const { data, error } = await scoped.from("user_roles").select("role").eq("user_id", userId);
  if (error) return false;
  return ((data ?? []) as Array<{ role: string }>).some((row) => row.role === "super_admin");
}

export async function createAuthUser(
  email: string,
  password: string,
  name: string,
): Promise<string> {
  const { data, error } = await supabaseAdmin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { name },
  });
  if (error) throw new Error(error.message);
  if (!data.user) throw new Error("The account could not be created.");
  return data.user.id;
}

export async function findAuthUserByEmail(email: string): Promise<string | null> {
  const target = email.trim().toLowerCase();
  for (let page = 1; page <= 5; page += 1) {
    const { data, error } = await supabaseAdmin.auth.admin.listUsers({ page, perPage: 200 });
    if (error) return null;
    const found = data.users.find((user) => (user.email ?? "").toLowerCase() === target);
    if (found) return found.id;
    if (data.users.length < 200) return null;
  }
  return null;
}

export async function removeAuthUser(userId: string): Promise<void> {
  await supabaseAdmin.auth.admin.deleteUser(userId);
}

export async function setRole(
  userId: string,
  role: "super_admin" | "admin" | "staff" | "buyer",
  enabled: boolean,
): Promise<void> {
  if (enabled) {
    const { error } = await db.from("user_roles").insert({ user_id: userId, role });
    if (error && !/duplicate key/i.test(error.message)) throw new Error(error.message);
    return;
  }
  const { error } = await db.from("user_roles").delete().eq("user_id", userId).eq("role", role);
  if (error) throw new Error(error.message);
}

/**
 * Apply an access level as a ladder: super admin also holds admin and staff, an
 * admin also holds staff. Existing row-level policies key off `admin`/`staff`,
 * so the ladder keeps them working without rewriting every policy.
 */
export async function applyAccess(userId: string, level: StaffAccess): Promise<void> {
  const wantsSuper = level === "super-admin";
  const wantsAdmin = wantsSuper || level === "admin";
  const wantsStaff = wantsAdmin || level === "staff";
  await setRole(userId, "super_admin", wantsSuper);
  await setRole(userId, "admin", wantsAdmin);
  await setRole(userId, "staff", wantsStaff);
}

export async function insertStaffRow(values: Record<string, unknown>): Promise<string> {
  const { data, error } = await db
    .from("staff")
    .insert({ ...values, updated_at: new Date().toISOString() })
    .select("id")
    .single();
  if (error) throw new Error(error.message);
  return String((data as { id: string }).id);
}

export async function upsertStaffRow(values: Record<string, unknown>): Promise<void> {
  const { error } = await db
    .from("staff")
    .upsert({ ...values, updated_at: new Date().toISOString() }, { onConflict: "user_id" });
  if (error) throw new Error(error.message);
}

export async function patchStaffRow(id: string, patch: Record<string, unknown>): Promise<void> {
  const { error } = await db
    .from("staff")
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw new Error(error.message);
}

export async function deleteStaffRow(id: string): Promise<void> {
  const { error } = await db.from("staff").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

export async function staffRowById(id: string): Promise<{ userId: string | null } | null> {
  const { data } = await db.from("staff").select("id, user_id").eq("id", id).maybeSingle();
  if (!data) return null;
  return { userId: (data as { user_id: string | null }).user_id ?? null };
}

/** Convert the validated profile payload into database column names. */
export function toColumns(profile: {
  name: string;
  phone: string;
  gender: string;
  roleTitle: string;
  department: string;
  employmentType: string;
  salary: number;
  joined: string;
  country: string;
  state: string;
  city: string;
  address: string;
  pincode: string;
  canHostVideo: boolean;
  notes: string;
}): Record<string, unknown> {
  return {
    name: profile.name,
    phone: profile.phone,
    gender: profile.gender,
    role_title: profile.roleTitle,
    department: profile.department,
    employment_type: profile.employmentType,
    salary: profile.salary,
    ...(profile.joined ? { joined: profile.joined } : {}),
    country: profile.country,
    state: profile.state,
    city: profile.city,
    address: profile.address,
    pincode: profile.pincode,
    can_host_video: profile.canHostVideo,
    notes: profile.notes,
  };
}
