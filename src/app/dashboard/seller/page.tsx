'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useDispatch } from 'react-redux';

import Sidebar, { NavItem } from '@/src/components/dashboard/Sidebar';
import Topbar from '@/src/components/dashboard/Topbar';
import PropertiesTab from '@/src/components/dashboard/PropertiesTab';
import LeadsTab from '@/src/components/dashboard/LeadsTab';
import {
  clearDashboardSession,
  DashboardSession,
  getDashboardSession,
} from '@/src/lib/dashboard-auth';
import { setLogOut } from '@/src/redux/features/auth/authSlice';
import type { AppDispatch } from '@/src/redux/store';

const TITLES: Record<NavItem, { heading: string; sub: string }> = {
  properties: { heading: 'My Properties', sub: 'Manage your hospitality listings and track their approval' },
  leads: { heading: 'Lead Inquiries', sub: 'Interest received on your listings, handled by your PreleaseHub agent' },
};

export default function SellerDashboardPage() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const [session, setSession] = useState<DashboardSession | null>(null);
  const [active, setActive] = useState<NavItem>('properties');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  // Phones get the icon-only rail so the page keeps its width.
  useEffect(() => { if (window.matchMedia("(max-width: 767px)").matches) setSidebarOpen(false); }, []);

  useEffect(() => {
    const current = getDashboardSession();
    if (!current || current.role !== 'seller') {
      router.replace('/dashboard');
      return;
    }
    setSession(current);
  }, [router]);

  if (!session || session.role !== 'seller') {
    return null;
  }

  return (
    <div className="flex h-full bg-slate-50">
      <Sidebar
        active={active}
        onNav={setActive}
        onLogout={() => {
          dispatch(setLogOut());
          clearDashboardSession();
          setSession(null);
          router.replace('/');
        }}
        open={sidebarOpen}
        onToggle={() => setSidebarOpen((p) => !p)}
        accountLabel="Seller Account"
        accountName={session.name}
        accountEmail={session.email}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Topbar {...TITLES[active]} />
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="mx-auto w-full max-w-6xl">
            {active === 'properties' ? <PropertiesTab /> : <LeadsTab />}
          </div>
        </main>
      </div>
    </div>
  );
}
