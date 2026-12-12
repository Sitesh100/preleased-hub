import { useMemo, useSyncExternalStore } from 'react';

export type DashboardRole = 'seller' | 'buyer' | 'lessee';

export interface DashboardSession {
  role: DashboardRole;
  email: string;
  label: string;
  name?: string;
  loggedInAt: number;
}

const SESSION_KEY = 'preleasehub:dashboardSession';

function isBrowser() {
  return typeof window !== 'undefined';
}

export function roleLabel(role: DashboardRole) {
  return role.charAt(0).toUpperCase() + role.slice(1);
}

export function getDashboardRoute(role: DashboardRole) {
  return `/dashboard/${role}`;
}

export function setDashboardSession(session: DashboardSession) {
  if (!isBrowser()) return;

  window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  window.localStorage.setItem('preleasehub:isLoggedIn', 'true');
}

export function getDashboardSession(): DashboardSession | null {
  if (!isBrowser()) return null;

  return parseSession(window.localStorage.getItem(SESSION_KEY));
}

function parseSession(raw: string | null): DashboardSession | null {
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as DashboardSession;

    if (!parsed.role || !parsed.email) {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}

export function clearDashboardSession() {
  if (!isBrowser()) return;

  window.localStorage.removeItem(SESSION_KEY);
  window.localStorage.removeItem('preleasehub:isLoggedIn');
}

const onStorage = (cb: () => void) => {
  window.addEventListener('storage', cb);
  return () => window.removeEventListener('storage', cb);
};

// The stored session as render state: null on the server and during hydration, then the real value
// (no hydration mismatch, no setState-in-effect). Redirects stay in effects that read getDashboardSession().
export function useDashboardSession() {
  const raw = useSyncExternalStore(onStorage, () => window.localStorage.getItem(SESSION_KEY), () => null);
  return useMemo(() => parseSession(raw), [raw]);
}

// Phones start with the icon-only sidebar. The page renders nothing until the session loads,
// so reading the viewport in the initial state can't cause a hydration mismatch.
export const startSidebarOpen = () => typeof window === 'undefined' || !window.matchMedia('(max-width: 767px)').matches;
