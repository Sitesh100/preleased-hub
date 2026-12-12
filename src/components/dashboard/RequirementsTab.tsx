'use client';

// "My Requirements" (Phase 3): briefs the user submitted from the investor / operator pages.
import Link from 'next/link';
import { ClipboardList, UserCheck } from 'lucide-react';
import { useGetMyRequirementsQuery } from '@/src/redux/features/requirement/requirementApi';
import {
  budgetText, conditionLabel, keysText, modelLabels, REQUIREMENT_STATUS_LABEL, REQUIREMENT_TYPE_LABEL, timelineLabel,
} from '@/src/lib/requirements';

export default function RequirementsTab() {
  const { data, isLoading, isError } = useGetMyRequirementsQuery();
  const list = data?.data ?? [];

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900">My Requirements</h2>
          <p className="mt-1 text-sm text-slate-500">Briefs you shared with us. Your relationship manager matches them with properties and owners.</p>
        </div>
        <div className="flex shrink-0 gap-2 text-sm font-semibold">
          <Link href="/for-investors#requirement" className="rounded-xl border border-slate-200 px-3 py-2 text-slate-700 hover:border-slate-400">+ Investment</Link>
          <Link href="/for-operators#requirement" className="rounded-xl border border-slate-200 px-3 py-2 text-slate-700 hover:border-slate-400">+ Operator</Link>
        </div>
      </div>

      <div className="mt-5 space-y-4">
        {isLoading ? (
          <p className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-400">Loading your requirements...</p>
        ) : isError ? (
          <p className="rounded-2xl border border-dashed border-red-200 bg-red-50 p-8 text-center text-sm text-red-600">Unable to load your requirements right now.</p>
        ) : list.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-10 text-center">
            <ClipboardList className="mx-auto h-10 w-10 text-slate-300" />
            <p className="mt-3 text-sm font-semibold text-slate-700">No requirements yet</p>
            <p className="mt-1 text-sm text-slate-500">Haven&rsquo;t found the right property? Tell us what you need.</p>
          </div>
        ) : (
          list.map((r) => {
            const facts = [
              keysText(r),
              r.property_type_labels.join(', '),
              modelLabels(r.commercial_models).join(', '),
              budgetText(r) && `Budget ${budgetText(r)}`,
              conditionLabel(r.property_condition),
              timelineLabel(r.timeline),
            ].filter(Boolean) as string[];
            return (
              <article key={r.id} className="rounded-2xl border border-slate-200 p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-bold text-slate-900">{REQUIREMENT_TYPE_LABEL[r.type]} requirement · {r.locations}</h3>
                  <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">{REQUIREMENT_STATUS_LABEL[r.status] ?? r.status}</span>
                  {r.is_public_brief && <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">Published anonymously</span>}
                </div>
                <p className="mt-1 text-xs text-slate-400">Ref {r.id} · {new Date(r.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                <div className="mt-3 flex flex-wrap gap-2 text-xs">
                  {facts.map((f) => <span key={f} className="rounded-lg bg-slate-100 px-2 py-1 text-slate-600">{f}</span>)}
                </div>
                <p className="mt-4 flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2.5 text-sm text-slate-600">
                  <UserCheck className="h-4 w-4 shrink-0 text-[#1a6db5]" />
                  {r.agent_name ? <>Your relationship manager: <b className="text-slate-900">{r.agent_name}</b></> : 'A relationship manager is being assigned.'}
                </p>
              </article>
            );
          })
        )}
      </div>
    </section>
  );
}
