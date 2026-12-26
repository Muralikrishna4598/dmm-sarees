import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { LogOut, Menu, ShoppingBag, UserRound } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { supabase } from "@/integrations/supabase/client";
import { useAdmin } from "@/lib/backend";
import { useStore } from "@/lib/store";

/**
 * Buyer navigation. The same labels are used in the footer, on the desktop tab
 * bar and in the mobile sheet — one vocabulary across the whole storefront.
 */
const NAV = [
  { to: "/", label: "Home" },
  { to: "/shop", label: "Shop" },
  { to: "/orders", label: "Orders" },
  { to: "/weavers", label: "Weavers & suppliers" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
] as const;

export function SiteHeader() {
  const { cartCount, hydrated, accountEmail } = useStore();
  const { settings } = useAdmin();
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();

  // The control room is its own application: no storefront chrome around it.
  if (pathname.startsWith("/admin")) return null;

  const isActive = (to: string) => (to === "/" ? pathname === "/" : pathname.startsWith(to));
  const displayName = accountEmail ? accountEmail.split("@")[0] : "";

  async function signOut() {
    await supabase.auth.signOut();
    setOpen(false);
    void navigate({ to: "/" });
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/80 bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6">
        <Link to="/" className="group flex min-w-0 items-center gap-2.5">
          <span className="grid size-9 shrink-0 place-items-center rounded-sm bg-primary text-primary-foreground">
            <span className="font-display text-base leading-none">
              {settings.brand.markText || "D"}
            </span>
          </span>
          <span className="min-w-0">
            <span className="block truncate font-display text-[15px] leading-tight tracking-tight sm:text-lg">
              {settings.storeName}
            </span>
            <span className="eyebrow block text-[9px] text-muted-foreground">
              {settings.tagline}
            </span>
          </span>
        </Link>

        {/* Desktop tabs */}
        <nav
          aria-label="Storefront"
          className="ml-auto hidden items-center gap-0.5 rounded-sm bg-secondary/60 p-1 lg:flex"
        >
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              aria-current={isActive(item.to) ? "page" : undefined}
              className={[
                "rounded-sm px-2.5 py-1.5 text-[12.5px] font-medium whitespace-nowrap transition-colors",
                isActive(item.to)
                  ? "bg-card text-primary shadow-[0_1px_2px_oklch(0.35_0.1_25/0.12)]"
                  : "text-muted-foreground hover:text-foreground",
              ].join(" ")}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1.5 lg:ml-2">
          <Link
            to="/cart"
            aria-label={`Bulk cart, ${hydrated ? cartCount : 0} units`}
            className="relative inline-flex items-center rounded-sm border border-border p-2 transition-colors hover:border-primary/40 hover:bg-secondary/60"
          >
            <ShoppingBag className="size-4" />
            <span className="tabular absolute -top-1.5 -right-1.5 grid min-w-4.5 place-items-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
              {hydrated ? cartCount : 0}
            </span>
          </Link>

          {accountEmail ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  aria-label="Account menu"
                  className="inline-flex items-center rounded-sm border border-border p-2 transition-colors hover:border-primary/40 hover:bg-secondary/60"
                >
                  <UserRound className="size-4" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 rounded-sm">
                <DropdownMenuLabel className="pb-1">
                  <span className="block truncate text-[13px] font-semibold">{displayName}</span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/orders" className="cursor-pointer text-[12.5px]">
                    My orders
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/appointments" className="cursor-pointer text-[12.5px]">
                    Viewing slots
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/cart" className="cursor-pointer text-[12.5px]">
                    Bulk cart
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onSelect={() => void signOut()}
                  aria-label="Sign out"
                  title="Sign out"
                  className="cursor-pointer text-[12.5px] text-destructive focus:text-destructive"
                >
                  <LogOut className="size-3.5" />
                  <span className="sr-only">Sign out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button asChild variant="outline" size="sm" className="hidden rounded-sm sm:inline-flex">
              <Link to="/auth">Sign in</Link>
            </Button>
          )}

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="rounded-sm lg:hidden">
                <Menu className="size-4" />
                <span className="sr-only">Open menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[86vw] max-w-sm">
              <SheetHeader>
                <SheetTitle className="font-display text-xl">Menu</SheetTitle>
              </SheetHeader>
              <nav aria-label="Storefront" className="mt-3 grid gap-1">
                {NAV.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setOpen(false)}
                    aria-current={isActive(item.to) ? "page" : undefined}
                    className={[
                      "rounded-sm px-3 py-2.5 text-sm font-medium transition-colors",
                      isActive(item.to)
                        ? "bg-secondary text-primary"
                        : "text-foreground hover:bg-secondary/60",
                    ].join(" ")}
                  >
                    {item.label}
                  </Link>
                ))}
                <Link
                  to="/terms"
                  onClick={() => setOpen(false)}
                  className="rounded-sm px-3 py-2.5 text-sm font-medium text-foreground hover:bg-secondary/60"
                >
                  Terms & conditions
                </Link>
              </nav>

              <div className="mt-4 border-t border-border pt-4">
                {accountEmail ? (
                  <>
                    <p className="px-3 text-[11px] tracking-wide text-muted-foreground uppercase">
                      Signed in
                    </p>
                    <p className="mt-0.5 truncate px-3 text-[13px] font-medium">{accountEmail}</p>
                    <button
                      type="button"
                      onClick={() => void signOut()}
                      className="mt-2 flex w-full items-center gap-2 rounded-sm px-3 py-2.5 text-left text-sm font-medium text-destructive hover:bg-destructive/5"
                    >
                      <LogOut className="size-4" /> Sign out
                    </button>
                  </>
                ) : (
                  <Button asChild className="w-full rounded-sm">
                    <Link to="/auth" onClick={() => setOpen(false)}>
                      Sign in to your trade account
                    </Link>
                  </Button>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
