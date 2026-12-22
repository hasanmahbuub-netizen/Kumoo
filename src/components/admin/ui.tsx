import type { ReactNode } from 'react';
import type { OrderStatus } from '@/lib/types';

export const buttonPrimary =
  'inline-flex items-center justify-center gap-2 rounded-full bg-kumo-dark px-6 py-2.5 text-[14px] font-bold text-white transition-colors hover:bg-kumo-terracotta disabled:cursor-not-allowed disabled:opacity-50';
export const buttonQuiet =
  'inline-flex items-center justify-center gap-2 rounded-full border border-kumo-border bg-white px-5 py-2.5 text-[14px] font-bold text-kumo-dark transition-colors hover:border-kumo-dark/40 disabled:cursor-not-allowed disabled:opacity-50';
export const buttonDanger =
  'inline-flex items-center justify-center gap-2 rounded-full bg-red-700 px-6 py-2.5 text-[14px] font-bold text-white transition-colors hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-50';
export const inputClass =
  'w-full rounded-[14px] border border-kumo-border bg-white px-4 py-2.5 text-[15px] text-kumo-dark outline-none transition-colors placeholder:text-kumo-dark/50 focus:border-kumo-terracotta focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-kumo-terracotta';

export function PageHeader({ title, note, action }: { title: string; note?: ReactNode; action?: ReactNode }) {
  return (
    <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-[30px] font-bold leading-tight md:text-[36px]">{title}</h1>
        {note && <p className="mt-1 text-[15px] text-kumo-dark/70">{note}</p>}
      </div>
      {action}
    </header>
  );
}

export function Panel({
  title,
  action,
  children,
  className = '',
}: {
  title?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-lg border border-kumo-border bg-white p-5 md:p-6 ${className}`}>
      {(title || action) && (
        <div className="mb-4 flex items-center justify-between gap-4">
          {title && <h2 className="font-display text-[19px] font-bold">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Field({
  label,
  hint,
  htmlFor,
  children,
}: {
  label: string;
  hint?: string;
  htmlFor: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-[14px] font-bold text-kumo-dark">
        {label}
      </label>
      {children}
      {hint && <p className="mt-1.5 text-[13px] leading-snug text-kumo-dark/70">{hint}</p>}
    </div>
  );
}

const badgeTones = {
  amber: 'bg-amber-100 text-amber-900 ring-amber-500/20',
  sky: 'bg-sky-100 text-sky-900 ring-sky-500/20',
  violet: 'bg-violet-100 text-violet-900 ring-violet-500/20',
  green: 'bg-emerald-100 text-emerald-900 ring-emerald-500/20',
  gray: 'bg-kumo-offwhite text-kumo-dark/75 ring-kumo-dark/10',
};

export function Badge({ tone, children }: { tone: keyof typeof badgeTones; children: ReactNode }) {
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-[12px] font-bold ring-1 ring-inset ${badgeTones[tone]}`}
    >
      {children}
    </span>
  );
}

const statusTones: Record<OrderStatus, keyof typeof badgeTones> = {
  pending: 'amber',
  confirmed: 'sky',
  shipped: 'violet',
  delivered: 'green',
  cancelled: 'gray',
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <Badge tone={statusTones[status]}>
      <span className="capitalize">{status}</span>
    </Badge>
  );
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="px-4 py-12 text-center">
      <p className="font-display text-[18px] font-bold text-kumo-dark">{title}</p>
      {children && <p className="mx-auto mt-1 max-w-[44ch] text-[14px] text-kumo-dark/70">{children}</p>}
    </div>
  );
}
