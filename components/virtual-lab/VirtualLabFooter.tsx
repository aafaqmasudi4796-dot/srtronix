import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { LAB_NAV_LINKS } from '@/lib/virtual-lab/navigation';

export function VirtualLabFooter() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50 text-slate-600">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8 pb-20 lg:pb-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1.5 max-w-md">
            <div className="text-xs font-bold uppercase tracking-[0.14em] text-[#081938]">
              SRTRONIX Virtual Lab
            </div>
            <p className="text-xs leading-relaxed text-slate-500">
              Interactive browser-based simulation suite for learning electronic measurement. All waveforms, voltages, and spectrum traces are simulated and not calibrated hardware readings.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium">
            {LAB_NAV_LINKS.filter((l) => !l.hasDropdown).map((item) => (
              <Link
                key={item.id}
                href={item.href}
                className="text-slate-600 hover:text-[#1D4ED8] transition-colors"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/products"
              className="text-slate-600 hover:text-[#1D4ED8] transition-colors"
            >
              Hardware Catalogue
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1 font-semibold text-[#081938] hover:text-[#1D4ED8] transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>SRTRONIX Website</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
