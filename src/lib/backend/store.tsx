import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { seedAdminState } from "./seed";
import {
  partyKind,
  type AdminProduct,
  type AdminState,
  type CartReminder,
  type ColorDef,
  type CustomFieldDef,
  type Employee,
  type Enquiry,
  type Party,
  type PaymentMethodDef,
  type PreOrder,
  type PurchaseOrder,
  type SocialFeedItem,
  type SocialLink,
  type StoreSettings,
} from "./schema";

/**
 * BACKEND STORE — the only writer of house configuration.
 *
 * Everything the storefront renders is derived from this state. Today it
 * persists to `localStorage` under `dsp.admin.v1`; when Cloud is enabled the
 * same functions become server functions and the UI does not change.
 */

const ADMIN_KEY = "dsp.admin.v1";

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage blocked — the session keeps working in memory */
  }
}

export function newRecordId(prefix: string): string {
  return `${prefix}-${Math.floor(1000 + Math.random() * 8999)}`;
}

function mergeStored(stored: Partial<AdminState> | null): AdminState {
  const base = seedAdminState();
  if (!stored) return base;
  return {
    ...base,
    ...stored,
    settings: { ...base.settings, ...(stored.settings ?? {}) },
    products: stored.products ?? base.products,
    colors: stored.colors ?? base.colors,
    parties: stored.parties ?? base.parties,
    employees: stored.employees ?? base.employees,
    purchaseOrders: stored.purchaseOrders ?? base.purchaseOrders,
    preOrders: stored.preOrders ?? base.preOrders,
    enquiries: stored.enquiries ?? base.enquiries,
    reminders: stored.reminders ?? base.reminders,
  };
}

interface AdminStoreValue extends AdminState {
  hydrated: boolean;
  activeProducts: AdminProduct[];
  activeColors: ColorDef[];
  suppliers: Party[];
  weavers: Party[];
  videoEmployees: Employee[];
  updateSettings: (patch: Partial<StoreSettings>) => void;
  updatePaymentMethod: (id: string, patch: Partial<PaymentMethodDef>) => void;
  updateSocial: (id: string, patch: Partial<SocialLink>) => void;
  updateFeed: (id: string, patch: Partial<SocialFeedItem>) => void;
  addCustomField: (field: Omit<CustomFieldDef, "id">) => void;
  updateCustomField: (id: string, patch: Partial<CustomFieldDef>) => void;
  removeCustomField: (id: string) => void;
  addProduct: (product: AdminProduct) => void;
  updateProduct: (id: string, patch: Partial<AdminProduct>) => void;
  removeProduct: (id: string) => void;
  addColor: (color: Omit<ColorDef, "id">) => void;
  updateColor: (id: string, patch: Partial<ColorDef>) => void;
  removeColor: (id: string) => void;
  addParty: (party: Party) => void;
  updateParty: (id: string, patch: Partial<Party>) => void;
  removeParty: (id: string) => void;
  addEmployee: (employee: Employee) => void;
  updateEmployee: (id: string, patch: Partial<Employee>) => void;
  removeEmployee: (id: string) => void;
  addPurchaseOrder: (order: PurchaseOrder) => void;
  updatePurchaseOrder: (id: string, patch: Partial<PurchaseOrder>) => void;
  removePurchaseOrder: (id: string) => void;
  addPreOrder: (order: PreOrder) => void;
  updatePreOrder: (id: string, patch: Partial<PreOrder>) => void;
  addEnquiry: (enquiry: Enquiry) => void;
  updateEnquiry: (id: string, patch: Partial<Enquiry>) => void;
  addReminder: (reminder: CartReminder) => void;
  markReminderSent: (id: string) => void;
  resetDemo: () => void;
}

const AdminContext = createContext<AdminStoreValue | null>(null);

