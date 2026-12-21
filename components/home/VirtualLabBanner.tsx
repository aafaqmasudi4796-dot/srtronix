'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Activity, Waves, Radio } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import {
  LUXURY_EASE,
  OscilloscopeWaveform,
  ScrollReveal,
} from '@/components/motion/MotionPrimitives';

export function VirtualLabBanner() {
  return (
    <section
      id="virtual-lab"
      className="bg-black py-12 sm:py-16 md:py-20 border-b border-white/10"
    >
      <Container>
        <ScrollReveal className="relative overflow-hidden rounded-3xl border border-[#244675] bg-gradient-to-br from-[#030A18] via-[#081938] to-[#0B2650] p-6 sm:p-10 lg:p-12 text-white shadow-2xl shadow-black">
          {/* Technical engineering grid overlay */}
          <div
            className="pointer-events-none absolute inset-0 opacity-30"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(74,126,184,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(74,126,184,0.22) 1px, transparent 1px)',
              backgroundSize: '36px 36px',
            }}
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(74,126,184,0.32) 0%, transparent 70%)',
            }}
            aria-hidden="true"
          />

          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Copy Column */}
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#4A7EB8]/45 bg-[#4A7EB8]/15 px-3.5 py-1 text-[11px] font-mono font-semibold uppercase tracking-wider text-sky-200">
                <span className="h-1.5 w-1.5 rounded-full bg-[#38BDF8] animate-pulse" />
                <span>Explore. Experiment. Understand.</span>
              </div>

              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white">
                SRTRONIX Virtual Lab
              </h2>

              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
                Experience the world of electronic measurement through interactive virtual instruments. Explore waveforms, analyse signals and understand how modern electronic test equipment works.
              </p>

              <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-sky-100/90">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1">
                  <Activity className="h-3.5 w-3.5 text-[#38BDF8]" />
                  Oscilloscope
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1">
                  <Waves className="h-3.5 w-3.5 text-emerald-300" />
                  Signal Generator
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1">
                  <Radio className="h-3.5 w-3.5 text-amber-300" />
                  Spectrum Analyser
                </span>
              </div>

              <div className="pt-3 flex flex-wrap items-center gap-4">
                <motion.div
                  whileHover={{ y: -1.5, scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ duration: 0.2, ease: LUXURY_EASE }}
                >
                  <Link
                    href="/virtual-lab"
                    className="group inline-flex items-center gap-3 rounded-full bg-white pl-6 pr-2 py-2 text-xs sm:text-sm font-bold text-[#081938] shadow-lg transition-colors hover:bg-sky-50"
                  >
                    <span>Enter Virtual Lab</span>
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#4A7EB8] text-white transition-transform duration-200 group-hover:translate-x-0.5">
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </Link>
                </motion.div>

                <span className="text-[11px] font-mono text-slate-400">
                  Interactive browser simulation · No login required
                </span>
              </div>
            </div>

            {/* Live Preview Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-[#2A4A72] bg-[#040D1E]/95 p-4 sm:p-5 shadow-2xl space-y-3">
                <div className="flex items-center justify-between text-[10px] font-mono text-slate-300">
                  <span className="text-[#38BDF8] font-semibold">
                    LIVE PREVIEW · SIMULATED BENCH
                  </span>
                  <span className="rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2 py-0.5 text-emerald-300">
                    ONLINE
                  </span>
                </div>

                <OscilloscopeWaveform label="CH1 1.00 kHz · SINE TRACE" />

                <div className="grid grid-cols-3 gap-2 text-center font-mono">
                  <div className="rounded-xl border border-white/10 bg-[#081938]/70 px-2 py-2">
                    <div className="text-[9px] text-slate-400 uppercase">Wave</div>
                    <div className="text-xs font-bold text-white">4 Types</div>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[#081938]/70 px-2 py-2">
                    <div className="text-[9px] text-slate-400 uppercase">Units</div>
                    <div className="text-xs font-bold text-[#38BDF8]">3 Sim</div>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[#081938]/70 px-2 py-2">
                    <div className="text-[9px] text-slate-400 uppercase">Guides</div>
                    <div className="text-xs font-bold text-emerald-300">7 Topics</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </Container>
    </section>
  );
}

export default VirtualLabBanner;
