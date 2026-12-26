import { createFileRoute, Link, Navigate, Outlet, useRouterState } from "@tanstack/react-router";
import {
  BarChart3,
  Boxes,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Palette,
  ShieldCheck,
  SlidersHorizontal,
  Store,
  Users,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { useAdmin } from "@/lib/backend";
import { useAdminAuth } from "@/lib/backend/auth";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "House Control Room — Loom House Configuration" },
      {
        name: "description",
        content:
          "Configure buying rules, GST, payments, packing, viewing slots, inventory, suppliers, employees and procurement for the saree house.",
      },
      { property: "og:title", content: "House Control Room — Loom House Configuration" },
      {
        property: "og:description",
        content: "Every storefront rule, price and party record, configured in one place.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminLayout,
});

const NAV = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard },
  { to: "/admin/settings", label: "Store settings", icon: SlidersHorizontal },
  { to: "/admin/products", label: "Inventory", icon: Boxes },
  { to: "/admin/colors", label: "Colour palette", icon: Palette },
  { to: "/admin/parties", label: "Suppliers & team", icon: Users },
  { to: "/admin/procurement", label: "Procurement", icon: ClipboardList },
  { to: "/admin/orders", label: "Order desk", icon: ShieldCheck },
  { to: "/admin/reports", label: "Rankings", icon: BarChart3 },
] as const;

function AdminLayout() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { settings, hydrated } = useAdmin();
  const { signedIn, hydrated: authHydrated, session, signOut } = useAdminAuth();

  if (!authHydrated) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 text-sm text-muted-foreground">
        Checking your session…
      </div>
    );
  }

  if (!signedIn) {
    return <Navigate to="/admin/login" />;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-8">
      <div className="grid gap-5 lg:grid-cols-[228px_1fr] lg:items-start">
        <aside className="lg:sticky lg:top-28">
          <div className="rounded-sm border border-border bg-card p-2">
            <p className="eyebrow px-2 py-2 text-muted-foreground">Control room</p>
            <nav className="flex gap-1 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
              {NAV.map((item) => {
                const active =
                  item.to === "/admin" ? pathname === "/admin" : pathname.startsWith(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={[
                      "inline-flex shrink-0 items-center gap-2 rounded-sm px-2.5 py-2 text-[12.5px] font-medium transition-colors",
                      active
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                    ].join(" ")}
                  >
                    <item.icon className="size-3.5" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="mt-3 hidden rounded-sm border border-border bg-secondary/50 p-3 lg:block">
            <p className="text-[11px] font-semibold text-foreground">{settings.storeName}</p>
            <p className="mt-0.5 truncate text-[10.5px] text-muted-foreground">
              {hydrated ? (session?.email ?? "Signed in") : "Loading configuration…"}
            </p>
            <Link
              to="/"
              className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-medium text-primary"
            >
              <Store className="size-3" /> View storefront
            </Link>
            <Button
              variant="outline"
              size="sm"
              className="mt-2 h-7 w-full rounded-sm px-2 text-[11px]"
              onClick={() => {
                signOut();
              }}
            >
              <LogOut className="size-3" /> Sign out
            </Button>
          </div>
        </aside>

        <div className="min-w-0">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
