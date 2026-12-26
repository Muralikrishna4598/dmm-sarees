import { createServerFn } from "@tanstack/react-start";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

import {
  accessChangeSchema,
  idSchema,
  ownerSetupSchema,
  staffCreateSchema,
  staffProfileSchema,
  staffUpdateSchema,
} from "./staff.schema";
import {
  anyAdminExists,
  applyAccess,
  callerIsAdmin,
  callerIsSuperAdmin,
  countSuperAdmins,
  createAuthUser,
  deleteStaffRow,
  findAuthUserByEmail,
  insertStaffRow,
  listStaff,
  patchStaffRow,
  removeAuthUser,
  rolesFor,
  setRole,
  staffForUser,
  staffRowById,
  toColumns,
  upsertStaffRow,
} from "./staff.server";

/**
 * STAFF SERVER FUNCTIONS — thin wrappers only.
 * Every helper lives in `staff.server.ts` so the split transform stays safe.
 *
 * Two access levels above the storefront:
 *   super_admin — the owner. Everything, plus the panel that sets permissions.
 *   admin       — an employee, limited to the switches the owner left on.
 */

/** Public: does the house already have an owner account? */
export const getOwnerSetupStatus = createServerFn({ method: "GET" }).handler(async () => {
  return { adminExists: await anyAdminExists() };
});

/** Public, but only while no admin exists: create the first owner account. */
export const createOwnerAccount = createServerFn({ method: "POST" })
  .validator((data: unknown) => ownerSetupSchema.parse(data))
  .handler(async ({ data }) => {
    if (await anyAdminExists()) {
      throw new Error("This house already has an owner. Sign in instead.");
    }
    const userId = await createAuthUser(data.email, data.password, data.name);
    await applyAccess(userId, "super-admin");
    await upsertStaffRow({
      user_id: userId,
      name: data.name,
      email: data.email,
      role_title: "Owner",
      department: "Management",
      can_host_video: true,
    });
    return { ok: true as const, email: data.email };
  });

/** Who am I, and what may I do? */
export const getMyAccess = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const roles = await rolesFor(context.userId);
    const member = await staffForUser(context.userId);
    const claims = context.claims as { email?: string } | undefined;
    const isSuperAdmin = roles.includes("super_admin");
    return {
      userId: context.userId,
      email: claims?.email ?? member?.email ?? "",
      roles,
      isSuperAdmin,
      isAdmin: isSuperAdmin || roles.includes("admin"),
      isStaff: isSuperAdmin || roles.includes("admin") || roles.includes("staff"),
      member,
    };
  });

/** Edit my own record. The sign-in email is never editable here. */
export const updateMyProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data: unknown) => staffProfileSchema.parse(data))
  .handler(async ({ context, data }) => {
    const columns = toColumns(data);
    const existing = await staffForUser(context.userId);
    if (existing) {
      await patchStaffRow(existing.id, columns);
    } else {
      const claims = context.claims as { email?: string } | undefined;
      await upsertStaffRow({
        user_id: context.userId,
        email: claims?.email ?? "",
        ...columns,
      });
    }
    return { ok: true as const };
  });

/** Admin: the whole team, with payroll and access level. */
export const listStaffMembers = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    if (!(await callerIsAdmin(context.supabase, context.userId))) {
      throw new Error("Only an admin can read the team.");
    }
    return { members: await listStaff() };
  });

/** Admin: add an employee, optionally with a login and an access level. */
export const createStaffMember = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data: unknown) => staffCreateSchema.parse(data))
  .handler(async ({ context, data }) => {
    if (!(await callerIsAdmin(context.supabase, context.userId))) {
      throw new Error("Only an admin can add employees.");
    }
    if (data.accessLevel === "super-admin") {
      throw new Error("Only the owner can create another super admin.");
    }

    let userId: string | null = null;
    if (data.accessLevel !== "none") {
      if (!data.password) {
        throw new Error("Set a password so this employee can sign in.");
      }
      const existing = await findAuthUserByEmail(data.email);
      if (existing) {
        userId = existing;
      } else {
        userId = await createAuthUser(data.email, data.password, data.name);
      }
      await applyAccess(userId, data.accessLevel);
    }

    const id = await insertStaffRow({
      user_id: userId,
      email: data.email,
      ...toColumns(data),
    });

    return { ok: true as const, id };
  });

/** Admin: edit any employee record. */
export const updateStaffMember = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data: unknown) => staffUpdateSchema.parse(data))
  .handler(async ({ context, data }) => {
    if (!(await callerIsAdmin(context.supabase, context.userId))) {
      throw new Error("Only an admin can edit employees.");
    }
    await patchStaffRow(data.id, toColumns(data));
    return { ok: true as const };
  });

/**
 * Change one employee's access level. Only the owner may hand out or take back
 * the super-admin role, and the last super admin can never be demoted.
 */
export const setStaffAccess = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data: unknown) => accessChangeSchema.parse(data))
  .handler(async ({ context, data }) => {
    if (!(await callerIsAdmin(context.supabase, context.userId))) {
      throw new Error("Only an admin can change access.");
    }
    const row = await staffRowById(data.id);
    if (!row) throw new Error("That employee no longer exists.");
    if (!row.userId) throw new Error("This employee has no login yet — add one first.");

    const isSelf = row.userId === context.userId;
    const owner = await callerIsSuperAdmin(context.supabase, context.userId);
    const targetRoles = await rolesFor(row.userId);
    const targetIsSuper = targetRoles.includes("super_admin");

    if ((data.accessLevel === "super-admin" || targetIsSuper) && !owner) {
      throw new Error("Only the owner can change super-admin access.");
    }
    if (isSelf && data.accessLevel !== "super-admin" && targetIsSuper) {
      throw new Error("You cannot remove your own super-admin access.");
    }
    if (targetIsSuper && data.accessLevel !== "super-admin") {
      if ((await countSuperAdmins()) <= 1) {
        throw new Error("The house needs at least one super admin.");
      }
    }

    await applyAccess(row.userId, data.accessLevel);
    return { ok: true as const };
  });

/** Admin: remove an employee and their login. */
export const removeStaffMember = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data: unknown) => idSchema.parse(data))
  .handler(async ({ context, data }) => {
    if (!(await callerIsAdmin(context.supabase, context.userId))) {
      throw new Error("Only an admin can remove employees.");
    }
    const row = await staffRowById(data.id);
    if (!row) return { ok: true as const };
    if (row.userId === context.userId) {
      throw new Error("You cannot remove your own account.");
    }
    if (row.userId) {
      const roles = await rolesFor(row.userId);
      if (roles.includes("super_admin") && (await countSuperAdmins()) <= 1) {
        throw new Error("The house needs at least one super admin.");
      }
    }
    await deleteStaffRow(data.id);
    if (row.userId) {
      await setRole(row.userId, "super_admin", false);
      await setRole(row.userId, "admin", false);
      await setRole(row.userId, "staff", false);
      await removeAuthUser(row.userId);
    }
    return { ok: true as const };
  });
