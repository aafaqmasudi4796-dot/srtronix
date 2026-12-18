'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ShieldCheck, Cog, Factory } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import {
  ScrollReveal,
  StaggerGroup,
  StaggerItem,
  MotionSurface,
  CountUpMetric,
  OscilloscopeWaveform,
} from '@/components/motion/MotionPrimitives';

const SPOTLIGHT_SPECS = [
  { value: '0.05%', label: 'Tolerance' },
  { value: '100%', label: 'India Built' },
  { value: 'M.S.', label: 'Steel Body' },
  { value: 'SCPI', label: 'Automation' },
];

export function EngineeredIndiaSection() {
  return (
    <section className="py-12 sm:py-16 md:py-20 bg-black border-b border-white/10 overflow-hidden">
      <Container>
        {/* NUVIO DARK SPOTLIGHT COLLECTION BANNER */}
        <ScrollReveal className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#060B24] via-[#0B1638] to-[#081029] border border-white/10 text-white p-6 sm:p-10 lg:p-12 shadow-2xl shadow-black">
          {/* Ambient Glows */}
          <div
            className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full"
            style={{
              background: 'radial-gradient(circle, rgba(255, 107, 0, 0.2) 0%, transparent 70%)',
            }}
          />
          <div
            className="pointer-events-none absolute -bottom-24 left-1/4 w-96 h-96 rounded-full"
            style={{
              background: 'radial-gradient(circle, rgba(37, 99, 235, 0.24) 0%, transparent 70%)',
            }}
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Editorial Content Left */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 text-amber-200 text-xs font-semibold tracking-wider uppercase border border-white/15">
                <Factory className="w-3.5 h-3.5 text-[#FF8A33]" />
                <span>National Engineering Pride</span>
              </div>

              <h2 className="text-2xl xs:text-3xl sm:text-4xl lg:text-[44px] font-extrabold tracking-tight text-white leading-[1.15]">
                Proudly{' '}
                <span className="inline-block -rotate-2 rounded-xl bg-[#FF6B00] px-3 py-0.5 text-white shadow-md">
                  Engineered
                </span>{' '}
                &amp; Assembled in India
              </h2>

              <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-normal">
                Every SRTRONIX instrument is designed, engineered, and assembled in India with meticulous attention to detail, using high-quality components and modern craftsmanship for absolute laboratory accuracy.
              </p>

              {/* Signature Nuvio White Pill CTA */}
              <div className="pt-1">
                <Link
                  href="/about"
                  className="group inline-flex items-center gap-3 rounded-full bg-white pl-5 pr-1.5 py-1.5 text-xs sm:text-sm font-bold text-[#111827] shadow-lg transition-all hover:bg-[#FAF8F5] hover:-translate-y-0.5"
                >
                  <span>DISCOVER MORE</span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FF6B00] text-white transition-transform group-hover:translate-x-0.5">
                    <ArrowRight className="w-4 h-4" />
                  </span>
                </Link>
              </div>

              {/* 4 Nuvio Translucent Metric Boxes + Subtle Oscilloscope Signal Trace */}
              <div className="rounded-2xl border border-white/15 bg-white/5 p-4 backdrop-blur-md space-y-3">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                  Bengaluru Manufacturing Benchmarks
                </div>
                <div className="grid grid-cols-4 gap-2 sm:gap-3 text-center">
                  {SPOTLIGHT_SPECS.map((item) => (
                    <div
                      key={item.label}
                      className="rounded-xl border border-white/10 bg-black/25 px-2 py-2.5"
                    >
                      <div className="text-sm sm:text-lg font-extrabold text-white">
                        {item.value === '0.05%' ? (
                          <CountUpMetric value={0.05} decimals={2} suffix="%" />
                        ) : item.value === '100%' ? (
                          <CountUpMetric value={100} suffix="%" />
                        ) : (
                          item.value
                        )}
                      </div>
                      <div className="text-[10px] sm:text-xs text-slate-400 mt-0.5">
                        {item.label}
                      </div>
                    </div>
                  ))}
                </div>
                <OscilloscopeWaveform label="CH1 CAL 1.00 kHz · PRECISION TEST SIGNAL" />
              </div>
            </div>

            {/* Visual Showcase Right */}
            <div className="lg:col-span-6">
              <div className="relative rounded-2xl overflow-hidden bg-slate-950/60 border border-white/15 p-3 sm:p-4 shadow-2xl">
                <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-slate-950">
                  <Image
                    src="/assets/digital_oscilloscope_in_use.jpg"
                    alt="SRTRONIX Engineered and Assembled in India - Laboratory Instrumentation"
                    fill
                    quality={100}
                    unoptimized={true}
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover object-center"
                  />
                </div>
                <div className="mt-3 pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300 px-1">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    <span className="font-semibold text-white">Direct From Indian Assembly</span>
                  </div>
                  <span className="font-mono text-amber-200 bg-white/10 px-2.5 py-0.5 rounded-full border border-white/15 text-[11px]">
                    Factory Calibrated &amp; Tested
                  </span>
                </div>
              </div>
            </div>
          </div>
        </ScrollReveal>

        {/* BOTTOM DARK CAPABILITY STRIP */}
        <StaggerGroup className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-6">
          <StaggerItem>
            <MotionSurface className="h-full p-5 sm:p-6 rounded-2xl bg-[#0E0E12] border border-white/10 hover:border-[#FF6B00]/50 transition-colors">
              <div className="flex items-center gap-2.5 text-white font-bold text-sm sm:text-base mb-1.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FF6B00]/15 text-[#FF8A33]">
                  <Cog className="w-4 h-4" />
                </span>
                <span>Robust Mechanical Fabrication</span>
              </div>
              <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">
                Heavy-duty mild steel enclosures treated with electrostatic powder coating for lifetime laboratory resilience.
              </p>
            </MotionSurface>
          </StaggerItem>

          <StaggerItem>
            <MotionSurface className="h-full p-5 sm:p-6 rounded-2xl bg-[#0E0E12] border border-white/10 hover:border-[#FF6B00]/50 transition-colors">
              <div className="flex items-center gap-2.5 text-white font-bold text-sm sm:text-base mb-1.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FF6B00]/15 text-[#FF8A33]">
                  <ShieldCheck className="w-4 h-4" />
                </span>
                <span>Direct Technical Backing</span>
              </div>
              <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">
                Local engineering support, domestic spare parts availability, and institutional calibration warranty.
              </p>
            </MotionSurface>
          </StaggerItem>
        </StaggerGroup>
      </Container>
    </section>
  );
}

export default EngineeredIndiaSection;
