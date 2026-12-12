// src/components/dashboard/LeadsTab.tsx
'use client';

import { useMemo, useState, useSyncExternalStore } from 'react';
import { BellRing, CalendarCheck, CalendarClock, ChevronDown, Handshake, Inbox, Info, UserCheck, Users } from 'lucide-react';
import LeadProgress from './LeadProgress';
import StatCard from './StatCard';
import Badge from './Badge';
import { MODE_LABEL, type SharedVisit, visitState, whenIST } from '@/src/lib/visits';
import { useGetSellerReceivedInquiriesQuery } from '@/src/redux/features/property/propertyApi';
import Pagination, { pageInfo } from "@/src/components/shared/Pagination";


// Lister view of a lead (guide §12.4): the prospect's role, never their name or phone —
// PreleaseHub's relationship manager coordinates both sides and introduces them only with consent.
type ListerLead = {
  id: string;
  property_name: string;
  property_code: string;
  prospect_role: string;
  visits?: SharedVisit[];
  interest: string;
  budget: string;
  timeline: string;
  status: string;
  agent_name: string;
  visit_planned: boolean;
  visit_date: string;
  created_at: string;
  activities: { title: string; detail: string; at: string }[];
};

const fmt = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleString();
};

// "3 hours ago"; the exact time is in the tooltip.
const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
const ago = (iso: string) => {
  const s = (new Date(iso).getTime() - Date.now()) / 1000;
  if (Number.isNaN(s)) return iso;
  for (const [unit, sec] of [['year', 31536e3], ['month', 2592e3], ['week', 604800], ['day', 86400], ['hour', 3600], ['minute', 60]] as const)
    if (Math.abs(s) >= sec) return rtf.format(Math.round(s / sec), unit);
  return 'just now';
};
const updateIcon = (title: string) => (/visit|meeting/i.test(title) ? CalendarClock : /agent|updated|contact/i.test(title) ? UserCheck : /notified|enquiry/i.test(title) ? Inbox : Info);

// When the lister last opened the updates panel, so newer updates can be flagged as new.
const SEEN_KEY = 'preleasehub:lister-updates-seen';
const noop = () => () => {};

function getErrorMessage(error: unknown): string {
  const message = (error as { data?: { message?: string } })?.data?.message;
  return message ?? 'Unable to load enquiries right now.';
}

