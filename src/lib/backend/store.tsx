import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { usePlatformActions, type PlatformActions } from "./platform-actions";
import { seedAdminState } from "./platform-seed";
import {
  partyKind,
  type AdminProduct,
  type AdminState,
  type BundlePack,
  type CartReminder,
  type CategoryDef,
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

export type { NewCompanyInput } from "./platform-actions";
import { formatSku } from "./sku";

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
    settings: {
      ...base.settings,
      ...(stored.settings ?? {}),
      permissions: { ...base.settings.permissions, ...(stored.settings?.permissions ?? {}) },
      modules: { ...base.settings.modules, ...(stored.settings?.modules ?? {}) },
    },
    products: (stored.products ?? base.products).map((p) => ({
      ...p,
      sellMode: p.sellMode ?? "both",
      categoryId: p.categoryId ?? base.categories[0]!.id,
      sku: p.sku ?? p.code,
    })),
    bundlePacks: stored.bundlePacks ?? base.bundlePacks,
    colors: stored.colors ?? base.colors,
    categories: stored.categories ?? base.categories,
    parties: stored.parties ?? base.parties,
    employees: stored.employees ?? base.employees,
    purchaseOrders: stored.purchaseOrders ?? base.purchaseOrders,
    preOrders: stored.preOrders ?? base.preOrders,
    enquiries: stored.enquiries ?? base.enquiries,
    reminders: stored.reminders ?? base.reminders,
    platform: stored.platform
      ? {
          ...base.platform,
          ...stored.platform,
          settings: { ...base.platform.settings, ...(stored.platform.settings ?? {}) },
        }
      : base.platform,
  };
}

interface AdminStoreValue extends AdminState, PlatformActions {
  hydrated: boolean;
  activeProducts: AdminProduct[];
  activePacks: BundlePack[];
  activeColors: ColorDef[];
  suppliers: Party[];
  weavers: Party[];
  videoEmployees: Employee[];
  addBundlePack: (pack: BundlePack) => void;
  updateBundlePack: (id: string, patch: Partial<BundlePack>) => void;
  removeBundlePack: (id: string) => void;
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
  addCategory: (category: Omit<CategoryDef, "id">) => void;
  updateCategory: (id: string, patch: Partial<CategoryDef>) => void;
  removeCategory: (id: string) => void;
  /** Take the next SKU in a category's series and advance its counter. */
  allocateSku: (categoryId: string) => string;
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
  /** Latest state for handlers that must read before they write (SKU series). */
  const stateRef = useRef(state);
  stateRef.current = state;
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setState(mergeStored(readJson<Partial<AdminState> | null>(ADMIN_KEY, null)));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) writeJson(ADMIN_KEY, state);
  }, [state, hydrated]);

  const platform = usePlatformActions(state, setState, hydrated);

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

  const addBundlePack = useCallback((pack: BundlePack) => {
    setState((prev) => ({ ...prev, bundlePacks: [pack, ...prev.bundlePacks] }));
  }, []);

  const updateBundlePack = useCallback((id: string, patch: Partial<BundlePack>) => {
    setState((prev) => ({
      ...prev,
      bundlePacks: prev.bundlePacks.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  }, []);

  const removeBundlePack = useCallback((id: string) => {
    setState((prev) => ({ ...prev, bundlePacks: prev.bundlePacks.filter((p) => p.id !== id) }));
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

  const addCategory = useCallback((category: Omit<CategoryDef, "id">) => {
    setState((prev) => ({
      ...prev,
      categories: [...prev.categories, { ...category, id: newRecordId("cat") }],
    }));
  }, []);

  const updateCategory = useCallback((id: string, patch: Partial<CategoryDef>) => {
    setState((prev) => ({
      ...prev,
      categories: prev.categories.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
  }, []);

  const removeCategory = useCallback((id: string) => {
    setState((prev) => ({ ...prev, categories: prev.categories.filter((c) => c.id !== id) }));
  }, []);

  /**
   * Hand out the next SKU in a family and move that family's counter on. The
   * ref keeps two allocations in the same tick from handing out one number.
   */
  const allocateSku = useCallback((categoryId: string): string => {
    const category = stateRef.current.categories.find((c) => c.id === categoryId);
    if (!category) return "";
    const sku = formatSku(category.prefix, category.nextNumber, category.padding);
    const advanced = stateRef.current.categories.map((c) =>
      c.id === categoryId ? { ...c, nextNumber: c.nextNumber + 1 } : c,
    );
    stateRef.current = { ...stateRef.current, categories: advanced };
    setState((prev) => ({ ...prev, categories: advanced }));
    return sku;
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
  const activePacks = useMemo(
    () => state.bundlePacks.filter((p) => p.active && p.sareeIds.length > 0),
    [state.bundlePacks],
  );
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
    ...platform,
    hydrated,
    activeProducts,
    activePacks,
    activeColors,
    suppliers,
    weavers,
    videoEmployees,
    addBundlePack,
    updateBundlePack,
    removeBundlePack,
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
    addCategory,
    updateCategory,
    removeCategory,
    allocateSku,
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
