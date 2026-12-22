'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  ShoppingBag,
  TicketPercent,
  X,
} from 'lucide-react';
import { logout } from '@/app/actions/auth';

const LINKS = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard },
  { href: '/admin/orders', label: 'Orders', icon: ShoppingBag },
  { href: '/admin/products', label: 'Products', icon: Package },
  { href: '/admin/promotions', label: 'Promotions', icon: TicketPercent },
];

export function AdminShell({
  email,
  pendingOrders,
  children,
}: {
  email: string | null;
  pendingOrders: number;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <div className="min-h-[100dvh] text-[15px] leading-normal md:pl-[260px]">
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-kumo-border bg-white px-5 py-3 md:hidden">
        <Link href="/admin" aria-label="Overview">
          <Image src="/brand-logo.png" alt="Kumoo" width={200} height={72} className="h-[44px] w-auto" />
        </Link>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          aria-expanded={open}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-kumo-border text-kumo-dark"
        >
          <Menu size={20} />
        </button>
      </div>

      {open && (
        <div
          className="fixed inset-0 z-40 bg-kumo-dark/40 md:hidden"
          onClick={() => setOpen(false)}
          aria-hidden
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-kumo-border bg-white p-5 transition-[translate,visibility] duration-300 md:visible md:translate-x-0 ${open ? 'visible translate-x-0' : 'invisible -translate-x-full'}`}
      >
        <div className="mb-6 flex items-center justify-between">
          <Link href="/admin" aria-label="Overview">
            <Image
              src="/brand-logo.png"
              alt="Kumoo"
              width={200}
              height={72}
              className="h-[56px] w-auto"
              preload
            />
          </Link>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
            className="flex h-11 w-11 items-center justify-center rounded-full text-kumo-dark md:hidden"
          >
            <X size={20} />
          </button>
        </div>

        <nav aria-label="Admin" className="flex flex-col gap-1">
          {LINKS.map(({ href, label, icon: Icon }) => {
            const active = href === '/admin' ? pathname === href : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-3 rounded-full px-4 py-2.5 font-bold ${active ? 'bg-kumo-dark text-white' : 'text-kumo-dark/75 hover:bg-kumo-offwhite hover:text-kumo-dark'}`}
              >
                <Icon size={18} aria-hidden />
                {label}
                {href === '/admin/orders' && pendingOrders > 0 && (
                  <span
                    className="ml-auto rounded-full bg-amber-100 px-2 py-0.5 text-[12px] font-bold text-amber-900"
                    aria-label={`${pendingOrders} pending`}
                  >
                    {pendingOrders}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto border-t border-kumo-border pt-4">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-3 rounded-full px-4 py-2.5 font-bold text-kumo-dark/75 hover:bg-kumo-offwhite hover:text-kumo-dark"
          >
            <ExternalLink size={18} aria-hidden />
            View shop
          </a>
{email && (<>
          <form action={logout}>
            <button
              type="submit"
              className="flex w-full items-center gap-3 rounded-full px-4 py-2.5 font-bold text-kumo-dark/75 transition-colors hover:bg-kumo-offwhite hover:text-kumo-dark"
            >
              <LogOut size={18} aria-hidden />
              Sign out
            </button>
          </form>
          <p className="mt-2 truncate px-4 text-[13px] text-kumo-dark/70" title={email}>
            {email}
          </p>
        </>)}
</div>
      </aside>

      <div className="mx-auto w-full max-w-[1120px] px-5 py-7 md:px-10 md:py-10">{children}</div>
    </div>
  );
}
