'use client';

// "My Visits" (guide §12.5): scheduled, completed, cancelled and rescheduled visits across all enquiries.
import { CalendarCheck } from 'lucide-react';
import { useGetMyInquiriesQuery } from '@/src/redux/features/property/propertyApi';
import { DISCLOSURE_LABEL, MODE_LABEL, type SharedVisit, visitState, whenIST } from '@/src/lib/visits';

type Row = SharedVisit & { property: string; ref: string };

export default function VisitsTab() {
  const { data, isLoading, isError } = useGetMyInquiriesQuery();
  const leads = ((data as { data?: unknown } | undefined)?.data ?? []) as { id: string; property_name: string; visits?: SharedVisit[] }[];
  const rows: Row[] = leads.flatMap((l) => (l.visits ?? []).map((v) => ({ ...v, property: l.property_name, ref: l.id })));
  const upcoming = rows.filter((v) => v.status === 'scheduled').sort((a, b) => a.scheduled_at.localeCompare(b.scheduled_at));
  const past = rows.filter((v) => v.status !== 'scheduled').sort((a, b) => b.scheduled_at.localeCompare(a.scheduled_at));

  const list = (items: Row[], emptyText: string) =>
    items.length === 0 ? (
      <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-5 text-center text-sm text-slate-400">{emptyText}</p>
    ) : (
      <ul className="space-y-3">
        {items.map((v) => {
          const s = visitState(v);
          return (
            <li key={v.id} className="rounded-2xl border border-slate-200 p-4">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-semibold text-slate-900">{whenIST(v.scheduled_at)}</p>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${s.tone}`}>{s.label}</span>
              </div>
              <p className="mt-1 text-sm text-slate-600">{MODE_LABEL[v.mode]} · {v.property} <span className="text-slate-400">· Ref {v.ref}</span></p>
              {v.status === 'scheduled' && <p className="mt-1 text-xs text-slate-500">{DISCLOSURE_LABEL[v.location_disclosure]}</p>}
            </li>
          );
        })}
      </ul>
    );

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600"><CalendarCheck className="h-5 w-5" /></div>
        <div>
          <h2 className="text-lg font-bold text-slate-900">My Visits</h2>
          <p className="mt-1 text-sm text-slate-500">Site visits and virtual meetings your relationship manager arranges with owners.</p>
        </div>
      </div>
      {isLoading ? (
        <p className="mt-5 text-sm text-slate-400">Loading your visits...</p>
      ) : isError ? (
        <p className="mt-5 text-sm text-red-600">Unable to load your visits right now.</p>
      ) : (
        <div className="mt-5 space-y-6">
          <div>
            <h3 className="mb-2 text-sm font-semibold text-slate-700">Upcoming</h3>
            {list(upcoming, 'No visits scheduled. Show interest in a property and your relationship manager will arrange one.')}
          </div>
          <div>
            <h3 className="mb-2 text-sm font-semibold text-slate-700">Past, cancelled and rescheduled</h3>
            {list(past, 'Nothing here yet.')}
          </div>
        </div>
      )}
    </section>
  );
}
