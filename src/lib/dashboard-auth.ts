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

  const raw = window.localStorage.getItem(SESSION_KEY);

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
