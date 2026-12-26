import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  BarChart3,
  Building2,
  Bell,
  Boxes,
  ClipboardList,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Palette,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Store,
  UserCog,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react";
import { useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

/**
 * CONTROL ROOM SHELL
 *
 * The admin is a separate application from the storefront: its own sign-in URL,
 * its own top bar, its own grouped navigation. Buyers never see any of it.
 */

export const NAV_GROUPS = [
  {
    label: "Overview",
    items: [
      {
        to: "/admin",
        label: "Dashboard",
        hint: "Revenue, margin, alerts",
        icon: LayoutDashboard,
        adminOnly: false,
      },
      {
        to: "/admin/orders",
        label: "Order desk",
        hint: "Statuses, payments, dispatch",
        icon: ShieldCheck,
        adminOnly: false,
      },
    ],
  },
  {
    label: "Catalogue",
    items: [
      {
        to: "/admin/products",
        label: "Inventory",
        hint: "Sarees, photos, costing",
        icon: Boxes,
        adminOnly: true,
      },
      {
        to: "/admin/bundles",
        label: "Bundle packs",
        hint: "Grouped sets and limits",
        icon: Package,
        adminOnly: true,
      },
      {
        to: "/admin/colors",
        label: "Colour palette",
        hint: "Colours shown on the shop",
        icon: Palette,
        adminOnly: true,
      },
    ],
  },
  {
    label: "Supply",
    items: [
      {
        to: "/admin/parties",
        label: "Suppliers & weavers",
        hint: "GST, contacts, rates",
        icon: Users,
        adminOnly: true,
      },
      {
        to: "/admin/procurement",
        label: "Procurement",
        hint: "POs, pre-orders, enquiries",
        icon: ClipboardList,
        adminOnly: true,
      },
    ],
  },
  {
    label: "House",
    items: [
      {
        to: "/admin/team",
        label: "Team & access",
        hint: "Employees, roles, salaries",
        icon: UserCog,
        adminOnly: true,
      },
      {
        to: "/admin/settings",
        label: "Store settings",
        hint: "Rules, GST, payments",
        icon: SlidersHorizontal,
        adminOnly: true,
      },
      {
        to: "/admin/reports",
        label: "Rankings",
        hint: "Best sellers and margins",
        icon: BarChart3,
        adminOnly: true,
      },
    ],
  },
  {
    label: "Platform",
    items: [
      {
        to: "/admin/platform",
        label: "Companies & plans",
        hint: "Houses, licences, payments",
        icon: Building2,
        adminOnly: true,
        superOnly: true,
      },
    ],
  },
  {
    label: "Account",
    items: [
      {
        to: "/admin/profile",
        label: "My details",
        hint: "Your profile and salary",
        icon: UserRound,
        adminOnly: false,
      },
    ],
  },
] as const;

export type AdminRoute = (typeof NAV_GROUPS)[number]["items"][number]["to"];

export interface AdminAlert {
  id: string;
  label: string;
  detail: string;
  to: AdminRoute;
  tone: "warn" | "info";
}

function isActive(pathname: string, to: string) {
  return to === "/admin" ? pathname === "/admin" : pathname.startsWith(to);
}

export function AdminSidebar({
  isAdmin,
  isSuperAdmin = false,
  pathname,
  onNavigate,
}: {
  isAdmin: boolean;
  isSuperAdmin?: boolean;
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <nav className="flex flex-col gap-4 p-3">
      {NAV_GROUPS.map((group) => {
        const items = group.items.filter(
          (item) =>
            (isAdmin || !item.adminOnly) &&
            (!("superOnly" in item && item.superOnly) || isSuperAdmin),
        );
        if (items.length === 0) return null;
        return (
          <div key={group.label}>
            <p className="px-2 pb-1.5 text-[9.5px] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
              {group.label}
            </p>
            <div className="space-y-0.5">
              {items.map((item) => {
                const active = isActive(pathname, item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={onNavigate}
                    className={[
                      "group flex items-start gap-2.5 rounded-sm px-2 py-2 transition-colors",
                      active
                        ? "bg-primary text-primary-foreground"
                        : "text-foreground/80 hover:bg-secondary hover:text-foreground",
                    ].join(" ")}
                  >
                    <item.icon
                      className={[
                        "mt-0.5 size-3.5 shrink-0",
                        active ? "text-gold" : "text-clay",
                      ].join(" ")}
                    />
                    <span className="min-w-0">
                      <span className="block truncate text-[12.5px] leading-tight font-medium">
                        {item.label}
                      </span>
                      <span
                        className={[
                          "mt-0.5 block truncate text-[10.5px] leading-tight",
                          active ? "text-primary-foreground/65" : "text-muted-foreground",
                        ].join(" ")}
                      >
                        {item.hint}
                      </span>
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        );
      })}
    </nav>
  );
}

function SearchBox({ isAdmin, isSuperAdmin }: { isAdmin: boolean; isSuperAdmin: boolean }) {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return NAV_GROUPS.flatMap((group) =>
      group.items
        .filter((item) => isAdmin || !item.adminOnly)
        .filter((item) => !("superOnly" in item && item.superOnly) || isSuperAdmin)
        .filter(
          (item) => item.label.toLowerCase().includes(q) || item.hint.toLowerCase().includes(q),
        )
        .map((item) => ({ ...item, group: group.label })),
    ).slice(0, 6);
  }, [query, isAdmin, isSuperAdmin]);

  return (
    <div className="relative hidden w-full max-w-sm md:block">
      <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
      <Input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && results[0]) {
            void navigate({ to: results[0].to });
            setQuery("");
          }
          if (e.key === "Escape") setQuery("");
        }}
        placeholder="Search settings, inventory, orders…"
        aria-label="Search the control room"
        className="h-8 rounded-sm border-border bg-secondary/50 pl-8 text-[12px]"
      />
      {query.trim().length > 0 && (
        <div className="absolute top-9 left-0 z-50 w-full overflow-hidden rounded-sm border border-border bg-popover shadow-lg">
          {results.length === 0 ? (
            <p className="px-3 py-2.5 text-[11.5px] text-muted-foreground">No matching page.</p>
          ) : (
            results.map((item) => (
              <button
                key={item.to}
                type="button"
                onClick={() => {
                  void navigate({ to: item.to });
                  setQuery("");
                }}
                className="flex w-full items-center gap-2 px-3 py-2 text-left transition-colors hover:bg-secondary"
              >
                <item.icon className="size-3.5 shrink-0 text-clay" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[12px] font-medium">{item.label}</span>
                  <span className="block truncate text-[10.5px] text-muted-foreground">
                    {item.group} · {item.hint}
                  </span>
                </span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export function AdminTopBar({
  isAdmin,
  isSuperAdmin = false,
  name,
  email,
  roleTitle,
  alerts,
  onSignOut,
}: {
  isAdmin: boolean;
  isSuperAdmin?: boolean;
  name: string;
  email: string;
  roleTitle: string;
  alerts: AdminAlert[];
  onSignOut: () => void;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const initials = (name || email || "LH")
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur">
      <div className="mx-auto flex h-14 w-full max-w-[1560px] items-center gap-2 px-3 sm:px-5">
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon" className="rounded-sm lg:hidden">
              <Menu className="size-4" />
              <span className="sr-only">Open control room menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-[84vw] max-w-[290px] overflow-y-auto p-0">
            <SheetHeader className="border-b border-border p-4">
              <SheetTitle className="font-display text-lg">Control room</SheetTitle>
            </SheetHeader>
            <AdminSidebar
              isAdmin={isAdmin}
              isSuperAdmin={isSuperAdmin}
              pathname={pathname}
              onNavigate={() => setMobileOpen(false)}
            />
          </SheetContent>
        </Sheet>

        <Link to="/admin" className="flex items-center gap-2">
          <span className="grid size-8 shrink-0 place-items-center rounded-sm bg-primary font-display text-[15px] text-primary-foreground">
            D
          </span>
          <span className="hidden leading-tight sm:block">
            <span className="block font-display text-[14px]">Loom House</span>
            <span className="block text-[9px] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
              Control room
            </span>
          </span>
        </Link>

        <div className="ml-2 flex-1">
          <SearchBox isAdmin={isAdmin} isSuperAdmin={isSuperAdmin} />
        </div>

        <div className="ml-auto flex items-center gap-1">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="relative rounded-sm"
                aria-label="Alerts"
              >
                <Bell className="size-4" />
                {alerts.length > 0 && (
                  <span className="tabular absolute top-1 right-1 grid min-w-4 place-items-center rounded-full bg-destructive px-1 text-[9px] font-semibold text-destructive-foreground">
                    {alerts.length}
                  </span>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[300px] rounded-sm p-0">
              <DropdownMenuLabel className="border-b border-border px-3 py-2 text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
                Needs attention
              </DropdownMenuLabel>
              {alerts.length === 0 ? (
                <p className="px-3 py-3 text-[11.5px] text-muted-foreground">
                  Nothing pending. Stock, payments and slots are clear.
                </p>
              ) : (
                alerts.map((alert) => (
                  <DropdownMenuItem key={alert.id} asChild className="rounded-none px-3 py-2">
                    <Link to={alert.to} className="flex items-start gap-2">
                      <span
                        className={[
                          "mt-1 size-1.5 shrink-0 rounded-full",
                          alert.tone === "warn" ? "bg-destructive" : "bg-gold",
                        ].join(" ")}
                      />
                      <span className="min-w-0">
                        <span className="block text-[12px] font-medium">{alert.label}</span>
                        <span className="block truncate text-[10.5px] text-muted-foreground">
                          {alert.detail}
                        </span>
                      </span>
                    </Link>
                  </DropdownMenuItem>
                ))
              )}
            </DropdownMenuContent>
          </DropdownMenu>

          <Button asChild variant="ghost" size="icon" className="hidden rounded-sm sm:inline-flex">
            <Link to="/shop" aria-label="Open the storefront">
              <Store className="size-4" />
            </Link>
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="ml-1 flex items-center gap-2 rounded-sm border border-border px-1.5 py-1 transition-colors hover:bg-secondary"
              >
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground">
                  {initials || "LH"}
                </span>
                <span className="hidden max-w-[9rem] truncate text-[11.5px] font-medium sm:block">
                  {name || email}
                </span>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[240px] rounded-sm">
              <DropdownMenuLabel className="pb-1">
                <span className="block truncate text-[12.5px] font-medium">{name || email}</span>
                <span className="block truncate text-[10.5px] font-normal text-muted-foreground">
                  {email}
                </span>
                <span className="mt-1 flex items-center gap-1.5">
                  <Badge
                    variant={isAdmin || isSuperAdmin ? "default" : "secondary"}
                    className="rounded-sm text-[9px] uppercase"
                  >
                    {isSuperAdmin ? "super admin" : isAdmin ? "admin" : "staff"}
                  </Badge>
                  <span className="truncate text-[10px] font-normal text-muted-foreground">
                    {roleTitle}
                  </span>
                </span>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link to="/admin/profile" className="text-[12px]">
                  <UserRound className="size-3.5" /> My details
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to="/shop" className="text-[12px]">
                  <ExternalLink className="size-3.5" /> View storefront
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={onSignOut} className="text-[12px] text-destructive">
                <LogOut className="size-3.5" /> Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
