import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

/**
 * DASHBOARD ACCESS — a separate, gated URL (`/admin/login`).
 *
 * The storefront is open to buyers. The control room is not: it sits behind its
 * own sign-in page and never appears in the buyer navigation.
 *
 * This is a local demo session (browser storage), not a real account system.
 * When Cloud is enabled this becomes a real email/password sign-in with roles.
 */

const SESSION_KEY = "dsp.admin.session.v1";

export const DEMO_EMAIL = "owner@dharmavaramloomhouse.in";
export const DEMO_PASSWORD = "loomhouse";

export interface AdminSession {
  email: string;
  signedInAt: string;
}

interface AdminAuthValue {
  hydrated: boolean;
  session: AdminSession | null;
  signedIn: boolean;
  signIn: (email: string, password: string) => { ok: boolean; error?: string };
  signOut: () => void;
}

const AdminAuthContext = createContext<AdminAuthValue | null>(null);

function readSession(): AdminSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AdminSession;
    return parsed && typeof parsed.email === "string" ? parsed : null;
  } catch {
    return null;
  }
}

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AdminSession | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setSession(readSession());
    setHydrated(true);
  }, []);

  const signIn = useCallback((email: string, password: string) => {
    if (email.trim().toLowerCase() !== DEMO_EMAIL || password !== DEMO_PASSWORD) {
      return { ok: false, error: "That email and password do not match a house account." };
    }
    const next: AdminSession = { email: DEMO_EMAIL, signedInAt: new Date().toISOString() };
    setSession(next);
    try {
      window.localStorage.setItem(SESSION_KEY, JSON.stringify(next));
    } catch {
      /* session stays in memory for this tab */
    }
    return { ok: true };
  }, []);

  const signOut = useCallback(() => {
    setSession(null);
    try {
      window.localStorage.removeItem(SESSION_KEY);
    } catch {
      /* ignore */
    }
  }, []);

  const value = useMemo<AdminAuthValue>(
    () => ({ hydrated, session, signedIn: session !== null, signIn, signOut }),
    [hydrated, session, signIn, signOut],
  );

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
}

export function useAdminAuth(): AdminAuthValue {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error("useAdminAuth must be used inside AdminAuthProvider");
  return ctx;
}
