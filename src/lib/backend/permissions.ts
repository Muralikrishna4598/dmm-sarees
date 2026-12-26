import { useStaffAuth } from "./auth";
import type { AdminPermissions } from "./schema";
import { useAdmin } from "./store";

/**
 * PERMISSIONS
 *
 * Two levels of staff access sit above the storefront:
 *
 *  - **Super admin** — the owner. Always has every switch, and is the only
 *    person who can change the switches themselves.
 *  - **Admin** — an employee the owner has trusted with the control room. They
 *    get exactly the switches the owner left on in the super-admin panel.
 *
 * `usePermissions()` resolves the two into one object, so a page asks
 * `can.editInventory` and never has to know which role is looking at it.
 */

export const ALL_PERMISSIONS: AdminPermissions = {
  editInventory: true,
  publishProducts: true,
  editPricing: true,
  viewCosts: true,
  editPayments: true,
  editStoreSettings: true,
  editTeam: true,
  manageParties: true,
  manageCategories: true,
  deleteRecords: true,
};

export const NO_PERMISSIONS: AdminPermissions = {
  editInventory: false,
  publishProducts: false,
  editPricing: false,
  viewCosts: false,
  editPayments: false,
  editStoreSettings: false,
  editTeam: false,
  manageParties: false,
  manageCategories: false,
  deleteRecords: false,
};

export const PERMISSION_ROWS: Array<{
  key: keyof AdminPermissions;
  label: string;
  hint: string;
}> = [
  {
    key: "editInventory",
    label: "Add and edit designs",
    hint: "Create designs, change photos, stock and details.",
  },
  {
    key: "publishProducts",
    label: "Publish to the storefront",
    hint: "Flip a design live or hide it from buyers.",
  },
  {
    key: "viewCosts",
    label: "See bare cost and margin",
    hint: "Off hides weaver cost, landing cost and margin columns.",
  },
  {
    key: "editPricing",
    label: "Change prices and GST",
    hint: "Selling price, MRP, bundle discount, GST rate and freight.",
  },
  {
    key: "editPayments",
    label: "Manage payment methods",
    hint: "Turn UPI, card, NEFT or COD on and off, and set the advance rule.",
  },
  {
    key: "editStoreSettings",
    label: "Change store settings",
    hint: "Identity, buying rules, packing, slots and notifications.",
  },
  {
    key: "editTeam",
    label: "Manage the team",
    hint: "Add employees, set salaries and grant access levels.",
  },
  {
    key: "manageParties",
    label: "Manage suppliers and weavers",
    hint: "Party records, GSTIN, rates and who handles them.",
  },
  {
    key: "manageCategories",
    label: "Manage categories and SKU series",
    hint: "Add sourcing families and reset their running numbers.",
  },
  {
    key: "deleteRecords",
    label: "Delete records",
    hint: "Remove designs, parties, packs and employees for good.",
  },
];

/** The effective permissions for whoever is signed in right now. */
export function usePermissions(): AdminPermissions {
  const { settings } = useAdmin();
  const { isSuperAdmin } = useStaffAuth();
  if (isSuperAdmin) return ALL_PERMISSIONS;
  return { ...NO_PERMISSIONS, ...(settings.permissions ?? {}) };
}
