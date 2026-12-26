import { z } from "zod";

/**
 * STAFF CONTRACT — shared by the browser and the server functions.
 *
 * Nothing here touches the network or the database, so it is safe to import
 * from a route component as well as from a `.functions.ts` wrapper.
 */

export type StaffGender = "male" | "female" | "other";
export type StaffEmployment = "full-time" | "part-time" | "contract";
export type StaffStatus = "active" | "on-leave" | "inactive";
export type StaffAccess = "super-admin" | "admin" | "staff" | "none";

export interface StaffMember {
  id: string;
  userId: string | null;
  name: string;
  email: string;
  phone: string;
  gender: StaffGender;
  roleTitle: string;
  department: string;
  employmentType: StaffEmployment;
  salary: number;
  joined: string;
  status: StaffStatus;
  country: string;
  state: string;
  city: string;
  address: string;
  pincode: string;
  canHostVideo: boolean;
  notes: string;
  isAdmin: boolean;
  isSuperAdmin: boolean;
  hasLogin: boolean;
}

export interface MyAccess {
  userId: string;
  email: string;
  roles: string[];
  isAdmin: boolean;
  isSuperAdmin: boolean;
  isStaff: boolean;
  member: StaffMember | null;
}

/* ------------------------------------------------------------------ options */

export const GENDER_OPTIONS: Array<{ value: StaffGender; label: string }> = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "other", label: "Other" },
];

export const EMPLOYMENT_OPTIONS: Array<{ value: StaffEmployment; label: string }> = [
  { value: "full-time", label: "Full time" },
  { value: "part-time", label: "Part time" },
  { value: "contract", label: "Contract" },
];

export const STATUS_OPTIONS: Array<{ value: StaffStatus; label: string }> = [
  { value: "active", label: "Active" },
  { value: "on-leave", label: "On leave" },
  { value: "inactive", label: "Inactive" },
];

/** Job roles offered in the employee form. */
export const ROLE_OPTIONS = [
  "Owner",
  "Manager",
  "Sales & wholesale desk",
  "Order desk",
  "Dispatch",
  "Packing",
  "Weaver relations",
  "Accounts",
  "Video host",
  "Store assistant",
] as const;

/** Sections of the business an employee belongs to. */
export const DEPARTMENT_OPTIONS = [
  "Management",
  "Sales",
  "Operations",
  "Packing & dispatch",
  "Procurement",
  "Accounts",
  "Customer care",
] as const;

export const ACCESS_OPTIONS: Array<{ value: StaffAccess; label: string; hint: string }> = [
  {
    value: "super-admin",
    label: "Super admin",
    hint: "Owner only. Every switch, plus the super-admin panel that sets them.",
  },
  {
    value: "admin",
    label: "Admin",
    hint: "The control room, limited to the switches the owner has left on.",
  },
  { value: "staff", label: "Staff", hint: "Dashboard and order desk only." },
  { value: "none", label: "No login", hint: "Payroll record only — cannot sign in." },
];

export const COUNTRY_OPTIONS = [
  "India",
  "Sri Lanka",
  "Nepal",
  "Bangladesh",
  "United Arab Emirates",
  "Singapore",
  "United Kingdom",
  "United States",
] as const;

export const STATE_OPTIONS = [
  "Andhra Pradesh",
  "Telangana",
  "Karnataka",
  "Tamil Nadu",
  "Kerala",
  "Maharashtra",
  "Gujarat",
  "Rajasthan",
  "Madhya Pradesh",
  "Uttar Pradesh",
  "West Bengal",
  "Odisha",
  "Delhi",
  "Punjab",
  "Haryana",
  "Bihar",
  "Assam",
] as const;

/* ------------------------------------------------------------------ schemas */

const emailSchema = z
  .string()
  .trim()
  .min(5)
  .max(160)
  .regex(/^[^@\s]+@[^@\s]+\.[^@\s]+$/, "Enter a valid email address");

export const staffProfileSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(80),
  phone: z.string().trim().max(24).default(""),
  gender: z.enum(["male", "female", "other"]).default("male"),
  roleTitle: z.string().trim().max(60).default("Staff"),
  department: z.string().trim().max(60).default("Operations"),
  employmentType: z.enum(["full-time", "part-time", "contract"]).default("full-time"),
  salary: z.number().min(0).max(100000000).default(0),
  joined: z.string().trim().max(20).default(""),
  country: z.string().trim().max(60).default("India"),
  state: z.string().trim().max(60).default(""),
  city: z.string().trim().max(60).default(""),
  address: z.string().trim().max(300).default(""),
  pincode: z.string().trim().max(12).default(""),
  canHostVideo: z.boolean().default(false),
  notes: z.string().trim().max(500).default(""),
});

export const accessLevelSchema = z.enum(["super-admin", "admin", "staff", "none"]);

export const staffCreateSchema = staffProfileSchema.extend({
  email: emailSchema,
  password: z.string().min(8, "Use at least 8 characters").max(72).optional(),
  accessLevel: accessLevelSchema.default("staff"),
});

export const staffUpdateSchema = staffProfileSchema.extend({
  id: z.string().min(1),
});

export const ownerSetupSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(80),
  email: emailSchema,
  password: z.string().min(8, "Use at least 8 characters").max(72),
});

/** Change one employee's access level (super admin, admin, staff or none). */
export const accessChangeSchema = z.object({
  id: z.string().min(1),
  accessLevel: accessLevelSchema,
});

export const idSchema = z.object({ id: z.string().min(1) });
