import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  Facebook,
  Instagram,
  LogOut,
  Menu,
  MessageCircle,
  Phone,
  ShoppingBag,
  Twitter,
  UserRound,
  Youtube,
  type LucideIcon,
} from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { supabase } from "@/integrations/supabase/client";
import { useAdmin } from "@/lib/backend";
import type { SocialPlatform } from "@/lib/backend/schema";
import { useStore } from "@/lib/store";

const SOCIAL_ICONS: Record<SocialPlatform, LucideIcon> = {
  instagram: Instagram,
  facebook: Facebook,
  youtube: Youtube,
  whatsapp: MessageCircle,
  x: Twitter,
};

/** Buyer navigation only. The control room lives behind its own sign-in URL. */
const NAV = [
  { to: "/", label: "Home" },
  { to: "/shop", label: "Shop" },
  { to: "/orders", label: "Orders" },
  { to: "/weavers", label: "Weavers" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
] as const;

export function SiteHeader() {
  const { cartCount, hydrated, accountEmail } = useStore();
  const { settings } = useAdmin();
  const socials = settings.socials.filter((s) => s.enabled);
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();

  async function signOut() {
    await supabase.auth.signOut();
    setOpen(false);
    void navigate({ to: "/" });
  }

  return (
    <header className="sticky top-0 z-40 w-full">
      <div className="bg-primary text-primary-foreground">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-1.5 text-[11px] tracking-wide sm:px-6">
          <p className="truncate">
            <span className="text-gold">Direct from the loom</span> · Minimum{" "}
            {settings.minOrderPieces} pieces per order ·{" "}
            {settings.gstEnabled ? `GST ${settings.gstRatePct}% invoice` : "No GST charged"} on
            every dispatch
          </p>
          <div className="hidden shrink-0 items-center gap-3 sm:flex">
            {socials.map((social) => {
              const Icon = SOCIAL_ICONS[social.platform];
              return (
                <a
                  key={social.id}
                  href={social.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label={social.label}
                  className="text-primary-foreground/80 transition-colors hover:text-gold"
                >
                  <Icon className="size-3.5" />
                </a>
              );
            })}
            <a
              href="tel:+919000011221"
              className="flex items-center gap-1.5 text-primary-foreground/80 transition-colors hover:text-gold"
            >
              <Phone className="size-3" />
              +91 90000 11221
            </a>
          </div>
        </div>
      </div>

      <div className="border-b border-border/80 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6">
          <Link to="/" className="group flex min-w-0 items-center gap-2.5">
            <span className="grid size-9 shrink-0 place-items-center rounded-sm bg-primary text-primary-foreground">
              <span className="font-display text-base leading-none">D</span>
            </span>
            <span className="min-w-0">
              <span className="block truncate font-display text-[15px] leading-tight tracking-tight sm:text-lg">
                Dharmavaram Loom House
              </span>
              <span className="eyebrow block text-[9px] text-muted-foreground">
                Silk sarees · since 1978
              </span>
            </span>
          </Link>

          <nav className="ml-auto hidden items-center gap-1 lg:flex">
            {NAV.map((item) => {
              const active = item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={[
                    "rounded-sm px-2.5 py-2 text-[13px] font-medium transition-colors",
                    active
                      ? "bg-secondary text-primary"
                      : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
                  ].join(" ")}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-2 lg:ml-2">
            {accountEmail ? (
              <div className="hidden items-center gap-1 sm:flex">
                <Link
                  to="/orders"
                  className="inline-flex max-w-[11rem] items-center gap-1.5 rounded-sm border border-border px-2.5 py-2 text-[12.5px] font-medium transition-colors hover:border-primary/40 hover:bg-secondary/60"
                >
                  <UserRound className="size-3.5 shrink-0 text-clay" />
                  <span className="truncate">{accountEmail}</span>
                </Link>
                <Button
                  variant="ghost"
                  size="icon"
                  className="rounded-sm"
                  onClick={() => void signOut()}
                  aria-label="Sign out"
                >
                  <LogOut className="size-4" />
                </Button>
              </div>
            ) : (
              <Button
                asChild
                variant="outline"
                size="sm"
                className="hidden rounded-sm sm:inline-flex"
              >
                <Link to="/auth">Sign in</Link>
              </Button>
            )}

            <Link
              to="/cart"
              className="relative inline-flex items-center gap-2 rounded-sm border border-border px-3 py-2 text-[13px] font-medium transition-colors hover:border-primary/40 hover:bg-secondary/60"
            >
              <ShoppingBag className="size-4" />
              <span className="hidden sm:inline">Cart</span>
              <span className="tabular grid min-w-5 place-items-center rounded-full bg-primary px-1.5 text-[11px] font-semibold text-primary-foreground">
                {hydrated ? cartCount : 0}
              </span>
            </Link>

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
                <nav className="mt-2 flex flex-col">
                  {NAV.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setOpen(false)}
                      className="border-b border-border/60 py-3 text-sm font-medium text-foreground"
                    >
                      {item.label}
                    </Link>
                  ))}
                  <Link
                    to="/terms"
                    onClick={() => setOpen(false)}
                    className="border-b border-border/60 py-3 text-sm font-medium text-foreground"
                  >
                    Terms & conditions
                  </Link>
                  {accountEmail ? (
                    <button
                      type="button"
                      onClick={() => void signOut()}
                      className="flex items-center gap-2 border-b border-border/60 py-3 text-left text-sm font-medium text-foreground"
                    >
                      <LogOut className="size-4 text-clay" /> Sign out · {accountEmail}
                    </button>
                  ) : (
                    <Link
                      to="/auth"
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-2 border-b border-border/60 py-3 text-sm font-medium text-foreground"
                    >
                      <UserRound className="size-4 text-clay" /> Sign in to your trade account
                    </Link>
                  )}
                </nav>
                <Button asChild className="mt-5 w-full rounded-sm">
                  <Link to="/shop" onClick={() => setOpen(false)}>
                    Browse sarees
                  </Link>
                </Button>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}
