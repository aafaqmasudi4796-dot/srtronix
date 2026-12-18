'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Phone, Mail, MapPin, ChevronDown } from 'lucide-react';
import { companyDetails, products } from '@/data/products';

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  navLinks: { name: string; href: string; menuKey?: string }[];
}

export function MobileMenu({ isOpen, onClose, navLinks }: MobileMenuProps) {
  const pathname = usePathname();
  const [expandedMenu, setExpandedMenu] = useState<string | null>(null);

  const toggleExpand = (key: string) => {
    setExpandedMenu(expandedMenu === key ? null : key);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/75 backdrop-blur-xs md:hidden"
          />

          {/* Slide-down panel */}
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="fixed inset-x-0 top-[53px] sm:top-[61px] z-50 bg-black border-b border-white/15 shadow-2xl md:hidden text-white"
          >
            <div className="px-4 py-5 sm:px-6 sm:py-6 space-y-4 max-h-[calc(100dvh-4.5rem)] overflow-y-auto">
              <nav className="flex flex-col space-y-1">
                {navLinks.map((link) => {
                  const isActive =
                    pathname === link.href ||
                    (link.href !== '/' && pathname.startsWith(link.href));
                  const menuKey = link.menuKey || link.name.toLowerCase();
                  const isExpanded = expandedMenu === menuKey;

                  if (menuKey === 'products') {
                    return (
                      <div key={link.name} className="flex flex-col">
                        <div
                          className={`relative flex items-center justify-between px-4 py-3 rounded-2xl text-base font-medium transition-all duration-300 ${
                            isActive
                              ? 'bg-[#FF6B00] text-white font-semibold shadow-sm'
                              : 'text-neutral-300 hover:bg-[#141418] hover:text-white'
                          }`}
                        >
                          <Link href={link.href} onClick={onClose} className="flex-1 flex items-center gap-2">
                            <span>{link.name}</span>
                          </Link>
                          <button
                            type="button"
                            onClick={() => toggleExpand('products')}
                            className={`p-1 rounded ${isActive ? 'text-white' : 'text-neutral-400 hover:text-white'}`}
                            aria-label="Toggle products"
                          >
                            <ChevronDown
                              className={`w-4 h-4 transition-transform duration-200 ${
                                isExpanded ? 'rotate-180' : ''
                              }`}
                            />
                          </button>
                        </div>

                        <AnimatePresence initial={false}>
                          {isExpanded && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                              className="overflow-hidden pl-4 pr-1 py-2 space-y-1.5 my-1 border-l-2 border-[#FF6B00]/50 ml-3"
                            >
                              <Link
                                href="/products"
                                onClick={onClose}
                                className="block py-1 text-xs font-bold text-[#FF8A33] uppercase tracking-wider"
                              >
                                Explore All Products →
                              </Link>
                              {products.map((p) => (
                                <Link
                                  key={p.id}
                                  href={`/products/${p.slug}`}
                                  onClick={onClose}
                                  className="flex items-center gap-2 py-1.5 text-xs text-neutral-300 hover:text-[#FF8A33]"
                                >
                                  <div className="relative w-5 h-5 rounded bg-[#141418] border border-white/10 shrink-0">
                                    <Image
                                      src={p.image}
                                      alt={p.name}
                                      fill
                                      sizes="20px"
                                      className="object-contain"
                                    />
                                  </div>
                                  <span className="truncate">{p.name}</span>
                                </Link>
                              ))}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  }

                  return (
                    <Link
                      key={link.name}
                      href={link.href}
                      onClick={onClose}
                      className={`relative flex items-center justify-between px-4 py-3 rounded-2xl text-base font-medium transition-all duration-300 ${
                        isActive
                          ? 'bg-[#FF6B00] text-white font-semibold shadow-sm'
                          : 'text-neutral-300 hover:bg-[#141418] hover:text-white'
                      }`}
                    >
                      <span>{link.name}</span>
                      {isActive && (
                        <span className="w-2 h-2 rounded-full bg-white" />
                      )}
                    </Link>
                  );
                })}
              </nav>

              <div className="pt-2 space-y-2">
                <a
                  href="https://wa.me/917022429004?text=Hello%20SRTRONIX,%20I%20would%20like%20to%20inquire%20about%20your%20test%20and%20measurement%20instruments."
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={onClose}
                  className="flex items-center justify-center gap-2 w-full px-5 py-3 rounded-full bg-emerald-600 text-white font-medium hover:bg-emerald-500 transition-colors shadow-sm"
                >
                  <span className="font-semibold">Chat on WhatsApp (+91 70224 29004)</span>
                </a>

                <Link
                  href="/contact#inquire"
                  onClick={(e) => {
                    onClose();
                    if (pathname === '/contact') {
                      e.preventDefault();
                      setTimeout(() => {
                        document.getElementById('inquire')?.scrollIntoView({ behavior: 'smooth' });
                        window.history.pushState(null, '', '#inquire');
                      }, 100);
                    }
                  }}
                  className="flex items-center justify-center gap-2 w-full px-5 py-3 rounded-full bg-white text-black font-bold hover:bg-neutral-200 transition-all shadow-sm"
                >
                  <span>Inquire / Contact Us</span>
                  <ArrowRight className="w-4 h-4 text-[#FF6B00]" />
                </Link>
              </div>

              <div className="pt-4 border-t border-white/10 space-y-2 text-xs text-neutral-400">
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-[#FF8A33] shrink-0" />
                  <a href={`tel:${companyDetails.phone}`} className="hover:text-[#FF8A33]">
                    {companyDetails.phone}
                  </a>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-[#FF8A33] shrink-0" />
                  <a href={`mailto:${companyDetails.email}`} className="hover:text-[#FF8A33]">
                    {companyDetails.email}
                  </a>
                </div>
                <div className="flex items-start gap-2">
                  <MapPin className="w-3.5 h-3.5 text-[#FF8A33] shrink-0 mt-0.5" />
                  <span>{companyDetails.address}</span>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
