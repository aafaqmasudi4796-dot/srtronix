'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Activity,
  Waves,
  Radio,
  Gauge,
  Zap,
  ChevronDown,
  ArrowLeft,
  Menu,
  X,
  User,
  LogOut,
} from 'lucide-react';
import {
  LAB_INSTRUMENTS,
  LAB_NAV_LINKS,
  type LabIconKey,
} from '@/lib/virtual-lab/navigation';
import { createSupabaseBrowserClient } from '@/lib/supabase/browser';

const ICON_MAP: Record<LabIconKey, React.ComponentType<{ className?: string }>> = {
  activity: Activity,
  waves: Waves,
  radio: Radio,
  gauge: Gauge,
  zap: Zap,
};

interface SessionUser {
  email?: string;
}

export function VirtualLabNavbar() {
  const pathname = usePathname();
  const router = useRouter();

  const [isInstrumentsOpen, setIsInstrumentsOpen] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isMobileInstrumentsOpen, setIsMobileInstrumentsOpen] = useState(true);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [sessionUser, setSessionUser] = useState<SessionUser | null>(null);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const instrumentsBtnRef = useRef<HTMLButtonElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);
  const hoverCloseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Check if an existing Supabase session is active (non-blocking, fails silently if unconfigured)
  useEffect(() => {
    let active = true;
    try {
      const supabase = createSupabaseBrowserClient();
      supabase.auth
        .getUser()
        .then(({ data }) => {
          if (active && data?.user) {
            setSessionUser({ email: data.user.email });
          }
        })
        .catch(() => {
          // Unauthenticated or env unavailable; keep guest state
        });
    } catch {
      // Safe fallback when Supabase env is unavailable
    }
    return () => {
      active = false;
    };
  }, []);

  // Close menus on Escape key and restore focus to trigger button
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        const shouldReturnFocus =
          isInstrumentsOpen &&
          dropdownRef.current?.contains(document.activeElement);
        setIsInstrumentsOpen(false);
        setIsAccountOpen(false);
        setIsMobileOpen(false);
        if (shouldReturnFocus) {
          instrumentsBtnRef.current?.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isInstrumentsOpen]);

  // Close dropdowns on outside pointer click
  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (dropdownRef.current && !dropdownRef.current.contains(target)) {
        setIsInstrumentsOpen(false);
      }
      if (accountRef.current && !accountRef.current.contains(target)) {
        setIsAccountOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, []);

  // Cleanup hover close timer on unmount
  useEffect(() => {
    return () => {
      if (hoverCloseTimerRef.current) {
        clearTimeout(hoverCloseTimerRef.current);
      }
    };
  }, []);

  // Lock background scroll while mobile drawer is open
  useEffect(() => {
    if (!isMobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isMobileOpen]);

  const openInstrumentsHover = () => {
    if (hoverCloseTimerRef.current) {
      clearTimeout(hoverCloseTimerRef.current);
      hoverCloseTimerRef.current = null;
    }
    setIsInstrumentsOpen(true);
  };

  const closeInstrumentsHover = () => {
    if (hoverCloseTimerRef.current) {
      clearTimeout(hoverCloseTimerRef.current);
    }
    hoverCloseTimerRef.current = setTimeout(() => {
      setIsInstrumentsOpen(false);
    }, 160);
  };

  const isNavActive = (id: string, href: string) => {
    if (id === 'dashboard') return pathname === '/virtual-lab';
    if (id === 'instruments') return false;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      setSessionUser(null);
      setIsAccountOpen(false);
      router.refresh();
    } finally {
      setIsSigningOut(false);
    }
  };

  const activeInstruments = LAB_INSTRUMENTS.filter((i) => i.implemented);
  const plannedInstruments = LAB_INSTRUMENTS.filter((i) => !i.implemented);

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Left: Dedicated SRTRONIX Virtual Lab Branding */}
          <Link
            href="/virtual-lab"
            className="flex shrink-0 items-center gap-2 sm:gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2 rounded-md"
            aria-label="SRTRONIX Virtual Lab Home"
          >
            <Image
              src="/assets/logo.jpeg"
              alt="SRTRONIX"
              width={112}
              height={28}
              priority
              className="h-6 sm:h-7 w-auto rounded-sm object-contain"
            />
            <span className="h-4 sm:h-5 w-px bg-slate-200" aria-hidden="true" />
            <span className="flex flex-col leading-none">
              <span className="text-[11px] font-bold tracking-[0.14em] text-[#081938] uppercase">
                Virtual Lab
              </span>
              <span className="hidden sm:block mt-0.5 text-[9px] font-medium tracking-wider text-slate-500 uppercase">
                Simulation Suite
              </span>
            </span>
          </Link>

          {/* Center: Desktop Navigation */}
          <nav
            aria-label="SRTRONIX Virtual Lab navigation"
            className="hidden lg:flex items-center gap-1"
          >
            {LAB_NAV_LINKS.map((item) => {
              const active = isNavActive(item.id, item.href);

              if (item.hasDropdown) {
                return (
                  <div
                    key={item.id}
                    ref={dropdownRef}
                    className="relative"
                    onMouseEnter={openInstrumentsHover}
                    onMouseLeave={closeInstrumentsHover}
                  >
                    <button
                      ref={instrumentsBtnRef}
                      type="button"
                      onClick={() => setIsInstrumentsOpen((prev) => !prev)}
                      onKeyDown={(e) => {
                        if (e.key === 'ArrowDown') {
                          e.preventDefault();
                          setIsInstrumentsOpen(true);
                          window.setTimeout(() => {
                            const firstItem = dropdownRef.current?.querySelector<HTMLElement>(
                              '[role="menuitem"]'
                            );
                            firstItem?.focus();
                          }, 20);
                        }
                      }}
                      aria-expanded={isInstrumentsOpen}
                      aria-haspopup="menu"
                      className={`inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] ${isInstrumentsOpen
                        ? 'bg-slate-100 text-[#081938]'
                        : 'text-slate-700 hover:bg-slate-100 hover:text-[#081938]'
                        }`}
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        className={`h-3.5 w-3.5 text-slate-400 transition-transform duration-150 ${isInstrumentsOpen ? 'rotate-180 text-[#1D4ED8]' : ''
                          }`}
                      />
                    </button>

                    <AnimatePresence>
                      {isInstrumentsOpen && (
                        <motion.div
                          role="menu"
                          aria-label="Virtual instruments"
                          onKeyDown={(e) => {
                            if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
                            const items = Array.from(
                              dropdownRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []
                            );
                            if (!items.length) return;
                            e.preventDefault();
                            const idx = items.indexOf(document.activeElement as HTMLElement);
                            const nextIdx =
                              e.key === 'ArrowDown'
                                ? (idx + 1) % items.length
                                : (idx - 1 + items.length) % items.length;
                            items[nextIdx]?.focus();
                          }}
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 4 }}
                          transition={{ duration: 0.16, ease: 'easeOut' }}
                          className="absolute left-0 top-full mt-2 w-[360px] rounded-lg border border-slate-200 bg-white p-2 shadow-lg shadow-slate-900/8"
                        >
                          <div className="px-2.5 pt-1.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                            Available Instruments
                          </div>

                          <div className="space-y-0.5">
                            {activeInstruments.map((inst) => {
                              const Icon = ICON_MAP[inst.icon];
                              return (
                                <Link
                                  key={inst.id}
                                  href={inst.href || '/virtual-lab'}
                                  role="menuitem"
                                  onClick={() => setIsInstrumentsOpen(false)}
                                  className="flex items-start gap-3 rounded-md px-2.5 py-2.5 transition-colors hover:bg-slate-50 focus-visible:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1D4ED8]"
                                >
                                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-[#1D4ED8]">
                                    <Icon className="h-4 w-4" />
                                  </span>
                                  <span className="min-w-0 flex-1">
                                    <span className="flex items-center justify-between gap-2">
                                      <span className="text-[13px] font-semibold text-[#081938]">
                                        {inst.name}
                                      </span>
                                      <span className="font-mono text-[10px] text-slate-400">
                                        {inst.code}
                                      </span>
                                    </span>
                                    <span className="mt-0.5 block text-[11.5px] leading-snug text-slate-500">
                                      {inst.description}
                                    </span>
                                  </span>
                                </Link>
                              );
                            })}
                          </div>

                          <div className="my-2 border-t border-slate-100" />

                          <div className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                            Planned (Not Yet Available)
                          </div>
                          <div className="space-y-0.5 pb-1">
                            {plannedInstruments.map((inst) => {
                              const Icon = ICON_MAP[inst.icon];
                              return (
                                <div
                                  key={inst.id}
                                  aria-disabled="true"
                                  className="flex items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-slate-400"
                                >
                                  <span className="flex items-center gap-2.5 text-[12px]">
                                    <Icon className="h-3.5 w-3.5" />
                                    <span>{inst.name}</span>
                                  </span>
                                  <span className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[9.5px] font-medium uppercase tracking-wide text-slate-500">
                                    Planned
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              }

              return (
                <Link
                  key={item.id}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={`relative rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] ${active
                    ? 'text-[#1D4ED8] bg-blue-50/70 font-semibold'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-[#081938]'
                    }`}
                >
                  {item.label}
                  {active && (
                    <motion.span
                      layoutId="virtual-lab-nav-indicator"
                      className="absolute inset-x-2 -bottom-[12px] h-[2px] bg-[#1D4ED8]"
                      transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right: Back to Corporate Website + Optional Signed-In Account */}
          <div className="hidden lg:flex items-center gap-2 shrink-0">
            {sessionUser && (
              <div ref={accountRef} className="relative">
                <button
                  type="button"
                  onClick={() => setIsAccountOpen((prev) => !prev)}
                  aria-expanded={isAccountOpen}
                  aria-label="Account menu"
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-[#081938] hover:bg-slate-100 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
                >
                  <User className="h-3.5 w-3.5 text-[#1D4ED8]" />
                  <span className="max-w-[130px] truncate">
                    {sessionUser.email || 'Account'}
                  </span>
                  <ChevronDown className="h-3 w-3 text-slate-400" />
                </button>
                <AnimatePresence>
                  {isAccountOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 4 }}
                      transition={{ duration: 0.14 }}
                      className="absolute right-0 top-full mt-2 w-56 rounded-lg border border-slate-200 bg-white p-1.5 shadow-lg shadow-slate-900/8"
                    >
                      <div className="px-2.5 py-2 border-b border-slate-100">
                        <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                          Signed In
                        </div>
                        <div className="mt-0.5 truncate text-xs font-medium text-[#081938]">
                          {sessionUser.email}
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={isSigningOut}
                        onClick={handleSignOut}
                        className="mt-1 flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-50 cursor-pointer"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        <span>{isSigningOut ? 'Signing out…' : 'Sign Out'}</span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#081938] transition-colors hover:border-[#1D4ED8] hover:text-[#1D4ED8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>SRTRONIX Website</span>
            </Link>
          </div>

          {/* Mobile Quick Back + Hamburger Trigger */}
          <div className="flex items-center gap-2 lg:hidden">
            <Link
              href="/"
              aria-label="Back to SRTRONIX Website"
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-2 text-[11px] font-semibold text-[#081938] hover:border-[#1D4ED8] hover:text-[#1D4ED8] transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden sm:inline">SRTRONIX Website</span>
              <span className="sm:hidden">Website</span>
            </Link>

            <button
              type="button"
              onClick={() => setIsMobileOpen((prev) => !prev)}
              aria-label={isMobileOpen ? 'Close Virtual Lab menu' : 'Open Virtual Lab menu'}
              aria-expanded={isMobileOpen}
              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-slate-200 text-[#081938] hover:bg-slate-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
            >
              {isMobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Out Navigation Drawer */}
      <AnimatePresence>
        {isMobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setIsMobileOpen(false)}
              className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px] lg:hidden"
              aria-hidden="true"
            />
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="SRTRONIX Virtual Lab navigation menu"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="fixed inset-y-0 right-0 z-50 flex w-[min(320px,88vw)] flex-col border-l border-slate-200 bg-white shadow-xl lg:hidden"
            >
              <div className="flex h-14 items-center justify-between border-b border-slate-200 px-4">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-[0.12em] text-[#081938]">
                    SRTRONIX Virtual Lab
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsMobileOpen(false)}
                  aria-label="Close navigation drawer"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-md text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
                {LAB_NAV_LINKS.map((item) => {
                  const active = isNavActive(item.id, item.href);

                  if (item.hasDropdown) {
                    return (
                      <div key={item.id} className="space-y-1">
                        <button
                          type="button"
                          onClick={() => setIsMobileInstrumentsOpen((prev) => !prev)}
                          aria-expanded={isMobileInstrumentsOpen}
                          className="flex min-h-[44px] w-full items-center justify-between rounded-md px-3 py-2 text-sm font-semibold text-[#081938] hover:bg-slate-100 cursor-pointer"
                        >
                          <span>{item.label}</span>
                          <ChevronDown
                            className={`h-4 w-4 text-slate-400 transition-transform ${isMobileInstrumentsOpen ? 'rotate-180 text-[#1D4ED8]' : ''
                              }`}
                          />
                        </button>
                        <AnimatePresence initial={false}>
                          {isMobileInstrumentsOpen && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.18 }}
                              className="overflow-hidden border-l border-slate-200 ml-3 pl-3 space-y-1"
                            >
                              {activeInstruments.map((inst) => {
                                const Icon = ICON_MAP[inst.icon];
                                return (
                                  <Link
                                    key={inst.id}
                                    href={inst.href || '/virtual-lab'}
                                    onClick={() => setIsMobileOpen(false)}
                                    className="flex min-h-[44px] items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-[#1D4ED8]"
                                  >
                                    <Icon className="h-4 w-4 shrink-0 text-[#1D4ED8]" />
                                    <span className="font-medium">{inst.name}</span>
                                  </Link>
                                );
                              })}
                              {plannedInstruments.map((inst) => {
                                const Icon = ICON_MAP[inst.icon];
                                return (
                                  <div
                                    key={inst.id}
                                    className="flex min-h-[40px] items-center justify-between gap-2 px-2.5 py-1.5 text-xs text-slate-400"
                                  >
                                    <span className="flex items-center gap-2">
                                      <Icon className="h-3.5 w-3.5 shrink-0" />
                                      <span>{inst.name}</span>
                                    </span>
                                    <span className="text-[10px] uppercase tracking-wide">
                                      Planned
                                    </span>
                                  </div>
                                );
                              })}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  }

                  return (
                    <Link
                      key={item.id}
                      href={item.href}
                      onClick={() => setIsMobileOpen(false)}
                      aria-current={active ? 'page' : undefined}
                      className={`flex min-h-[44px] items-center rounded-md px-3 py-2 text-sm transition-colors ${active
                        ? 'bg-blue-50 font-semibold text-[#1D4ED8]'
                        : 'font-medium text-slate-700 hover:bg-slate-100 hover:text-[#081938]'
                        }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </div>

              <div className="border-t border-slate-200 p-4 space-y-2.5 bg-slate-50">
                {sessionUser && (
                  <div className="flex items-center justify-between gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-xs">
                    <span className="truncate font-medium text-[#081938]">
                      {sessionUser.email}
                    </span>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      disabled={isSigningOut}
                      className="shrink-0 font-semibold text-red-600 cursor-pointer"
                    >
                      Sign Out
                    </button>
                  </div>
                )}
                <Link
                  href="/"
                  onClick={() => setIsMobileOpen(false)}
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-[#081938] hover:border-[#1D4ED8] hover:text-[#1D4ED8]"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>SRTRONIX Website</span>
                </Link>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
