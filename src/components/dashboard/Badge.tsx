// src/components/dashboard/Badge.tsx

const MAP: Record<string, string> = {
  Active: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  Pending: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  Sold: 'bg-slate-100 text-slate-500 ring-slate-500/20',
  Rejected: 'bg-red-50 text-red-600 ring-red-600/20',
  'New / Unassigned': 'bg-blue-50 text-blue-700 ring-blue-600/20',
  'Visit Scheduled': 'bg-sky-50 text-sky-700 ring-sky-600/20',
  'Visit Completed': 'bg-sky-50 text-sky-700 ring-sky-600/20',
  'Owner Approval Pending': 'bg-amber-50 text-amber-700 ring-amber-600/20',
  Negotiation: 'bg-violet-50 text-violet-700 ring-violet-600/20',
  'LOI / Agreement': 'bg-violet-50 text-violet-700 ring-violet-600/20',
  Won: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  Lost: 'bg-red-50 text-red-600 ring-red-600/20',
  'On Hold': 'bg-slate-100 text-slate-600 ring-slate-500/20',
};

const LABEL: Record<string, string> = { 'New / Unassigned': 'New interest', Won: 'Closed won', Lost: 'Closed lost' };

export default function Badge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${
        MAP[status] ?? 'bg-indigo-50 text-indigo-700 ring-indigo-600/20'
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {LABEL[status] ?? status}
    </span>
  );
}
