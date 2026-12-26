import { Link, useRouterState } from "@tanstack/react-router";
import {
  Facebook,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Twitter,
  Youtube,
  type LucideIcon,
} from "lucide-react";

import { useAdmin } from "@/lib/backend";
import type { SocialPlatform } from "@/lib/backend/schema";

const SOCIAL_ICONS: Record<SocialPlatform, LucideIcon> = {
  instagram: Instagram,
  facebook: Facebook,
  youtube: Youtube,
  whatsapp: MessageCircle,
  x: Twitter,
};

/** Exactly the header tabs — one vocabulary across header, footer and mobile. */
const TABS = [
  { to: "/", label: "Home" },
  { to: "/shop", label: "Shop" },
  { to: "/orders", label: "Orders" },
  { to: "/weavers", label: "Weavers & suppliers" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
  { to: "/terms", label: "Terms & conditions" },
] as const;

export function SiteFooter() {
  const { settings } = useAdmin();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const socials = settings.socials.filter((s) => s.enabled);
  const methods = settings.paymentMethods.filter((m) => m.enabled).map((m) => m.label);

  // The control room is its own application: no storefront chrome around it.
  if (pathname.startsWith("/admin")) return null;

  return (
    <footer className="mt-20 border-t border-border bg-secondary/40">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <div className="flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-sm bg-primary text-primary-foreground">
              <span className="font-display text-base leading-none">
                {settings.brand.markText || "D"}
              </span>
            </span>
            <span className="font-display text-lg">{settings.storeName}</span>
          </div>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
            A silk house working directly with handloom families across Dharmavaram, Venkatagiri and
            Punganur. Bundles, pieces, GST invoices and video-verified packing — no retail counter,
            no middlemen.
          </p>
          <div className="mt-5 space-y-2 text-sm text-muted-foreground">
            <p className="flex items-start gap-2">
              <MapPin className="mt-0.5 size-4 shrink-0 text-clay" />
              {settings.address}
            </p>
            <p className="flex items-center gap-2">
              <Phone className="size-4 shrink-0 text-clay" />
              {settings.phone} · Mon–Sat, 10am–7pm IST
            </p>
            <p className="flex items-center gap-2">
              <Mail className="size-4 shrink-0 text-clay" />
              {settings.email}
            </p>
          </div>

          {socials.length > 0 && (
            <div className="mt-5 flex items-center gap-2">
              {socials.map((social) => {
                const Icon = SOCIAL_ICONS[social.platform];
                return (
                  <a
                    key={social.id}
                    href={social.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    aria-label={social.label}
                    className="grid size-8 place-items-center rounded-sm border border-border bg-card text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
                  >
                    <Icon className="size-3.5" />
                  </a>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-2">
          <h3 className="eyebrow text-muted-foreground">Browse the house</h3>
          <nav aria-label="Storefront" className="mt-4 flex flex-wrap gap-1.5">
            {TABS.map((tab) => (
              <Link
                key={tab.to}
                to={tab.to}
                className="rounded-sm border border-border bg-card px-2.5 py-1.5 text-[12.5px] font-medium text-foreground/80 transition-colors hover:border-primary/40 hover:text-primary"
              >
                {tab.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>

      <div className="border-t border-border/70">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>
            © {new Date().getFullYear()} {settings.storeName}. Trade accounts only.
          </p>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>{settings.gstEnabled ? `GSTIN ${settings.gstin}` : "GST not charged"}</span>
            <span className="hidden sm:inline">·</span>
            <span>{methods.length > 0 ? methods.join(" · ") : "Payments by arrangement"}</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
