import { createFileRoute, Link, Navigate, Outlet, useRouterState } from "@tanstack/react-router";
import { LogOut } from "lucide-react";
import { useMemo } from "react";

import { AdminSidebar, AdminTopBar, type AdminAlert } from "@/components/admin/shell";
import { Button } from "@/components/ui/button";
import { useAdmin } from "@/lib/backend";
import { useStaffAuth } from "@/lib/backend/auth";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Control Room — Dharmavaram Loom House" },
      {
        name: "description",
        content:
          "Manage saree inventory, bundle packs, orders, payments, suppliers, weavers and team roles for the wholesale saree house.",
      },
      { property: "og:title", content: "Control Room — Dharmavaram Loom House" },
      {
        property: "og:description",
        content: "Every storefront rule, price and party record, configured in one place.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminLayout,
});

function AdminLayout() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { settings, products, enquiries } = useAdmin();
  const { orders } = useStore();
  const { signedIn, hydrated, isAdmin, isSuperAdmin, isStaff, member, email, signOut } =
    useStaffAuth();

  const alerts = useMemo<AdminAlert[]>(() => {
    const lowStock = products.filter((p) => p.active && p.stockPieces < 40);
    const unpaid = orders.filter((o) => o.payment.status === "pending");
    const noHost = orders.filter((o) => o.slot && !o.assignedEmployeeId);
    const fresh = enquiries.filter((e) => e.status === "new");
    const list: AdminAlert[] = [];
    if (unpaid.length > 0)
      list.push({
        id: "unpaid",
        label: `${unpaid.length} order${unpaid.length === 1 ? "" : "s"} awaiting payment`,
        detail: `Advance rule: ${settings.advanceRequiredPct}% before packing`,
        to: "/admin/orders",
        tone: "warn",
      });
    if (lowStock.length > 0)
      list.push({
        id: "stock",
        label: `${lowStock.length} design${lowStock.length === 1 ? "" : "s"} low on stock`,
        detail: lowStock
          .slice(0, 3)
          .map((p) => p.code)
          .join(" · "),
        to: "/admin/products",
        tone: "warn",
      });
    if (noHost.length > 0)
      list.push({
        id: "slots",
        label: `${noHost.length} viewing slot${noHost.length === 1 ? "" : "s"} without a host`,
        detail: "Assign a team member who takes video calls",
        to: "/admin/orders",
        tone: "info",
      });
    if (fresh.length > 0)
      list.push({
        id: "enquiries",
        label: `${fresh.length} new enquir${fresh.length === 1 ? "y" : "ies"}`,
        detail: "Wholesaler and supplier enquiries",
        to: "/admin/procurement",
        tone: "info",
      });
    return list;
  }, [products, orders, enquiries, settings.advanceRequiredPct]);

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 text-sm text-muted-foreground">
        Checking your session…
      </div>
    );
  }

  if (!signedIn) return <Navigate to="/admin/login" />;

  if (!isStaff) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20">
        <div className="rounded-sm border border-border bg-card p-6">
          <p className="eyebrow text-clay">No staff access</p>
          <h1 className="mt-2 font-display text-2xl">This account is not on the team</h1>
          <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
            You are signed in as <span className="font-medium text-foreground">{email}</span>, but
            that account holds no staff role. Ask an admin to add you, or sign in with a staff
            account.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button className="rounded-sm" onClick={signOut}>
              <LogOut className="size-4" /> Sign out
            </Button>
            <Button asChild variant="outline" className="rounded-sm">
              <Link to="/shop">Go to the shop</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-secondary/25">
      <AdminTopBar
        isAdmin={isAdmin}
        isSuperAdmin={isSuperAdmin}
        name={member?.name ?? ""}
        email={email}
        roleTitle={member?.roleTitle ?? "Team member"}
        alerts={alerts}
        onSignOut={signOut}
      />

      <div className="mx-auto flex w-full max-w-[1560px]">
        <aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-[252px] shrink-0 overflow-y-auto border-r border-border bg-card lg:block">
          <AdminSidebar isAdmin={isAdmin} isSuperAdmin={isSuperAdmin} pathname={pathname} />
          <div className="border-t border-border p-3">
            <p className="text-[10px] leading-relaxed text-muted-foreground">
              Signed in as{" "}
              <span className="font-medium text-foreground">{member?.name || email}</span>
            </p>
            <Link
              to="/shop"
              className="mt-1 inline-flex items-center gap-1 text-[10.5px] font-medium text-primary hover:underline"
            >
              View storefront
            </Link>
          </div>
        </aside>

        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
