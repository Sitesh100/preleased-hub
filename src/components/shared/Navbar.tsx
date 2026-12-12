'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ChevronDown, CircleUserRound, LayoutDashboard, LogOut, Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import logo from '@/src/assets/logo/logo.png';
import AuthPopup from '@/src/components/auth/AuthPopup';
import { clearDashboardSession, getDashboardRoute, getDashboardSession } from '@/src/lib/dashboard-auth';
import { setLogOut } from '@/src/redux/features/auth/authSlice';
import type { RootState } from '@/src/redux/store';

// Navigation by visitor intent (guide §5). Only pages that exist are linked; Plans & Services is added
// once pricing is approved.
const EXPLORE = { href: '/listings', label: 'Explore Properties' };
// Grouped under one "Who We Serve" item (dropdown on desktop, section on mobile).
const AUDIENCES = [
  { href: '/for-owners', label: 'For Owners', desc: 'List, sell or lease your hotel or resort' },
  { href: '/for-investors', label: 'For Investors', desc: 'Pre-leased and income-generating assets' },
  { href: '/for-operators', label: 'For Operators', desc: 'Find properties to lease or manage' },
];
const LINKS = [
  { href: '/how-it-works', label: 'How It Works' },
  { href: '/insights', label: 'Insights' },
  { href: '/about', label: 'About' },
];
const LIST_CTA = { href: '/post-property', label: 'List Your Property' };

// Hover darkens the tint and lifts slightly (the old hover turned the pill white, invisible on the white bar).
const pill = (active: boolean) =>
  `inline-flex rounded-[13px] px-4 py-2.5 text-sm font-normal leading-none whitespace-nowrap no-underline transition duration-200 ${
    active
      ? 'bg-[#0b1536] text-white shadow-sm'
      : 'bg-[#f2f4f8] text-[#1f1f1f] hover:-translate-y-px hover:bg-[#e3e9f5] hover:text-[#0b1536] hover:shadow-[0_4px_12px_-4px_rgba(11,21,54,0.25)] group-hover:bg-[#e3e9f5] group-hover:text-[#0b1536]'
  }`;
const mobilePill = (active: boolean) =>
  `rounded-xl px-4 py-3 text-sm font-medium transition-colors ${active ? 'bg-[#0b1536] text-white' : 'bg-[#f2f4f8] text-[#1f1f1f] hover:bg-white'}`;

