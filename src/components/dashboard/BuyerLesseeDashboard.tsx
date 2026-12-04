'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useDispatch } from 'react-redux';
import { ArrowRight, CalendarCheck, FileText, Handshake, Inbox, MessageCircle, Search, UserCheck } from 'lucide-react';
import Pagination, { pageInfo } from '@/src/components/shared/Pagination';
import Sidebar from '@/src/components/dashboard/Sidebar';
import Topbar from '@/src/components/dashboard/Topbar';
import StatCard from '@/src/components/dashboard/StatCard';
import LeadProgress from '@/src/components/dashboard/LeadProgress';
import Badge from '@/src/components/dashboard/Badge';
import {
  IGetMyInquiriesQueryResponse,
  IMyInquiryItem,
  useGetMyInquiriesQuery,
} from '@/src/redux/features/property/propertyApi';
import {
  clearDashboardSession,
  DashboardRole,
  type DashboardSession,
  getDashboardSession,
  roleLabel,
} from '@/src/lib/dashboard-auth';
import { whatsappEnquiryLink } from '@/src/lib/whatsapp';
import { setLogOut } from '@/src/redux/features/auth/authSlice';
import type { AppDispatch } from '@/src/redux/store';

interface BuyerLesseeDashboardProps {
  role: Extract<DashboardRole, 'buyer' | 'lessee'>;
}

type InquiryCard = {
  id: string;
  title: string;
  propertyCode: string;
  role: string;
  interest: string;
  budget: string;
  timeline: string;
  status: string;
  agentName: string;
  visitPlanned: boolean;
  visitDate: string;
};

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== 'object') {
    return null;
  }

  return value as Record<string, unknown>;
}

function firstText(...values: unknown[]): string | null {
  for (const value of values) {
    if (typeof value === 'string' && value.trim()) {
      return value.trim();
    }
    if (typeof value === 'number') {
      return String(value);
    }
  }
  return null;
}

function extractInquiries(response: IGetMyInquiriesQueryResponse | undefined): IMyInquiryItem[] {
  if (Array.isArray(response)) {
    return response;
  }

  if (!response || typeof response !== 'object') {
    return [];
  }

  const data = (response as { data?: unknown }).data;
  if (Array.isArray(data)) {
    return data as IMyInquiryItem[];
  }

  const results = (response as { results?: unknown }).results;
  if (Array.isArray(results)) {
    return results as IMyInquiryItem[];
  }

  return [];
}

function normalizeInquiries(items: IMyInquiryItem[]): InquiryCard[] {
  return items.map((item, index) => {
    const record = asRecord(item) ?? {};
    return {
      id: firstText(record.id) ?? `${index + 1}`,
      title: firstText(record.property_name) ?? `Enquiry #${index + 1}`,
      propertyCode: firstText(record.property_code) ?? '',
      role: firstText(record.prospect_role) ?? 'N/A',
      interest: firstText(record.interest) ?? 'Not specified',
      budget: firstText(record.budget) ?? 'To be discussed',
      timeline: firstText(record.timeline) ?? 'Not specified',
      status: firstText(record.status) ?? 'New / Unassigned',
      agentName: firstText(record.agent_name) ?? '',
      visitPlanned: record.visit_planned === true,
      visitDate: firstText(record.visit_date) ?? '',
    };
  });
}

function getErrorMessage(error: unknown): string {
  const errorRecord = asRecord(error);
  const data = asRecord(errorRecord?.data);
  return (
    firstText(data?.message, errorRecord?.error, errorRecord?.status) ??
    'Unable to load your inquiries right now.'
  );
}

