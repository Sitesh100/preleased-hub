// src/components/dashboard/LeadsTab.tsx
'use client';

import { useMemo, useState } from 'react';
import { BellRing, CalendarCheck, Handshake, Inbox, UserCheck, Users } from 'lucide-react';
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
        .slice(0, 8),
    [leads]
  );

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

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <BellRing className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-lg font-bold leading-tight text-slate-900">Updates from PreleaseHub</h2>
            <p className="text-sm text-gray-500 mt-1">
              You receive these separately on WhatsApp. You are never placed in a group with the interested party —
              your agent contacts you directly for availability, terms and visits.
            </p>
          </div>
        </div>

        {isLoading ? empty('Loading updates...') : isError ? (
          <div className="mt-5 rounded-2xl border border-dashed border-red-200 bg-red-50 p-6 text-center text-sm text-red-600">
            {getErrorMessage(error)}
          </div>
        ) : updates.length === 0 ? empty('No updates yet.') : (
          <div className="mt-5 space-y-3">
            {updates.map((u, i) => (
              <div key={`${u.lead.id}-${i}`} className="relative rounded-xl border-l-4 border-[#1a6db5] bg-slate-50 p-4">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{u.title} · <span className="text-[#1a6db5]">{u.lead.property_code}</span></p>
                    <p className="mt-1 text-sm text-slate-500">{u.detail}</p>
                  </div>
                  <span className="text-xs text-gray-400 shrink-0">{fmt(u.at)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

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