const Navbar = () => {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useDispatch();
  const token = useSelector((state: RootState) => state.auth.token);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? 'hidden' : '';

    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    const syncLoginState = () => {
      if (typeof window === 'undefined') return;
      const localAuth = window.localStorage.getItem('preleasehub:isLoggedIn') === 'true';
      setIsLoggedIn(Boolean(token) || localAuth);
    };

    syncLoginState();
    window.addEventListener('storage', syncLoginState);

    return () => {
      window.removeEventListener('storage', syncLoginState);
    };
  }, [token]);

  // Close menus on navigation: adjust state during render (React's pattern for "reset when a value changes").
  const [menuPath, setMenuPath] = useState(pathname);
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setProfileMenuOpen(false);
    setMobileMenuOpen(false);
  }

  const isActive = (href: string) => !href.includes('#') && pathname.startsWith(href);
  const audienceActive = AUDIENCES.some((a) => isActive(a.href));

  function handleLogout() {
    dispatch(setLogOut());
    clearDashboardSession();
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem('preleasehub:isLoggedIn');
    }
    setIsLoggedIn(false);
    setProfileMenuOpen(false);
    router.push('/');
  }

  function handleDashboardClick() {
    const dashboardSession = getDashboardSession();
    const dashboardRoute = dashboardSession
      ? getDashboardRoute(dashboardSession.role)
      : '/dashboard';
    setProfileMenuOpen(false);
    setMobileMenuOpen(false);
    router.push(dashboardRoute);
  }

  return (
    <>
      <nav className="sticky top-0 z-40 w-full border-b bg-white/85 shadow-sm backdrop-blur-md">
        <div className="mx-auto flex h-[74px] max-w-screen-xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center">
            <Image
              src={logo}
              alt="PreleaseHub Logo"
              className="h-9 w-auto object-contain sm:h-10 lg:h-11"
              priority
            />
          </Link>

          <ul className="m-0 hidden list-none items-center gap-2.5 p-0 xl:flex">
            <li>
              <Link href={EXPLORE.href} className={pill(isActive(EXPLORE.href))}>{EXPLORE.label}</Link>
            </li>
            {/* Opens on hover and on keyboard focus (focus-within); pt-2 bridges the gap so the pointer can reach it. */}
            <li className="group relative">
              <button type="button" aria-haspopup="true" className={`${pill(audienceActive)} cursor-default items-center gap-1`}>
                Who We Serve
                <ChevronDown className="h-3.5 w-3.5 transition-transform group-hover:rotate-180 group-focus-within:rotate-180" />
              </button>
              <div className="invisible absolute left-1/2 top-full z-50 -translate-x-1/2 pt-2 opacity-0 transition duration-150 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                <ul className="m-0 w-72 list-none rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
                  {AUDIENCES.map(({ href, label, desc }) => (
                    <li key={href}>
                      <Link
                        href={href}
                        className={`block rounded-xl px-3.5 py-2.5 no-underline transition ${isActive(href) ? 'bg-[#f2f4f8]' : 'hover:bg-[#f2f4f8]'}`}
                      >
                        <span className="block text-sm font-medium text-[#020a25]">{label}</span>
                        <span className="block text-xs text-slate-500">{desc}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </li>
            {LINKS.map(({ href, label }) => (
              <li key={href}>
                <Link href={href} className={pill(isActive(href))}>{label}</Link>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            <Link
              href={LIST_CTA.href}
              className="hidden rounded-[13px] border border-[#020a25] px-4 py-2.5 text-sm font-medium text-[#020a25] whitespace-nowrap transition hover:bg-[#f2f4f8] sm:inline-flex"
            >
              {LIST_CTA.label}
            </Link>
            {!isLoggedIn ? (
              <button
                type="button"
                onClick={() => setAuthOpen(true)}
                className="hidden rounded-[13px] bg-[#020a25] px-5 py-2.5 text-sm font-medium text-white transition hover:opacity-95 xl:inline-flex"
              >
                Login
              </button>
            ) : (
              <div className="relative hidden xl:block">
                <button
                  type="button"
                  onClick={() => setProfileMenuOpen((prev) => !prev)}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#d5dbe7] bg-white text-[#020a25] transition hover:bg-slate-50"
                  aria-label="Open profile menu"
                  aria-expanded={profileMenuOpen}
                >
                  <CircleUserRound className="h-5 w-5" />
                </button>

                {profileMenuOpen && (
                  <div className="absolute right-0 mt-2 w-44 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
                    <button
                      type="button"
                      onClick={handleDashboardClick}
                      className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm text-slate-700 transition hover:bg-slate-50"
                    >
                      <LayoutDashboard className="h-4 w-4" />
                      Dashboard
                    </button>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm text-red-600 transition hover:bg-red-50"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#2f3a62] text-black transition hover:bg-gray-50 xl:hidden"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </nav>

      {mobileMenuOpen && (
        <div className="fixed inset-x-0 top-[74px] z-40 border-b border-[#223055] bg-[#040b24] shadow-lg backdrop-blur xl:hidden">
          <div className="mx-auto flex max-h-[calc(100vh-74px)] max-w-screen-xl flex-col overflow-y-auto px-4 py-4 sm:px-6">
            <Link
              href={LIST_CTA.href}
              onClick={() => setMobileMenuOpen(false)}
              className="mb-2 rounded-xl bg-[#1a6db5] px-4 py-3 text-sm font-semibold text-white sm:hidden"
            >
              {LIST_CTA.label}
            </Link>
            <div className="grid gap-2">
              <Link href={EXPLORE.href} onClick={() => setMobileMenuOpen(false)} className={mobilePill(isActive(EXPLORE.href))}>{EXPLORE.label}</Link>
              <p className="mt-1 px-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/50">Who We Serve</p>
              {AUDIENCES.map(({ href, label }) => (
                <Link key={href} href={href} onClick={() => setMobileMenuOpen(false)} className={mobilePill(isActive(href))}>{label}</Link>
              ))}
              <p className="mt-1 px-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/50">More</p>
              {LINKS.map(({ href, label }) => (
                <Link key={href} href={href} onClick={() => setMobileMenuOpen(false)} className={mobilePill(isActive(href))}>{label}</Link>
              ))}
            </div>
            {!isLoggedIn ? (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setAuthOpen(true);
                }}
                className="mt-3 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-[#020a25] transition hover:opacity-95"
              >
                Login
              </button>
            ) : (
              <div className="mt-3 grid gap-2">
                <button
                  type="button"
                  onClick={handleDashboardClick}
                  className="rounded-xl bg-white px-4 py-3 text-left text-sm font-semibold text-[#020a25] transition hover:opacity-95"
                >
                  Dashboard
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-left text-sm font-semibold text-red-700 transition hover:bg-red-100"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      <AuthPopup
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        defaultTab="login"
        onLoginSuccess={() => setIsLoggedIn(true)}
      />
    </>
  );
};

export default Navbar;
