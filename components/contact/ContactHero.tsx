'use client';

import React from 'react';
import Image from 'next/image';
import { ArrowDown, Phone, Sparkles } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { WhatsAppIcon } from '@/components/ui/WhatsAppButton';
import { companyDetails } from '@/data/products';
import { HeroMotion } from '@/components/motion/MotionPrimitives';

export function ContactHero() {
  const scrollToInquire = () => {
    const el = document.getElementById('inquire');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.history.replaceState(null, '', '#inquire');
      window.setTimeout(() => {
        const firstInput = el.querySelector<HTMLInputElement>('input[name="fullName"]');
        firstInput?.focus({ preventScroll: true });
      }, 450);
    }
  };

  return (
    <section
      aria-label="Contact SRTRONIX Instruments"
      className="relative mt-[55px] sm:mt-[64px] md:mt-[73px] min-h-[480px] sm:min-h-[540px] lg:min-h-[calc(100svh-73px)] lg:max-h-[760px] flex items-center py-12 sm:py-16 border-b border-white/10 overflow-hidden bg-black"
    >
      {/* Background Photography with Responsive Left Contrast Scrim */}
      <div
        className="absolute inset-0 z-0 overflow-hidden select-none pointer-events-none"
        aria-hidden="true"
      >
        <Image
          src="/assets/contact_owon_spectrum_oscilloscope_uhd.jpg"
          alt="SRTRONIX OWON XDS3000 Oscilloscope & XSA1000 Spectrum Analyzer Testing Laboratory"
          fill
          priority
          quality={100}
          unoptimized={true}
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/92 via-black/65 to-black/25 sm:via-black/50 sm:to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black via-black/40 to-transparent" />
      </div>

      <Container className="relative z-10">
        <HeroMotion className="max-w-2xl sm:max-w-3xl text-left space-y-5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/65 border border-[#4A7EB8]/45 text-[#7FB0E3] text-xs font-semibold uppercase tracking-wider shadow-lg backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5 text-[#4A7EB8]" />
            <span>DIRECT INSTRUMENTATION DESK</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-extrabold text-white tracking-tight leading-[1.12] drop-shadow-[0_2px_16px_rgba(0,0,0,0.9)]">
            Let&apos;s Talk About <br />
            <span className="text-[#4A7EB8] drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]">
              Your Requirements.
            </span>
          </h1>

          <p className="text-sm sm:text-base lg:text-lg text-slate-200 leading-relaxed max-w-2xl drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
            Looking for precision test and measurement instruments or customized Smart Work Bench solutions? Our engineering team is ready to help you find the right solution.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={scrollToInquire}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#4A7EB8] hover:bg-[#3A6CA5] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-[#4A7EB8]/25 transition-colors cursor-pointer"
            >
              <span>Request a Quote</span>
              <ArrowDown className="w-4 h-4" />
            </button>

            <a
              href="https://wa.me/917022429004?text=Hello%20SRTRONIX,%20I%20would%20like%20to%20request%20a%20quotation%20or%20technical%20assistance."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-600 hover:bg-emerald-500 px-6 py-3 text-sm font-bold text-white shadow-lg transition-colors"
            >
              <WhatsAppIcon className="w-4 h-4 fill-current" />
              <span>WhatsApp Desk</span>
            </a>

            <a
              href={`tel:${companyDetails.phone}`}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-black/65 hover:bg-black/85 border border-white/25 hover:border-[#4A7EB8] px-5 py-3 text-sm font-semibold text-white transition-colors backdrop-blur-md"
            >
              <Phone className="w-4 h-4 text-[#4A7EB8]" />
              <span>Call Now</span>
            </a>
          </div>
        </HeroMotion>
      </Container>
    </section>
  );
}
