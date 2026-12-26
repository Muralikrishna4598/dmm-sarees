import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Building2, Lock, Mail, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { saveProfile } from "@/lib/cloud/orders";

export const Route = createFileRoute("/auth")({
  validateSearch: (search: Record<string, unknown>): { redirect?: string } => {
    const target = search["redirect"];
    return typeof target === "string" && target.startsWith("/") && !target.startsWith("//")
      ? { redirect: target }
      : {};
  },
  head: () => ({
    meta: [
      { title: "Trade Account Sign In — Dharmavaram Loom House" },
      {
        name: "description",
        content:
          "Sign in to your wholesale account to place saree orders, book viewing slots, follow packing and track dispatch.",
      },
      { property: "og:title", content: "Trade Account Sign In — Dharmavaram Loom House" },
      {
        property: "og:description",
        content: "Sign in to order sarees, book a viewing slot and track dispatch.",
      },
    ],
  }),
  component: AuthPage,
});

type Mode = "signin" | "signup";

function AuthPage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [business, setBusiness] = useState("");
  const [contact, setContact] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const destination = search.redirect ?? "/orders";

  useEffect(() => {
    void (async () => {
      const { data } = await supabase.auth.getSession();
      if (data.session) void navigate({ href: destination, replace: true });
    })();
  }, [destination, navigate]);

  async function signIn() {
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) {
      toast.error("Could not sign in", { description: error.message });
      return;
    }
    toast.success("Signed in");
    void navigate({ href: destination, replace: true });
  }

  async function signUp() {
    setBusy(true);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth`,
        data: { business, contact, phone },
      },
    });
    setBusy(false);
    if (error) {
      toast.error("Could not create the account", { description: error.message });
      return;
    }
    if (data.user && data.session) {
      await saveProfile(data.user.id, {
        business,
        contact,
        phone,
        gstin: "",
        address: "",
        city: "",
        state: "",
        pincode: "",
      }).catch(() => undefined);
      toast.success("Account created");
      void navigate({ href: destination, replace: true });
      return;
    }
    setSent(true);
  }

  const canSubmit =
    email.trim().length > 3 &&
    password.length >= 6 &&
    (mode === "signin" || business.trim().length > 1);

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_0.9fr] lg:items-center lg:py-16">
      <div>
        <p className="eyebrow text-clay">Trade account</p>
        <h1 className="mt-2 font-display text-3xl leading-tight sm:text-4xl">
          Sign in to your wholesale account
        </h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
          Orders, viewing slots, packing videos and dispatch tracking are held against your business
          account — never against a browser. Sign in to see your own ledger and nothing else.
        </p>

        <ul className="mt-6 space-y-3 text-[13px]">
          {[
            "Your orders and slots, saved to your business account.",
            "One 30-minute viewing slot per order, reschedule before it starts.",
            "Packing video and courier tracking for every dispatch.",
          ].map((line) => (
            <li key={line} className="flex gap-2 text-muted-foreground">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-leaf" />
              {line}
            </li>
          ))}
        </ul>

        <p className="mt-6 text-[11.5px] text-muted-foreground">
          Looking for the house control room?{" "}
          <Link to="/admin/login" className="underline underline-offset-2 hover:text-primary">
            Dashboard sign in
          </Link>
        </p>
      </div>

      <section className="rounded-sm border border-border bg-card p-5 sm:p-6">
        <div className="grid grid-cols-2 gap-1 rounded-sm bg-secondary/60 p-1">
          {(["signin", "signup"] as const).map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => {
                setMode(value);
                setSent(false);
              }}
              className={[
                "rounded-sm px-3 py-2 text-[12.5px] font-medium transition-colors",
                mode === value
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              ].join(" ")}
            >
              {value === "signin" ? "Sign in" : "Create account"}
            </button>
          ))}
        </div>

        {sent ? (
          <div className="mt-5 rounded-sm border border-leaf/30 bg-leaf/5 p-4">
            <p className="text-[13px] font-semibold">Confirm your email</p>
            <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">
              We sent a confirmation link to {email}. Open it, then sign in here to reach your
              ledger.
            </p>
            <Button
              variant="outline"
              className="mt-3 w-full rounded-sm"
              onClick={() => {
                setSent(false);
                setMode("signin");
              }}
            >
              Back to sign in
            </Button>
          </div>
        ) : (
          <div className="mt-5 space-y-3.5">
            {mode === "signup" && (
              <>
                <div>
                  <Label className="text-[11px] tracking-wide text-muted-foreground uppercase">
                    Business / shop name
                  </Label>
                  <div className="relative mt-1.5">
                    <Building2 className="absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      value={business}
                      onChange={(e) => setBusiness(e.target.value)}
                      placeholder="Sri Lakshmi Silks"
                      className="rounded-sm pl-9"
                    />
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <Label className="text-[11px] tracking-wide text-muted-foreground uppercase">
                      Contact person
                    </Label>
                    <Input
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      placeholder="Venkatesh Iyer"
                      className="mt-1.5 rounded-sm"
                    />
                  </div>
                  <div>
                    <Label className="text-[11px] tracking-wide text-muted-foreground uppercase">
                      Mobile
                    </Label>
                    <Input
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="98450 22110"
                      inputMode="tel"
                      className="mt-1.5 rounded-sm"
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <Label className="text-[11px] tracking-wide text-muted-foreground uppercase">
                Email
              </Label>
              <div className="relative mt-1.5">
                <Mail className="absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="orders@shop.in"
                  type="email"
                  autoComplete="email"
                  className="rounded-sm pl-9"
                />
              </div>
            </div>

            <div>
              <Label className="text-[11px] tracking-wide text-muted-foreground uppercase">
                Password
              </Label>
              <div className="relative mt-1.5">
                <Lock className="absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  type="password"
                  autoComplete={mode === "signin" ? "current-password" : "new-password"}
                  className="rounded-sm pl-9"
                />
              </div>
            </div>

            <Button
              className="w-full rounded-sm"
              disabled={!canSubmit || busy}
              onClick={() => void (mode === "signin" ? signIn() : signUp())}
            >
              {busy ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}
              <ArrowRight className="size-4" />
            </Button>

            <p className="text-center text-[11px] leading-relaxed text-muted-foreground">
              {mode === "signin"
                ? "Your cart stays on this device until you confirm an order."
                : "We email a confirmation link before the account opens."}
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
