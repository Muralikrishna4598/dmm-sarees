import { useCallback, useEffect, useMemo } from "react";
import type { Dispatch, SetStateAction } from "react";

import { seedCompanyStore } from "./platform-seed";
import type {
  AdminState,
  Company,
  CompanyPayment,
  CompanyPlanId,
  CompanyStatus,
  CompanyStore,
  PlatformPlan,
  PlatformSettings,
} from "./schema";

/**
 * PLATFORM ACTIONS — the super admin's side of the house.
 *
 * The active company's store sits at the top level of `AdminState` so every
 * existing page keeps reading `products`, `settings`, … unchanged. These
 * actions create and switch houses, and mirror the live store back into
 * `platform.companies` so switching never loses an edit.
 */

/** The tenant slice of the state — everything one company owns. */
export function storeSlice(state: AdminState): CompanyStore {
  return {
    settings: state.settings,
    products: state.products,
    bundlePacks: state.bundlePacks,
    colors: state.colors,
    categories: state.categories,
    parties: state.parties,
    employees: state.employees,
    purchaseOrders: state.purchaseOrders,
    preOrders: state.preOrders,
    enquiries: state.enquiries,
    reminders: state.reminders,
  };
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function initialsOf(value: string): string {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function addDays(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

/** What the platform owner types when opening a new house. */
export interface NewCompanyInput {
  name: string;
  adminName: string;
  adminEmail: string;
  adminPhone: string;
  city: string;
  state: string;
  gstin: string;
  planId: CompanyPlanId;
  status: CompanyStatus;
  notes: string;
}

export interface PlatformActions {
  activeCompany: Company;
  switchCompany: (id: string) => void;
  createCompany: (input: NewCompanyInput) => string;
  updateCompany: (id: string, patch: Partial<Company>) => void;
  removeCompany: (id: string) => void;
  recordCompanyPayment: (id: string, payment: Omit<CompanyPayment, "id">) => void;
  updatePlan: (id: CompanyPlanId, patch: Partial<PlatformPlan>) => void;
  updatePlatformSettings: (patch: Partial<PlatformSettings>) => void;
}

export function usePlatformActions(
  state: AdminState,
  setState: Dispatch<SetStateAction<AdminState>>,
  hydrated: boolean,
): PlatformActions {
  useEffect(() => {
    if (!hydrated) return;
    setState((prev) => {
      const index = prev.platform.companies.findIndex(
        (c) => c.id === prev.platform.activeCompanyId,
      );
      if (index < 0) return prev;
      const live = storeSlice(prev);
      const current = prev.platform.companies[index]!.store;
      if (JSON.stringify(current) === JSON.stringify(live)) return prev;
      const companies = prev.platform.companies.map((company, i) =>
        i === index ? { ...company, store: live } : company,
      );
      return { ...prev, platform: { ...prev.platform, companies } };
    });
  }, [hydrated, setState]);

  const switchCompany = useCallback(
    (id: string) => {
      setState((prev) => {
        const company = prev.platform.companies.find((c) => c.id === id);
        if (!company) return prev;
        return {
          ...prev,
          ...company.store,
          platform: { ...prev.platform, activeCompanyId: id },
        };
      });
    },
    [setState],
  );

  const createCompany = useCallback(
    (input: NewCompanyInput): string => {
      const id = `co-${Math.floor(1000 + Math.random() * 8999)}`;
      setState((prev) => {
        const plan =
          prev.platform.plans.find((p) => p.id === input.planId) ?? prev.platform.plans[0]!;
        const blank = seedCompanyStore();
        const store: CompanyStore = {
          ...blank,
          settings: {
            ...blank.settings,
            storeName: input.name,
            email: input.adminEmail,
            phone: input.adminPhone,
            gstin: input.gstin,
            address: [input.city, input.state].filter(Boolean).join(", "),
            brand: { ...blank.settings.brand, markText: initialsOf(input.name) },
            permissions: prev.platform.settings.defaultPermissions,
            modules: prev.platform.settings.defaultModules,
          },
          products: [],
          bundlePacks: [],
          parties: [],
          employees: [],
          purchaseOrders: [],
          preOrders: [],
          enquiries: [],
          reminders: [],
        };
        const company: Company = {
          id,
          name: input.name,
          slug: slugify(input.name),
          status: input.status,
          planId: plan.id,
          monthlyFee: plan.monthlyFee,
          joinedAt: new Date().toISOString().slice(0, 10),
          nextDueAt: addDays(30),
          adminName: input.adminName,
          adminEmail: input.adminEmail,
          adminPhone: input.adminPhone,
          city: input.city,
          state: input.state,
          gstin: input.gstin,
          limits: plan.limits,
          notes: input.notes,
          store,
          payments: [],
        };
        return {
          ...prev,
          platform: { ...prev.platform, companies: [...prev.platform.companies, company] },
        };
      });
      return id;
    },
    [setState],
  );

  const updateCompany = useCallback(
    (id: string, patch: Partial<Company>) => {
      setState((prev) => ({
        ...prev,
        platform: {
          ...prev.platform,
          companies: prev.platform.companies.map((c) => (c.id === id ? { ...c, ...patch } : c)),
        },
      }));
    },
    [setState],
  );

  const removeCompany = useCallback(
    (id: string) => {
      setState((prev) => {
        if (prev.platform.companies.length <= 1) return prev;
        const companies = prev.platform.companies.filter((c) => c.id !== id);
        const activeCompanyId =
          prev.platform.activeCompanyId === id
            ? (companies[0]?.id ?? prev.platform.activeCompanyId)
            : prev.platform.activeCompanyId;
        return { ...prev, platform: { ...prev.platform, companies, activeCompanyId } };
      });
    },
    [setState],
  );

  const recordCompanyPayment = useCallback(
    (id: string, payment: Omit<CompanyPayment, "id">) => {
      setState((prev) => ({
        ...prev,
        platform: {
          ...prev.platform,
          companies: prev.platform.companies.map((c) =>
            c.id === id
              ? {
                  ...c,
                  payments: [
                    { ...payment, id: `pay-${Math.floor(1000 + Math.random() * 8999)}` },
                    ...c.payments,
                  ],
                  nextDueAt: addDays(30),
                  status: c.status === "suspended" ? "active" : c.status,
                }
              : c,
          ),
        },
      }));
    },
    [setState],
  );

  const updatePlan = useCallback(
    (id: CompanyPlanId, patch: Partial<PlatformPlan>) => {
      setState((prev) => ({
        ...prev,
        platform: {
          ...prev.platform,
          plans: prev.platform.plans.map((p) => (p.id === id ? { ...p, ...patch } : p)),
        },
      }));
    },
    [setState],
  );

  const updatePlatformSettings = useCallback(
    (patch: Partial<PlatformSettings>) => {
      setState((prev) => ({
        ...prev,
        platform: { ...prev.platform, settings: { ...prev.platform.settings, ...patch } },
      }));
    },
    [setState],
  );

  const activeCompany = useMemo(() => {
    const list = state.platform.companies;
    return list.find((c) => c.id === state.platform.activeCompanyId) ?? list[0]!;
  }, [state.platform]);

  return {
    activeCompany,
    switchCompany,
    createCompany,
    updateCompany,
    removeCompany,
    recordCompanyPayment,
    updatePlan,
    updatePlatformSettings,
  };
}