export default function LeadsTab() {
  const [page, setPage] = useState(1);
  const { data, isLoading, isFetching, isError, error } = useGetSellerReceivedInquiriesQuery({ page, page_size: 10 });
  // Counts over every page, from the server.
  const summary = ((data as { summary?: Record<string, number> } | undefined)?.summary ?? {}) as Record<string, number>;
  const n = (k: string) => String(summary[k] ?? 0);

  const leads = useMemo(() => {
    const list = (data as { data?: unknown } | undefined)?.data;
    return Array.isArray(list) ? (list as ListerLead[]) : [];
  }, [data]);

  const updates = useMemo(
    () =>
      leads
        .flatMap((l) => l.activities.map((a) => ({ ...a, lead: l })))
        .sort((a, b) => b.at.localeCompare(a.at))
        .slice(0, 30),
    [leads]
  );
  // null on the server (no localStorage), so the first render matches; '' = never opened.
  const seen = useSyncExternalStore(noop, () => localStorage.getItem(SEEN_KEY) ?? '', () => null);
  const [highlightAfter, setHighlightAfter] = useState<string | null>(null);
  const newCount = seen === null ? 0 : updates.filter((u) => u.at > seen).length;
  const onToggle = (e: React.SyntheticEvent<HTMLDetailsElement>) => {
    if (!e.currentTarget.open || !updates.length) return;
    if (highlightAfter === null) setHighlightAfter(seen ?? '');
    localStorage.setItem(SEEN_KEY, updates[0].at);
  };

  const empty = (text: string) => (
    <div className="mt-5 rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-400">
      {text}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Enquiries" value={n('total')} sub="on my listings" icon={Inbox} tone="blue" />
        <StatCard label="Agent Assigned" value={n('assigned')} sub="PreleaseHub relationship manager" icon={UserCheck} tone="violet" />
        <StatCard label="Visits Coordinated" value={n('visits')} sub="arranged by your agent" icon={CalendarCheck} tone="amber" />
        <StatCard label="Deals Closed" value={n('won')} sub="won enquiries" icon={Handshake} tone="green" />
      </div>

      <details onToggle={onToggle} className="group rounded-2xl border border-slate-200 bg-white shadow-sm">
        <summary className="flex cursor-pointer list-none items-center gap-3 rounded-2xl p-5 transition hover:bg-slate-50/70 sm:px-6 [&::-webkit-details-marker]:hidden">
          <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <BellRing className="h-4 w-4" />
            {newCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-3 w-3">
                <span className="absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75 motion-safe:animate-ping" />
                <span className="relative inline-flex h-3 w-3 rounded-full border-2 border-white bg-red-500" />
              </span>
            )}
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-2">
              <span className="text-lg font-bold leading-tight text-slate-900">Updates from PreleaseHub</span>
              {newCount > 0 && (
                <span className="rounded-full bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-600 ring-1 ring-red-100">
                  {newCount} new
                </span>
              )}
            </span>
            <span className="mt-0.5 block text-sm text-slate-500">
              {isLoading ? 'Loading…' : updates.length ? `${updates.length} update${updates.length === 1 ? '' : 's'} · latest ${ago(updates[0].at)}` : 'No updates yet'}
            </span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 shadow-sm transition group-hover:border-slate-300">
            <span className="hidden sm:inline group-open:hidden">Show updates</span>
            <span className="hidden sm:group-open:inline">Hide</span>
            <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
          </span>
        </summary>

        <div className="border-t border-slate-100 px-5 pb-5 sm:px-6">
          <p className="mt-4 rounded-lg bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-500">
            You also get these on WhatsApp. You are never put in a group with the interested party; your agent contacts you directly about availability, terms and visits.
          </p>
          {isLoading ? empty('Loading updates...') : isError ? (
            <div className="mt-5 rounded-2xl border border-dashed border-red-200 bg-red-50 p-6 text-center text-sm text-red-600">
              {getErrorMessage(error)}
            </div>
          ) : updates.length === 0 ? empty('No updates yet.') : (
            <ol className="mt-4 max-h-[440px] overflow-y-auto pr-1">
              {updates.map((u, i) => {
                const Icon = updateIcon(u.title);
                const isNew = highlightAfter !== null && u.at > highlightAfter;
                return (
                  <li key={`${u.lead.id}-${i}`} className="relative flex gap-3 pb-4 last:pb-0">
                    {i < updates.length - 1 && <span className="absolute left-[15px] top-9 bottom-0 w-px bg-slate-200" aria-hidden />}
                    <span className={`relative mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ring-4 ring-white ${isNew ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <div className={`min-w-0 flex-1 rounded-xl px-3 py-2 ${isNew ? 'bg-blue-50/70' : ''}`}>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="text-sm font-semibold text-slate-900">{u.title}</span>
                        <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-medium text-[#1a6db5]">{u.lead.property_code}</span>
                        {isNew && <span className="rounded-full bg-blue-600 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">New</span>}
                        <time dateTime={u.at} title={fmt(u.at)} className="ml-auto text-xs text-slate-400">{ago(u.at)}</time>
                      </div>
                      <p className="mt-0.5 text-sm leading-relaxed text-slate-600">{u.detail}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      </details>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <Users className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-lg font-bold leading-tight text-slate-900">Enquiries on My Listings</h2>
            <p className="text-sm text-gray-500 mt-1">
              You see who is interested by role only. Their name and contact details stay with PreleaseHub until they
              agree to an introduction; your relationship manager coordinates every call, meeting and site visit.
            </p>
          </div>
        </div>

        {isLoading ? empty('Loading enquiries...') : isError ? (
          <div className="mt-5 rounded-2xl border border-dashed border-red-200 bg-red-50 p-6 text-center text-sm text-red-600">
            {getErrorMessage(error)}
          </div>
        ) : leads.length === 0 ? empty('No enquiries yet.') : (
          <div className="mt-5 space-y-3">
            {leads.map((lead) => (
              <div key={lead.id} className="rounded-2xl border border-slate-200 p-5 transition hover:border-blue-200 hover:shadow-sm">
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div>
                    <p className="text-lg font-bold leading-tight text-slate-900">{lead.property_name}</p>
                    <p className="mt-2 text-sm text-slate-500">
                      Enquiry {lead.id} • {lead.property_code} • Interested party: {lead.prospect_role}
                    </p>
                    <p className="text-sm text-slate-500 mt-1">
                      Interest: {lead.interest} • Budget: {lead.budget} • Timeline: {lead.timeline}
                    </p>
                    <p className="text-sm text-slate-500 mt-1">
                      Received: {fmt(lead.created_at)}
                      {lead.visit_planned ? ` • Visit: ${lead.visit_date || 'date to be confirmed'}` : ''}
                    </p>
                    {(lead.visits ?? []).filter((v) => v.status === 'scheduled').map((v) => (
                      <p key={v.id} className="mt-2 flex flex-wrap items-center gap-2 rounded-xl bg-sky-50 px-3 py-2 text-sm text-sky-900">
                        <CalendarCheck className="h-4 w-4 shrink-0" />
                        {MODE_LABEL[v.mode]}: <b>{whenIST(v.scheduled_at)}</b>
                        <span className="text-xs text-sky-700">({visitState(v).label})</span>
                      </p>
                    ))}
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <Badge status={lead.status} />
                      <span className="inline-flex items-center gap-1 rounded-full border border-black/10 bg-[#f7f8fa] px-3 py-1 text-xs text-gray-500">
                        <UserCheck className="h-3.5 w-3.5" />
                        {lead.agent_name || 'Awaiting allocation'}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="mt-4 border-t border-slate-100 pt-4">
                  <LeadProgress status={lead.status} />
                </div>
              </div>
            ))}
          </div>
        )}
        <div className={isFetching ? 'opacity-60' : ''}>
          <Pagination pagination={pageInfo(data)} onPageChange={setPage} noun="enquiries" />
        </div>
      </section>
    </div>
  );
}
