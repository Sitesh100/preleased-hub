// src/components/dashboard/StatCard.tsx
import type { LucideIcon } from 'lucide-react';

const TONES = {
  blue: 'bg-blue-50 text-blue-600',
  green: 'bg-emerald-50 text-emerald-600',
  amber: 'bg-amber-50 text-amber-600',
  red: 'bg-red-50 text-red-600',
  violet: 'bg-violet-50 text-violet-600',
} as const;

interface StatCardProps {
  label: string;
  value: string;
  sub: string;
  icon?: LucideIcon;
  tone?: keyof typeof TONES;
}

export default function StatCard({ label, value, sub, icon: Icon, tone = 'blue' }: StatCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</p>
        {Icon && (
          <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${TONES[tone]}`}>
            <Icon className="h-4 w-4" />
          </span>
        )}
      </div>
      <p className="mt-2 text-3xl font-bold leading-none text-slate-900">{value}</p>
      <p className="mt-1.5 text-xs text-slate-500">{sub}</p>
    </div>
  );
}