export function AdminProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AdminState>(() => seedAdminState());
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setState(mergeStored(readJson<Partial<AdminState> | null>(ADMIN_KEY, null)));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) writeJson(ADMIN_KEY, state);
  }, [state, hydrated]);

  const updateSettings = useCallback((patch: Partial<StoreSettings>) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));
  }, []);

  const updatePaymentMethod = useCallback((id: string, patch: Partial<PaymentMethodDef>) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        paymentMethods: prev.settings.paymentMethods.map((m) =>
          m.id === id ? { ...m, ...patch } : m,
        ),
      },
    }));
  }, []);

  const updateSocial = useCallback((id: string, patch: Partial<SocialLink>) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        socials: prev.settings.socials.map((s) => (s.id === id ? { ...s, ...patch } : s)),
      },
    }));
  }, []);

  const updateFeed = useCallback((id: string, patch: Partial<SocialFeedItem>) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        socialFeed: prev.settings.socialFeed.map((f) => (f.id === id ? { ...f, ...patch } : f)),
      },
    }));
  }, []);

  const addCustomField = useCallback((field: Omit<CustomFieldDef, "id">) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        customFields: [...prev.settings.customFields, { ...field, id: newRecordId("cf") }],
      },
    }));
  }, []);

  const updateCustomField = useCallback((id: string, patch: Partial<CustomFieldDef>) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        customFields: prev.settings.customFields.map((f) => (f.id === id ? { ...f, ...patch } : f)),
      },
    }));
  }, []);

  const removeCustomField = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        customFields: prev.settings.customFields.filter((f) => f.id !== id),
      },
    }));
  }, []);

  const addProduct = useCallback((product: AdminProduct) => {
    setState((prev) => ({ ...prev, products: [product, ...prev.products] }));
  }, []);

  const updateProduct = useCallback((id: string, patch: Partial<AdminProduct>) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  }, []);

  const removeProduct = useCallback((id: string) => {
    setState((prev) => ({ ...prev, products: prev.products.filter((p) => p.id !== id) }));
  }, []);

  const addColor = useCallback((color: Omit<ColorDef, "id">) => {
    setState((prev) => ({
      ...prev,
      colors: [...prev.colors, { ...color, id: newRecordId("cl") }],
    }));
  }, []);

  const updateColor = useCallback((id: string, patch: Partial<ColorDef>) => {
    setState((prev) => ({
      ...prev,
      colors: prev.colors.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
  }, []);

  const removeColor = useCallback((id: string) => {
    setState((prev) => ({ ...prev, colors: prev.colors.filter((c) => c.id !== id) }));
  }, []);

  const addParty = useCallback((party: Party) => {
    setState((prev) => ({ ...prev, parties: [party, ...prev.parties] }));
  }, []);

  const updateParty = useCallback((id: string, patch: Partial<Party>) => {
    setState((prev) => ({
      ...prev,
      parties: prev.parties.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  }, []);

  const removeParty = useCallback((id: string) => {
    setState((prev) => ({ ...prev, parties: prev.parties.filter((p) => p.id !== id) }));
  }, []);

  const addEmployee = useCallback((employee: Employee) => {
    setState((prev) => ({ ...prev, employees: [employee, ...prev.employees] }));
  }, []);

  const updateEmployee = useCallback((id: string, patch: Partial<Employee>) => {
    setState((prev) => ({
      ...prev,
      employees: prev.employees.map((e) => (e.id === id ? { ...e, ...patch } : e)),
    }));
  }, []);

  const removeEmployee = useCallback((id: string) => {
    setState((prev) => ({ ...prev, employees: prev.employees.filter((e) => e.id !== id) }));
  }, []);

  const addPurchaseOrder = useCallback((order: PurchaseOrder) => {
    setState((prev) => ({ ...prev, purchaseOrders: [order, ...prev.purchaseOrders] }));
  }, []);

  const updatePurchaseOrder = useCallback((id: string, patch: Partial<PurchaseOrder>) => {
    setState((prev) => ({
      ...prev,
      purchaseOrders: prev.purchaseOrders.map((o) => (o.id === id ? { ...o, ...patch } : o)),
    }));
  }, []);

  const removePurchaseOrder = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      purchaseOrders: prev.purchaseOrders.filter((o) => o.id !== id),
    }));
  }, []);

  const addPreOrder = useCallback((order: PreOrder) => {
    setState((prev) => ({ ...prev, preOrders: [order, ...prev.preOrders] }));
  }, []);

  const updatePreOrder = useCallback((id: string, patch: Partial<PreOrder>) => {
    setState((prev) => ({
      ...prev,
      preOrders: prev.preOrders.map((o) => (o.id === id ? { ...o, ...patch } : o)),
    }));
  }, []);

  const addEnquiry = useCallback((enquiry: Enquiry) => {
    setState((prev) => ({ ...prev, enquiries: [enquiry, ...prev.enquiries] }));
  }, []);

  const updateEnquiry = useCallback((id: string, patch: Partial<Enquiry>) => {
    setState((prev) => ({
      ...prev,
      enquiries: prev.enquiries.map((e) => (e.id === id ? { ...e, ...patch } : e)),
    }));
  }, []);

  const addReminder = useCallback((reminder: CartReminder) => {
    setState((prev) => ({ ...prev, reminders: [reminder, ...prev.reminders] }));
  }, []);

  const markReminderSent = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      reminders: prev.reminders.map((r) => (r.id === id ? { ...r, sent: true } : r)),
    }));
  }, []);

  const resetDemo = useCallback(() => {
    setState(seedAdminState());
  }, []);

  const activeProducts = useMemo(() => state.products.filter((p) => p.active), [state.products]);
  const activeColors = useMemo(() => state.colors.filter((c) => c.active), [state.colors]);
  const suppliers = useMemo(
    () => state.parties.filter((p) => partyKind(p) === "supplier"),
    [state.parties],
  );
  const weavers = useMemo(
    () => state.parties.filter((p) => partyKind(p) === "weaver"),
    [state.parties],
  );
  const videoEmployees = useMemo(
    () => state.employees.filter((e) => e.canTakeVideoCalls && e.status === "active"),
    [state.employees],
  );

  const value: AdminStoreValue = {
    ...state,
    hydrated,
    activeProducts,
    activeColors,
    suppliers,
    weavers,
    videoEmployees,
    updateSettings,
    updatePaymentMethod,
    updateSocial,
    updateFeed,
    addCustomField,
    updateCustomField,
    removeCustomField,
    addProduct,
    updateProduct,
    removeProduct,
    addColor,
    updateColor,
    removeColor,
    addParty,
    updateParty,
    removeParty,
    addEmployee,
    updateEmployee,
    removeEmployee,
    addPurchaseOrder,
    updatePurchaseOrder,
    removePurchaseOrder,
    addPreOrder,
    updatePreOrder,
    addEnquiry,
    updateEnquiry,
    addReminder,
    markReminderSent,
    resetDemo,
  };

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}

export function useAdmin(): AdminStoreValue {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error("useAdmin must be used inside AdminProvider");
  return ctx;
}

/** Storefront helper: only designs the house has published. */
export function useProducts(): AdminProduct[] {
  return useAdmin().activeProducts;
}

/** Storefront helper: the live configuration. */
export function useSettings(): StoreSettings {
  return useAdmin().settings;
}
