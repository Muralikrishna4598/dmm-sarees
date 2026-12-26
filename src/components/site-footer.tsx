import { Link } from "@tanstack/react-router";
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

const COLUMNS = [
  {
    title: "Buy",
    links: [
      { to: "/shop", label: "Shop sarees" },
      { to: "/cart", label: "Bulk cart" },
      { to: "/orders", label: "Orders & returns" },
      { to: "/appointments", label: "Book a viewing" },
    ],
  },
  {
    title: "House",
    links: [
      { to: "/about", label: "About us" },
      { to: "/weavers", label: "Weavers & suppliers" },
      { to: "/contact", label: "Contact us" },
      { to: "/terms", label: "Terms & conditions" },
    ],
  },
] as const;

export function SiteFooter() {
  const { settings } = useAdmin();
  const socials = settings.socials.filter((s) => s.enabled);
  const methods = settings.paymentMethods.filter((m) => m.enabled).map((m) => m.label);

  return (
    <footer className="mt-20 border-t border-border bg-secondary/40">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <div className="flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-sm bg-primary text-primary-foreground">
              <span className="font-display text-base leading-none">D</span>
            </span>
            <span className="font-display text-lg">Dharmavaram Loom House</span>
          </div>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
            A silk house working directly with handloom families across Dharmavaram, Venkatagiri and
            Punganur since 1978. Bundles, pieces, GST invoices and video-verified packing — no
            retail counter, no middlemen.
          </p>
          <div className="mt-5 space-y-2 text-sm text-muted-foreground">
            <p className="flex items-start gap-2">
              <MapPin className="mt-0.5 size-4 shrink-0 text-clay" />
              Loom House, 14 Silk Market Road, Dharmavaram, Andhra Pradesh 515671
            </p>
            <p className="flex items-center gap-2">
              <Phone className="size-4 shrink-0 text-clay" />
              +91 90000 11221 · Mon–Sat, 10am–7pm IST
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

        {COLUMNS.map((col) => (
          <div key={col.title}>
            <h3 className="eyebrow text-muted-foreground">{col.title}</h3>
            <ul className="mt-4 space-y-2.5">
              {col.links.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-sm text-foreground/80 transition-colors hover:text-primary"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-border/70">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>© {new Date().getFullYear()} Dharmavaram Loom House. Trade accounts only.</p>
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
