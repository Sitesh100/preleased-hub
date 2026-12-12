// src/components/dashboard/Sidebar.tsx — shared by seller, buyer and lessee dashboards.
'use client';

import Link from 'next/link';
import Image from 'next/image';
import { ChevronLeft, LayoutGrid, LogOut, MessageSquare, type LucideIcon } from 'lucide-react';
import logo from '@/src/assets/logo/logo.png';

export type NavItem = 'properties' | 'leads';

export interface SidebarItem<T extends string> {
  id: T;
  label: string;
  icon: LucideIcon;
  count?: number;
}

const SELLER_ITEMS: SidebarItem<NavItem>[] = [
  // Guide §12.4: the seller's home is interested leads and meeting updates; listings are a separate area.
  { id: 'leads', label: 'Interested Leads', icon: MessageSquare },
  { id: 'properties', label: 'My Listings', icon: LayoutGrid },
];

interface SidebarProps<T extends string> {
  active: T;
  onNav: (item: T) => void;
  onLogout: () => void;
  open: boolean;
  onToggle: () => void;
  items?: SidebarItem<T>[];
  accountLabel?: string;
  accountName?: string;
  accountEmail?: string;
}

export default function Sidebar<T extends string = NavItem>({
  active,
  onNav,
  onLogout,
  open,
  onToggle,
  items = SELLER_ITEMS as unknown as SidebarItem<T>[],
  accountLabel = 'Seller Account',
  accountName,
  accountEmail = '',
}: SidebarProps<T>) {
  const display = accountName || accountLabel;
  return (
    <aside
      className={`shrink-0 ${open ? 'w-60' : 'w-[72px]'} flex flex-col bg-gradient-to-b from-[#0f3557] to-[#0a2540] text-white transition-all duration-300`}
    >
      <div className="flex h-16 shrink-0 items-center gap-2 border-b border-white/10 px-4">
        {open && (
          <Link href="/" className="flex min-w-0 items-center gap-2">
            <Image src={logo} alt="PreleaseHub" className="h-9 w-auto rounded-md bg-white px-1.5 py-0.5" />
          </Link>
        )}
        <button
          onClick={onToggle}
          aria-label={open ? 'Collapse sidebar' : 'Expand sidebar'}
          className="ml-auto flex h-8 w-8 items-center justify-center rounded-lg text-white/70 transition hover:bg-white/10 hover:text-white"
        >
          <ChevronLeft className={`h-4 w-4 transition-transform ${open ? '' : 'rotate-180'}`} />
        </button>
      </div>

      <div className={`border-b border-white/10 ${open ? 'px-4' : 'px-3'} py-4`}>
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 to-blue-600 text-sm font-bold shadow-inner">
            {display.charAt(0).toUpperCase()}
          </div>
          {open && (
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold leading-tight">{display}</p>
              <p className="mt-0.5 inline-block rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-medium text-sky-200">
                {accountLabel}
              </p>
              {accountEmail && <p className="mt-1 truncate text-[11px] text-white/50">{accountEmail}</p>}
            </div>
          )}
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4">
        {open && <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/40">Menu</p>}
        {items.map(({ id, label, icon: Icon, count }) => {
          const isActive = active === id;
          return (
            <button
              key={id}
              onClick={() => onNav(id)}
              title={label}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                isActive ? 'bg-white text-[#0f3557] shadow-sm' : 'text-white/70 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {open && <span className="flex-1 truncate text-left">{label}</span>}
              {open && count !== undefined && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    isActive ? 'bg-[#0f3557] text-white' : 'bg-white/15 text-white'
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="border-t border-white/10 px-3 pb-4 pt-3">
        <button
          onClick={onLogout}
          title="Logout"
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-white/70 transition-all hover:bg-red-500/20 hover:text-white"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {open && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
}
