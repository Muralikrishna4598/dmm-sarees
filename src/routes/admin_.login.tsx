import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, KeyRound, Mail, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DEMO_EMAIL, DEMO_PASSWORD, useAdminAuth } from "@/lib/backend/auth";

export const Route = createFileRoute("/admin_/login")({
  head: () => ({
    meta: [
      { title: "House Sign In — Loom House Control Room" },
      {
        name: "description",
        content:
          "Sign in to the Dharmavaram Loom House control room to configure buying rules, inventory, orders, suppliers and team.",
      },
      { property: "og:title", content: "House Sign In — Loom House Control Room" },
      { property: "og:description", content: "Staff access to the loom house control room." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminLoginPage,
});

function AdminLoginPage() {
  const { signIn, signedIn, hydrated } = useAdminAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (hydrated && signedIn) void navigate({ to: "/admin" });
  }, [hydrated, signedIn, navigate]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const result = signIn(email, password);
    if (!result.ok) {
      setError(result.error ?? "Sign in failed.");
      return;
    }
    setError("");
    void navigate({ to: "/admin" });
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_1fr] lg:items-center lg:py-16">
      <div className="order-2 lg:order-1">
        <p className="eyebrow flex items-center gap-2 text-clay">
          <ShieldCheck className="size-3.5" /> Staff only
        </p>
        <h1 className="mt-3 font-display text-3xl sm:text-4xl">House control room</h1>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
          This is where the house is configured — buying rules, GST, inventory and costs, suppliers
          and weavers, team roles, orders, slots and dispatch. Buyers never see this page.
        </p>

        <form
          onSubmit={submit}
          className="mt-6 max-w-md rounded-sm border border-border bg-card p-5"
        >
          <div>
            <Label className="text-[11px] tracking-wide text-muted-foreground uppercase">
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
                className="rounded-sm pl-9"
              />
            </div>
          </div>

          <div className="mt-4">
            <Label className="text-[11px] tracking-wide text-muted-foreground uppercase">
              Password
            </Label>
            <div className="relative mt-1.5">
              <KeyRound className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
                className="rounded-sm pl-9"
              />
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="mt-3 rounded-sm bg-destructive/10 p-2.5 text-[12px] text-destructive"
            >
              {error}
            </p>
          )}

          <Button type="submit" className="mt-4 w-full rounded-sm">
            Sign in <ArrowRight className="size-4" />
          </Button>

          <div className="mt-4 rounded-sm border border-dashed border-border bg-secondary/40 p-3 text-[11.5px] leading-relaxed text-muted-foreground">
            <p className="font-medium text-foreground">Demo access</p>
            <p className="mt-1 tabular">
              {DEMO_EMAIL} · {DEMO_PASSWORD}
            </p>
            <p className="mt-1">
              Accounts are a local demo until Cloud is switched on — no data is private yet.
            </p>
          </div>
        </form>

        <p className="mt-4 text-[12px] text-muted-foreground">
          Buying instead?{" "}
          <Link to="/shop" className="font-medium text-primary hover:underline">
            Go to the shop
          </Link>
        </p>
      </div>

      <div className="order-1 overflow-hidden rounded-sm border border-border bg-primary silk-weave lg:order-2">
        <div className="p-6 text-primary-foreground sm:p-8">
          <p className="eyebrow text-gold">Dharmavaram Loom House</p>
          <h2 className="mt-3 font-display text-2xl leading-snug">
            Every rule the storefront follows is set here.
          </h2>
          <ul className="mt-5 space-y-2.5 text-[12.5px] text-primary-foreground/80">
            {[
              "Piece or bundle buying, minimums and warnings",
              "Bare cost, landing cost and margin per design",
              "GST on or off, payment methods, advance rule",
              "Suppliers, weavers, team roles and salaries",
              "Orders, viewing slots, packing and dispatch",
            ].map((line) => (
              <li key={line} className="flex gap-2">
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-gold" />
                {line}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
