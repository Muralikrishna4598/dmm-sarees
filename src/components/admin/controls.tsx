import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

/** Shared dashboard furniture: every console page is built from these cards. */

export function AdminPageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <p className="eyebrow text-clay">{eyebrow}</p>
        <h1 className="mt-1.5 font-display text-2xl sm:text-3xl">{title}</h1>
        {description && (
          <p className="mt-1 max-w-2xl text-[12.5px] leading-relaxed text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function SectionCard({
  title,
  description,
  icon: Icon,
  children,
  footer,
  action,
}: {
  title: string;
  description?: string;
  icon?: LucideIcon;
  children: ReactNode;
  footer?: ReactNode;
  /** Small control in the card header — usually an Edit / Done button. */
  action?: ReactNode;
}) {
  return (
    <section className="rounded-sm border border-border bg-card">
      <div className="border-b border-border p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              {Icon && <Icon className="size-4 text-clay" />}
              <h2 className="font-display text-[17px]">{title}</h2>
            </div>
            {description && (
              <p className="mt-1 text-[11.5px] leading-relaxed text-muted-foreground">
                {description}
              </p>
            )}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      </div>
      <div className="divide-y divide-border">{children}</div>
      {footer && (
        <div className="border-t border-border bg-secondary/30 p-3 text-[11px] text-muted-foreground">
          {footer}
        </div>
      )}
    </section>
  );
}

export function ToggleRow({
  label,
  hint,
  checked,
  onChange,
  disabled,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (next: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-4 p-4">
      <div className="min-w-0">
        <p className="text-[13px] font-medium text-foreground">{label}</p>
        {hint && (
          <p className="mt-0.5 text-[11.5px] leading-relaxed text-muted-foreground">{hint}</p>
        )}
      </div>
      <Switch checked={checked} onCheckedChange={onChange} disabled={disabled} className="mt-0.5" />
    </div>
  );
}

export function NumberRow({
  label,
  hint,
  value,
  onChange,
  min = 0,
  max = 1000000,
  step = 1,
  prefix,
  suffix,
}: {
  label: string;
  hint?: string;
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
  step?: number;
  prefix?: string;
  suffix?: string;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 p-4">
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-medium text-foreground">{label}</p>
        {hint && (
          <p className="mt-0.5 text-[11.5px] leading-relaxed text-muted-foreground">{hint}</p>
        )}
      </div>
      <div className="flex items-center gap-1.5">
        {prefix && <span className="text-[12px] text-muted-foreground">{prefix}</span>}
        <Input
          type="number"
          value={Number.isFinite(value) ? value : 0}
          min={min}
          max={max}
          step={step}
          onChange={(e) => {
            const next = Number(e.target.value);
            onChange(Number.isFinite(next) ? Math.min(max, Math.max(min, next)) : min);
          }}
          className="tabular h-9 w-28 rounded-sm text-right"
        />
        {suffix && <span className="text-[12px] text-muted-foreground">{suffix}</span>}
      </div>
    </div>
  );
}

export function TextRow({
  label,
  hint,
  value,
  onChange,
  placeholder,
  type = "text",
  multiline,
}: {
  label: string;
  hint?: string;
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
  type?: string;
  multiline?: boolean;
}) {
  return (
    <div className="p-4">
      <Label className="text-[11px] tracking-wide text-muted-foreground uppercase">{label}</Label>
      {hint && <p className="mt-0.5 text-[11.5px] text-muted-foreground">{hint}</p>}
      {multiline ? (
        <Textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="mt-1.5 rounded-sm"
        />
      ) : (
        <Input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="mt-1.5 rounded-sm"
        />
      )}
    </div>
  );
}

export function StatCard({
  label,
  value,
  note,
  icon: Icon,
  tone = "default",
}: {
  label: string;
  value: string;
  note?: string;
  icon?: LucideIcon;
  tone?: "default" | "good" | "warn";
}) {
  return (
    <div className="rounded-sm border border-border bg-card p-4">
      {Icon && (
        <Icon
          className={[
            "size-4",
            tone === "good" ? "text-leaf" : tone === "warn" ? "text-destructive" : "text-clay",
          ].join(" ")}
        />
      )}
      <p className="mt-2 text-[10.5px] tracking-wide text-muted-foreground uppercase">{label}</p>
      <p className="tabular mt-0.5 font-display text-2xl">{value}</p>
      {note && <p className="text-[11px] text-muted-foreground">{note}</p>}
    </div>
  );
}

export function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-sm border border-dashed border-border p-8 text-center">
      <p className="font-display text-lg">{title}</p>
      <p className="mx-auto mt-1 max-w-md text-[12px] text-muted-foreground">{body}</p>
    </div>
  );
}

export function Bar({
  value,
  max,
  tone = "primary",
}: {
  value: number;
  max: number;
  tone?: string;
}) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
      <div
        className={
          tone === "gold" ? "h-full rounded-full bg-gold" : "h-full rounded-full bg-primary"
        }
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
