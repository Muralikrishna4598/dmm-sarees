import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  Boxes,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Mail,
  ShieldCheck,
  User,
  UserCog,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useAdmin } from "@/lib/backend";
import { useStaffAuth } from "@/lib/backend/auth";
import { useStore } from "@/lib/store";
import { createOwnerAccount, getMyAccess, getOwnerSetupStatus } from "@/lib/staff.functions";

export const Route = createFileRoute("/admin_/login")({
  head: () => ({
    meta: [
      { title: "Staff Sign In — Loom House Control Room" },
      {
        name: "description",
        content:
          "Sign in to the Dharmavaram Loom House control room to manage inventory, orders, payments, suppliers and the team.",
      },
      { property: "og:title", content: "Staff Sign In — Loom House Control Room" },
      { property: "og:description", content: "Staff access to the loom house control room." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminLoginPage,
});

const FEATURES = [
  { icon: Boxes, text: "Inventory with photos, costing and piece / bundle sell modes" },
  { icon: ShieldCheck, text: "Order desk: payments, viewing slots, packing and dispatch" },
  { icon: Users, text: "Suppliers and weavers with GST status, rates and contacts" },
  { icon: UserCog, text: "Employees, roles, salaries and admin access you can revoke" },
];

function AdminLoginPage() {
  const { signIn, signOut, signedIn, isStaff, hydrated } = useStaffAuth();
  const { products } = useAdmin();
  const { orders } = useStore();
  const navigate = useNavigate();

  const [mode, setMode] = useState<"signin" | "setup" | "reset">("signin");
  const [adminExists, setAdminExists] = useState<boolean | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void getOwnerSetupStatus()
      .then((status) => {
        setAdminExists(status.adminExists);
        if (!status.adminExists) setMode("setup");
      })
      .catch(() => setAdminExists(true));
  }, []);

  useEffect(() => {
    if (hydrated && signedIn && isStaff) void navigate({ to: "/admin" });
  }, [hydrated, signedIn, isStaff, navigate]);

  async function submitSignIn(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const result = await signIn(email, password);
    if (!result.ok) {
      setError(result.error ?? "Sign in failed.");
      setBusy(false);
      return;
    }
    try {
      const access = await getMyAccess();
      if (!access.isStaff) {
        signOut();
        setError("That is a buyer account. Ask an admin to give it staff access.");
        setBusy(false);
        return;
      }
      void navigate({ to: "/admin" });
    } catch {
      setError("Signed in, but your access could not be verified. Try again.");
      setBusy(false);
    }
  }

  async function submitSetup(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await createOwnerAccount({ data: { name, email, password } });
      const result = await signIn(email, password);
      if (!result.ok) {
        setError(result.error ?? "Account created — sign in to continue.");
        setMode("signin");
        setBusy(false);
        return;
      }
      toast.success("Owner account created", { description: "Add your details next." });
      void navigate({ to: "/admin/profile" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Setup failed.");
      setBusy(false);
    }
  }

  async function submitReset(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/auth`,
      });
      if (resetError) throw resetError;
      toast.success("Reset link sent", { description: `Check ${email.trim()} for the link.` });
      setMode("signin");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send the reset link.");
    } finally {
      setBusy(false);
    }
  }

  const heading =
    mode === "setup"
      ? "Set up the owner account"
      : mode === "reset"
        ? "Reset your password"
        : "Sign in";

  const subheading =
    mode === "setup"
      ? "No admin exists yet. Create the owner account — you can add employees and grant admin access afterwards."
      : mode === "reset"
        ? "We will email you a secure link to set a new password."
        : "Use the work email an admin set up for you.";

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <aside className="silk-weave relative hidden flex-col overflow-hidden bg-primary p-10 text-primary-foreground lg:flex">
        <div className="flex items-center gap-2.5">
          <span className="grid size-10 place-items-center rounded-sm bg-primary-foreground/10 font-display text-lg">
            D
          </span>
          <span className="leading-tight">
            <span className="block font-display text-[15px]">Dharmavaram Loom House</span>
            <span className="block text-[9px] font-semibold tracking-[0.22em] text-gold uppercase">
              Control room
            </span>
          </span>
        </div>

        <div className="flex flex-1 items-center py-12">
          <div className="max-w-md">
            <h1 className="font-display text-4xl leading-[1.15]">
              Run the whole house from one desk.
            </h1>
            <p className="mt-3 max-w-sm text-[13px] leading-relaxed text-primary-foreground/70">
              Sarees, bundles, orders, payments, viewing slots, suppliers, weavers and the team —
              every rule the storefront follows is configured here.
            </p>

            <ul className="mt-9 max-w-sm space-y-3">
              {FEATURES.map((feature) => (
                <li
                  key={feature.text}
                  className="flex gap-2.5 text-[12.5px] text-primary-foreground/80"
                >
                  <feature.icon className="mt-0.5 size-4 shrink-0 text-gold" />
                  <span className="leading-relaxed">{feature.text}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div>
          <div className="grid max-w-sm grid-cols-3 gap-px overflow-hidden rounded-sm bg-primary-foreground/15">
            {[
              { value: String(products.length), label: "designs" },
              { value: String(orders.length), label: "orders" },
              { value: "100%", label: "configurable" },
            ].map((stat) => (
              <div key={stat.label} className="bg-primary px-3 py-3">
                <p className="tabular font-display text-xl">{stat.value}</p>
                <p className="text-[9.5px] tracking-[0.16em] text-primary-foreground/55 uppercase">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
          <p className="mt-6 text-[10.5px] text-primary-foreground/45">
            © {new Date().getFullYear()} Dharmavaram Loom House · Trade only · Staff access
          </p>
        </div>
      </aside>

      <main className="flex items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-[380px]">
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <span className="grid size-9 place-items-center rounded-sm bg-primary font-display text-base text-primary-foreground">
              D
            </span>
            <span className="leading-tight">
              <span className="block font-display text-[14px]">Dharmavaram Loom House</span>
              <span className="block text-[9px] font-semibold tracking-[0.2em] text-clay uppercase">
                Control room
              </span>
            </span>
          </div>

          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl">{heading}</h2>
              <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">{subheading}</p>
            </div>
            {adminExists && mode !== "reset" && (
              <button
                type="button"
                onClick={() => {
                  setMode(mode === "setup" ? "signin" : "setup");
                  setError("");
                }}
                className="mt-1 shrink-0 text-[11px] font-medium text-primary hover:underline"
              >
                {mode === "setup" ? "Sign in" : "First-time setup"}
              </button>
            )}
          </div>

          <form
            onSubmit={
              mode === "setup" ? submitSetup : mode === "reset" ? submitReset : submitSignIn
            }
            className="mt-6 space-y-4"
          >
            {mode === "setup" && (
              <div>
                <Label className="text-[10.5px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                  Your name
                </Label>
                <div className="relative mt-1.5">
                  <User className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Murali Krishna"
                    autoComplete="name"
                    required
                    className="h-10 rounded-sm pl-9"
                  />
                </div>
              </div>
            )}

            <div>
              <Label className="text-[10.5px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                Work email
              </Label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@dharmavaramloomhouse.in"
                  autoComplete="username"
                  required
                  className="h-10 rounded-sm pl-9"
                />
              </div>
            </div>

            {mode !== "reset" && (
              <div>
                <div className="flex items-center justify-between">
                  <Label className="text-[10.5px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                    Password
                  </Label>
                  {mode === "signin" && (
                    <button
                      type="button"
                      onClick={() => {
                        setMode("reset");
                        setError("");
                      }}
                      className="text-[11px] font-medium text-primary hover:underline"
                    >
                      Forgot credentials?
                    </button>
                  )}
                </div>
                <div className="relative mt-1.5">
                  <KeyRound className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete={mode === "setup" ? "new-password" : "current-password"}
                    required
                    className="h-10 rounded-sm pr-9 pl-9"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute top-1/2 right-2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                  </button>
                </div>
              </div>
            )}

            {error && (
              <p
                role="alert"
                className="rounded-sm bg-destructive/10 p-2.5 text-[12px] leading-relaxed text-destructive"
              >
                {error}
              </p>
            )}

            <Button type="submit" disabled={busy} className="h-10 w-full rounded-sm">
              {busy ? (
                <Loader2 className="size-4 animate-spin" />
              ) : mode === "setup" ? (
                <>
                  Create owner account <ArrowRight className="size-4" />
                </>
              ) : mode === "reset" ? (
                <>
                  Send reset link <ArrowRight className="size-4" />
                </>
              ) : (
                <>
                  Sign in <ArrowRight className="size-4" />
                </>
              )}
            </Button>

            {mode === "reset" && (
              <button
                type="button"
                onClick={() => {
                  setMode("signin");
                  setError("");
                }}
                className="w-full text-center text-[11.5px] font-medium text-muted-foreground hover:text-foreground"
              >
                Back to sign in
              </button>
            )}
          </form>

          <div className="mt-6 border-t border-border pt-4">
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              Access is decided by the role on the account, not by this page. Admins see every
              setting; staff see the dashboard and the order desk.
            </p>
            <p className="mt-3 text-[11.5px] text-muted-foreground">
              Buying instead?{" "}
              <Link to="/auth" className="font-medium text-primary hover:underline">
                Buyer sign in
              </Link>{" "}
              ·{" "}
              <Link to="/shop" className="font-medium text-primary hover:underline">
                Go to the shop
              </Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
