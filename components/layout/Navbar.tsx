
'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ChevronDown, ArrowUpRight } from 'lucide-react';

import logo from "../../public/assets/logo.jpeg";
import { WhatsAppIcon } from '@/components/ui/WhatsAppButton';
import { ProductsMegaMenu } from './ProductsMegaMenu';
import { MobileMenu } from './MobileMenu';

type ActiveMenu = 'none' | 'products';

export function Navbar() {
  const pathname = usePathname();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState<ActiveMenu>('none');
  const [prevPathname, setPrevPathname] = useState(pathname);
  const [isScrolled, setIsScrolled] = useState(false);
  const [hoveredNav, setHoveredNav] = useState<string | null>(null);
  const [isNavigating, setIsNavigating] = useState(false);

  // Trigger high-tech oscilloscope laser sweep on route shifting
  useEffect(() => {
    const startTimer = setTimeout(() => setIsNavigating(true), 0);
    const endTimer = setTimeout(() => setIsNavigating(false), 650);
    return () => {
      clearTimeout(startTimer);
      clearTimeout(endTimer);
    };
  }, [pathname]);

  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Close menus when route changes
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setActiveMenu('none');
    setIsMobileMenuOpen(false);
  }

  // Track window scroll to switch navbar from transparent to solid black with white border
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  // Open menu
  const handleMenuEnter = (menu: ActiveMenu) => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }

    setActiveMenu(menu);
  };

  // Close menu after a short delay
  const handleMenuLeave = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
    }

    closeTimerRef.current = setTimeout(() => {
      setActiveMenu('none');
    }, 180);
  };

  // Handle smooth scroll directly to inquiry form when clicking "Inquire Now"
  const handleInquireClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (pathname === '/contact') {
      e.preventDefault();
      const el = document.getElementById('inquire');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        window.history.pushState(null, '', '#inquire');
      }
    }
  };

  // Navigation links
  const navLinks = [
    { name: 'Home', href: '/', menuKey: 'none' as ActiveMenu },
    { name: 'Products', href: '/products', menuKey: 'products' as ActiveMenu },
    { name: 'About', href: '/about', menuKey: 'none' as ActiveMenu },
    { name: 'Contact', href: '/contact', menuKey: 'none' as ActiveMenu },
  ];

  return (
    <>
      {/* BLACK NUVIO HEADER BAR */}
      <header
        className={`fixed inset-x-0 top-0 z-50 w-full transition-all duration-300 ${
          isScrolled || isMobileMenuOpen
            ? 'bg-black/95 backdrop-blur-md border-b border-white/15 shadow-lg shadow-black/60'
            : 'bg-black/85 backdrop-blur-md border-b border-white/10'
        }`}
      >
        {/* Top Accent Sweep on Route Change */}
        <AnimatePresence>
          {isNavigating && (
            <motion.div
              key={pathname}
              initial={{ x: '-100%', opacity: 0 }}
              animate={{ x: '100%', opacity: [0, 1, 1, 0] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none absolute bottom-0 left-0 right-0 h-[2px] w-full bg-gradient-to-r from-transparent via-[#FF6B00] to-transparent z-50"
            />
          )}
        </AnimatePresence>

        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-2 px-3.5 py-2 sm:px-6 sm:py-2.5">

          {/* OFFICIAL SR-TRONIX LOGO */}

          <Link
            href="/"
            className="group flex shrink-0 items-center transition-transform duration-300 hover:scale-[1.03]"
            aria-label="SR-TRONIX Home"
          >
            <Image
              src={logo.src}
              alt="SRTRONIX Instruments - Smart Work Bench Stations & Lab Equipment"
              width={440}
              height={110}
              priority
              quality={100}
              className="h-7 xs:h-8 sm:h-12 md:h-14 w-auto max-w-[115px] xs:max-w-[135px] sm:max-w-[200px] md:max-w-[220px] rounded-md object-contain"
            />
          </Link>

          {/* DESKTOP NAVIGATION WITH ANIMATED SLIDING PILL */}

          <nav
            className="hidden items-center gap-1 md:flex"
            onMouseLeave={() => setHoveredNav(null)}
          >
            {navLinks.map((link) => {
              const isActive =
                pathname === link.href ||
                (link.href !== '/' && pathname.startsWith(link.href));
              const hasSubmenu = link.menuKey !== 'none';
              const isCurrentOpen = activeMenu === link.menuKey;

              // HOME, ABOUT, CONTACT
              if (!hasSubmenu) {
                return (
                  <Link
                    key={link.name}
                    href={link.href}
                    onMouseEnter={() => {
                      handleMenuEnter('none');
                      setHoveredNav(link.name);
                    }}
                    className="relative rounded-full px-4 py-1.5 text-[13px] font-medium transition-colors duration-200"
                  >
                    {/* Active sliding pill (Nuvio Orange) */}
                    {isActive && (
                      <motion.span
                        layoutId="navbar-active-pill"
                        className="absolute inset-0 rounded-full bg-[#FF6B00] shadow-sm shadow-[#FF6B00]/25 z-0"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      />
                    )}

                    {/* Hover preview capsule when not active */}
                    {hoveredNav === link.name && !isActive && (
                      <motion.span
                        layoutId="navbar-hover-capsule"
                        className="absolute inset-0 rounded-full bg-white/10 border border-white/10 z-0"
                        transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                      />
                    )}

                    <span
                      className={`relative z-10 transition-colors duration-200 ${
                        isActive
                          ? 'font-semibold text-white'
                          : 'text-neutral-300 hover:text-white'
                      }`}
                    >
                      {link.name}
                    </span>
                  </Link>
                );
              }

              // PRODUCTS MEGA MENU
              return (
                <div
                  key={link.name}
                  className="relative"
                  onMouseEnter={() => {
                    handleMenuEnter(link.menuKey);
                    setHoveredNav(link.name);
                  }}
                  onMouseLeave={handleMenuLeave}
                >
                  <Link
                    href={link.href}
                    aria-expanded={isCurrentOpen}
                    className="group relative inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[13px] font-medium transition-colors duration-200"
                  >
                    {/* Active sliding pill */}
                    {(isActive || isCurrentOpen) && (
                      <motion.span
                        layoutId="navbar-active-pill"
                        className="absolute inset-0 rounded-full bg-[#FF6B00] shadow-sm shadow-[#FF6B00]/25 z-0"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      />
                    )}

                    {/* Hover preview capsule when not active */}
                    {hoveredNav === link.name && !isActive && !isCurrentOpen && (
                      <motion.span
                        layoutId="navbar-hover-capsule"
                        className="absolute inset-0 rounded-full bg-white/10 border border-white/10 z-0"
                        transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                      />
                    )}

                    <span
                      className={`relative z-10 transition-colors duration-200 ${
                        isActive || isCurrentOpen
                          ? 'font-semibold text-white'
                          : 'text-neutral-300 group-hover:text-white'
                      }`}
                    >
                      {link.name}
                    </span>

                    <ChevronDown
                      className={`relative z-10 h-3.5 w-3.5 transition-transform duration-200 ${
                        isCurrentOpen
                          ? 'rotate-180 text-white'
                          : isActive
                            ? 'text-white'
                            : 'text-neutral-400 group-hover:text-white'
                      }`}
                    />
                  </Link>

                  {/* PRODUCTS MEGA MENU */}
                  {link.menuKey === 'products' && (
                    <ProductsMegaMenu
                      isOpen={activeMenu === 'products'}
                      onClose={() => setActiveMenu('none')}
                    />
                  )}
                </div>
              );
            })}
          </nav>

          {/* ACTION BUTTONS */}

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">

            {/* WHATSAPP */}

            <a
              href="https://wa.me/917022429004?text=Hello%20SRTRONIX,%20I%20would%20like%20to%20inquire%20about%20your%20test%20and%20measurement%20instruments."
              target="_blank"
              rel="noopener noreferrer"
              title="Chat on WhatsApp (+91 70224 29004)"
              className="group inline-flex items-center gap-1.5 sm:gap-2 rounded-full border border-emerald-500/30 bg-emerald-950/40 px-2.5 py-1.5 sm:px-3.5 sm:py-2 text-xs font-semibold text-emerald-300 transition-all duration-200 hover:border-emerald-400 hover:bg-emerald-900/50"
            >
              <WhatsAppIcon className="h-4 w-4 fill-current text-emerald-400 transition-transform duration-200 group-hover:scale-110" />

              <span className="hidden lg:inline">WhatsApp</span>
            </a>

            {/* INQUIRY BUTTON (White Nuvio Pill with Orange Arrow Circle) */}

            <Link
              href="/contact#inquire"
              onClick={handleInquireClick}
              className="group inline-flex items-center gap-2 rounded-full bg-white pl-3.5 pr-1.5 py-1.5 text-[11px] sm:text-xs font-semibold text-black shadow-sm transition-all duration-200 hover:bg-neutral-200 hover:-translate-y-0.5 active:translate-y-0"
            >
              <span className="hidden xs:inline">Inquire Now</span>
              <span className="xs:hidden">Inquire</span>

              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#FF6B00] text-white transition-transform duration-200 group-hover:translate-x-0.5">
                <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            </Link>

            {/* MOBILE MENU BUTTON */}

            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              aria-label={
                isMobileMenuOpen ? 'Close navigation' : 'Open navigation'
              }
              aria-expanded={isMobileMenuOpen}
              className="rounded-full border border-white/15 bg-[#0E0E12] p-2 text-white transition-colors hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/50 md:hidden"
            >
              {isMobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>

          </div>
        </div>
      </header>

      {/* MOBILE NAVIGATION DRAWER */}
      <MobileMenu
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        navLinks={navLinks}
      />
    </>
  );
}

export default Navbar;
