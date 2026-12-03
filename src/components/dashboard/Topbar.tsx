// src/components/dashboard/Topbar.tsx — shared header for all dashboards.
'use client';

import Link from 'next/link';
import { Home, Search } from 'lucide-react';

interface TopbarProps {
  heading: string;
  sub: string;
}

export default function Topbar({ heading, sub }: TopbarProps) {
  return (
    <header className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-white/80 px-6 backdrop-blur">
      <div className="min-w-0">
        <h1 className="truncate text-lg font-bold leading-tight text-slate-900">{heading}</h1>
        <p className="truncate text-xs text-slate-500">{sub}</p>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <Link
          href="/listings"
          className="hidden h-9 items-center gap-2 rounded-xl border border-slate-200 px-3 text-xs font-semibold text-slate-700 transition hover:border-[#1a6db5] hover:text-[#1a6db5] sm:inline-flex"
        >
          <Search className="h-3.5 w-3.5" /> Explore Listings
        </Link>
        <Link
          href="/"
          aria-label="Home"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-50"
        >
          <Home className="h-4 w-4" />
        </Link>
      </div>
    </header>
  );
}
