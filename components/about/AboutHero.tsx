'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { HeroMotion } from '@/components/motion/MotionPrimitives';

export function AboutHero() {
  const scrollToStory = () => {
    const el = document.getElementById('who-we-are');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.history.replaceState(null, '', '#who-we-are');
    }
  };

  return (
    <section
      aria-label="About SRTRONIX Instruments"
      className="relative mt-[55px] sm:mt-[64px] md:mt-[73px] min-h-[480px] sm:min-h-[540px] lg:min-h-[calc(100svh-73px)] lg:max-h-[760px] flex items-center py-12 sm:py-16 border-b border-white/10 overflow-hidden bg-black"
    >
      {/* Background Photography with Responsive Contrast Scrim */}
      <div
        className="absolute inset-0 z-0 overflow-hidden select-none pointer-events-none"
        aria-hidden="true"
      >
        <Image
          src="/assets/about_lab_workbench_hero_4k.jpg"
          alt="SRTRONIX Precision Electronics Testing Workbench with Digital Storage Oscilloscope, DC Power Supply, and Signal Generator"
          fill
          priority
          quality={100}
          unoptimized={true}
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/62 to-black/25 sm:via-black/48 sm:to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black via-black/40 to-transparent" />
      </div>

      <Container className="relative z-10">
        <HeroMotion className="max-w-2xl sm:max-w-3xl text-left space-y-5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/65 text-[#7FB0E3] text-xs font-semibold tracking-wider uppercase border border-[#4A7EB8]/45 shadow-lg backdrop-blur-md">
            <span className="w-1.5 h-1.5 rounded-full bg-[#4A7EB8] animate-pulse" />
            <span>ABOUT SRTRONIX</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-extrabold text-white tracking-tight leading-[1.12] drop-shadow-[0_2px_16px_rgba(0,0,0,0.9)]">
            Engineering Precision. <br />
            <span className="text-[#4A7EB8] drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]">
              Empowering Innovation.
            </span>
          </h1>

          <p className="text-sm sm:text-base lg:text-lg text-slate-200 leading-relaxed max-w-2xl drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
            SRTRONIX is a manufacturer of professional electronic test and measurement instruments, specializing in integrated Smart Work Bench Stations and benchtop scientific equipment.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={scrollToStory}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#4A7EB8] hover:bg-[#3A6CA5] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-[#4A7EB8]/25 transition-colors cursor-pointer"
            >
              <span>Explore Our Story</span>
              <ArrowDown className="w-4 h-4" />
            </button>

            <Link
              href="/products"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-white hover:bg-neutral-200 px-6 py-3 text-sm font-bold text-black transition-colors"
            >
              <span>Explore Products</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              href="/contact#inquire"
              className="inline-flex items-center justify-center rounded-full bg-black/65 hover:bg-black/85 border border-white/25 hover:border-[#4A7EB8] px-5 py-3 text-sm font-semibold text-white transition-colors backdrop-blur-md"
            >
              Request a Quote
            </Link>
          </div>
        </HeroMotion>
      </Container>
    </section>
  );
}