export default function BuyerLesseeDashboard({ role }: BuyerLesseeDashboardProps) {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  // Read the session after mount: localStorage doesn't exist during SSR (avoids a hydration mismatch).
  const [session, setSession] = useState<DashboardSession | null | undefined>(undefined);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  // Phones get the icon-only rail so the page keeps its width.
  useEffect(() => { if (window.matchMedia("(max-width: 767px)").matches) setSidebarOpen(false); }, []);
  const [page, setPage] = useState(1);
  const { data, isLoading, isFetching, isError, error } = useGetMyInquiriesQuery({ page, page_size: 10 });
  // Counts over every page, from the server.
  const summary = ((data as { summary?: Record<string, number> } | undefined)?.summary ?? {}) as Record<string, number>;
  const n = (k: string) => String(summary[k] ?? 0);

  const requests = useMemo(() => normalizeInquiries(extractInquiries(data)), [data]);

  useEffect(() => {
    const current = getDashboardSession();
    if (!current || current.role !== role) router.replace('/');
    // eslint-disable-next-line react-hooks/set-state-in-effect
    else setSession(current);
  }, [role, router]);

  if (!session || session.role !== role) {
    return null;
  }

  function handleLogout() {
    dispatch(setLogOut());
    clearDashboardSession();
    setSession(null);
    router.replace('/');
  }

  const roleTitle = roleLabel(role);
  const firstName = session.name?.split(' ')[0];
  const lookingFor = role === 'buyer' ? 'hotels, resorts and pre-leased assets to invest in' : 'hospitality properties to lease and operate';

  return (
    <div className="flex h-full bg-slate-50">
      <Sidebar
        active="requests"
        onNav={() => {}}
        items={[{ id: 'requests', label: 'My Enquiries', icon: FileText, count: summary.total ?? 0 }]}
        onLogout={handleLogout}
        open={sidebarOpen}
        onToggle={() => setSidebarOpen((p) => !p)}
        accountLabel={`${roleTitle} Account`}
        accountName={session.name}
        accountEmail={session.email}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Topbar heading={`${roleTitle} Dashboard`} sub="Track every property you have shown interest in" />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="mx-auto w-full max-w-6xl space-y-6">
            <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#0f3557] to-[#1a6db5] p-6 text-white shadow-sm sm:p-8">
              <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10" />
              <div className="absolute -bottom-16 right-24 h-32 w-32 rounded-full bg-white/5" />
              <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm text-sky-200">Welcome back{firstName ? `, ${firstName}` : ''} 👋</p>
                  <h2 className="mt-1 text-2xl font-bold sm:text-3xl">Find your next deal</h2>
                  <p className="mt-2 max-w-xl text-sm text-white/75">
                    Browse verified {lookingFor}. Tap &ldquo;I am Interested&rdquo; on any listing and our agent will
                    connect with you within 24 hours.
                  </p>
                </div>
                <Link
                  href="/listings"
                  className="inline-flex h-11 shrink-0 items-center gap-2 rounded-xl bg-white px-5 text-sm font-semibold text-[#0f3557] shadow transition hover:bg-sky-50"
                >
                  <Search className="h-4 w-4" /> Explore Listings
                </Link>
              </div>
            </section>

            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <StatCard label="Enquiries" value={n('total')} sub="properties you liked" icon={Inbox} tone="blue" />
              <StatCard label="Agent Assigned" value={n('assigned')} sub="relationship manager on it" icon={UserCheck} tone="violet" />
              <StatCard label="Site Visits" value={n('visits')} sub="planned with your agent" icon={CalendarCheck} tone="amber" />
              <StatCard label="Deals Closed" value={n('won')} sub="successful closures" icon={Handshake} tone="green" />
            </div>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold leading-tight text-slate-900">My Enquiries</h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Your PreleaseHub relationship manager handles each enquiry end-to-end — calls, site visits and paperwork.
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-4">
                {isLoading ? (
                  <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-400">
                    Loading your enquiries...
                  </div>
                ) : isError ? (
                  <div className="rounded-2xl border border-dashed border-red-200 bg-red-50 p-8 text-center text-sm text-red-600">
                    {getErrorMessage(error)}
                  </div>
                ) : requests.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-10 text-center">
                    <Inbox className="mx-auto h-10 w-10 text-slate-300" />
                    <p className="mt-3 text-sm font-semibold text-slate-700">No enquiries yet</p>
                    <p className="mt-1 text-sm text-slate-500">Open any listing and click &ldquo;I am Interested&rdquo;.</p>
                    <Link href="/listings" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#1a6db5] hover:underline">
                      Browse listings <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                ) : (
                  requests.map((request) => (
                    <article key={request.id} className="rounded-2xl border border-slate-200 p-5 transition hover:border-blue-200 hover:shadow-sm">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-lg font-bold leading-tight text-slate-900">{request.title}</h3>
                            <Badge status={request.status} />
                          </div>
                          <p className="mt-1 text-xs text-slate-400">
                            Ref {request.id}{request.propertyCode ? ` · ${request.propertyCode}` : ''}
                          </p>
                          <div className="mt-3 flex flex-wrap gap-2 text-xs">
                            <span className="rounded-lg bg-slate-100 px-2 py-1 text-slate-600">{request.interest}</span>
                            <span className="rounded-lg bg-slate-100 px-2 py-1 text-slate-600">Budget: {request.budget}</span>
                            {request.visitPlanned && (
                              <span className="rounded-lg bg-sky-50 px-2 py-1 text-sky-700">
                                Visit: {request.visitDate || 'date to be confirmed'}
                              </span>
                            )}
                          </div>
                        </div>
                        <a
                          href={whatsappEnquiryLink(request.id, request.propertyCode, request.title)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl bg-[#25D366] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#1ebe5d]"
                        >
                          <MessageCircle className="h-4 w-4" /> WhatsApp
                        </a>
                      </div>

                      <div className="mt-4 flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-2.5">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#1a6db5] shadow-sm">
                          <UserCheck className="h-4 w-4" />
                        </span>
                        <p className="text-sm text-slate-600">
                          {request.agentName ? (
                            <>Your relationship manager: <b className="text-slate-900">{request.agentName}</b></>
                          ) : (
                            'An agent is being assigned — expect a call within 24 hours.'
                          )}
                        </p>
                      </div>

                      <div className="mt-4">
                        <LeadProgress status={request.status} />
                      </div>
                    </article>
                  ))
                )}
              </div>
              <div className={isFetching ? 'opacity-60' : ''}>
                <Pagination pagination={pageInfo(data)} onPageChange={setPage} noun="enquiries" />
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}
