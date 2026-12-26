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

import { supabase } from "@/integrations/supabase/client";
import { getMyAccess } from "@/lib/staff.functions";
import type { MyAccess, StaffMember } from "@/lib/staff.schema";

/**
 * STAFF SESSION — the control room's own sign-in.
 *
 * Buyers sign in at `/auth`; the house team signs in at `/admin/login`. Both
 * use the same Cloud account, but only an account holding the `admin` or
 * `staff` role may open the control room. `admin` sees every setting; `staff`
 * sees the dashboard and the order desk.
 */

const EMPTY: MyAccess = {
  userId: "",
  email: "",
  roles: [],
  isAdmin: false,
  isSuperAdmin: false,
  isStaff: false,
  member: null,
};

export interface StaffAuthValue {
  hydrated: boolean;
  signedIn: boolean;
  session: { email: string; signedInAt: string } | null;
  userId: string | null;
  email: string;
  isAdmin: boolean;
  isSuperAdmin: boolean;
  isStaff: boolean;
  member: StaffMember | null;
  roles: string[];
  refresh: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  signOut: () => void;
}

const StaffAuthContext = createContext<StaffAuthValue | null>(null);

export function StaffAuthProvider({ children }: { children: ReactNode }) {
  const [access, setAccess] = useState<MyAccess>(EMPTY);
  const [hydrated, setHydrated] = useState(false);
  const [signedInAt, setSignedInAt] = useState<string | null>(null);
  const mounted = useRef(true);

  const load = useCallback(async () => {
    const { data } = await supabase.auth.getSession();
    const user = data.session?.user ?? null;
    if (!user) {
      if (mounted.current) {
        setAccess(EMPTY);
        setSignedInAt(null);
        setHydrated(true);
      }
      return;
    }
    try {
      const next = await getMyAccess();
      if (mounted.current) {
        setAccess(next);
        setSignedInAt((prev) => prev ?? new Date().toISOString());
      }
    } catch {
      if (mounted.current) {
        setAccess({ ...EMPTY, userId: user.id, email: user.email ?? "" });
      }
    } finally {
      if (mounted.current) setHydrated(true);
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    void load();
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") {
        void load();
      }
    });
    return () => {
      mounted.current = false;
      data.subscription.unsubscribe();
    };
  }, [load]);

  const signIn = useCallback(
    async (email: string, password: string) => {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) return { ok: false, error: error.message };
      await load();
      return { ok: true };
    },
    [load],
  );

  const signOut = useCallback(() => {
    void supabase.auth.signOut();
    setAccess(EMPTY);
    setSignedInAt(null);
  }, []);

  const value = useMemo<StaffAuthValue>(
    () => ({
      hydrated,
      signedIn: access.userId.length > 0,
      session:
        access.userId.length > 0
          ? { email: access.email, signedInAt: signedInAt ?? new Date().toISOString() }
          : null,
      userId: access.userId || null,
      email: access.email,
      isAdmin: access.isAdmin,
      isSuperAdmin: access.isSuperAdmin,
      isStaff: access.isStaff,
      member: access.member,
      roles: access.roles,
      refresh: load,
      signIn,
      signOut,
    }),
    [hydrated, access, signedInAt, load, signIn, signOut],
  );

  return <StaffAuthContext.Provider value={value}>{children}</StaffAuthContext.Provider>;
}

export function useStaffAuth(): StaffAuthValue {
  const ctx = useContext(StaffAuthContext);
  if (!ctx) throw new Error("useStaffAuth must be used inside StaffAuthProvider");
  return ctx;
}

/** Back-compat alias used by the older console pages. */
export const useAdminAuth = useStaffAuth;
