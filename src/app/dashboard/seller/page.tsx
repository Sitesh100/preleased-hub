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
  getDashboardSession,
  startSidebarOpen,
  useDashboardSession,
} from '@/src/lib/dashboard-auth';
import { setLogOut } from '@/src/redux/features/auth/authSlice';
import type { AppDispatch } from '@/src/redux/store';

const TITLES: Record<NavItem, { heading: string; sub: string }> = {
  properties: { heading: 'My Listings', sub: 'Manage your hospitality listings and track their approval' },
  leads: { heading: 'Interested Leads', sub: 'Interest and meetings on your listings, coordinated by your PreleaseHub relationship manager' },
};

export default function SellerDashboardPage() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const session = useDashboardSession();
  const [active, setActive] = useState<NavItem>('leads');
  const [sidebarOpen, setSidebarOpen] = useState(startSidebarOpen);

  useEffect(() => {
    const current = getDashboardSession();
    if (!current || current.role !== 'seller') router.replace('/dashboard');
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
