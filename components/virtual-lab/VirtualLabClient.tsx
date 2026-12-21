'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Activity,
  Waves,
  Radio,
  ArrowLeft,
  ArrowDown,
  Info,
  BookOpen,
} from 'lucide-react';
import {
  DEFAULT_GENERATOR_SETTINGS,
  DEFAULT_OSCILLOSCOPE_SETTINGS,
  DEFAULT_SPECTRUM_SETTINGS,
  calculateAutoSet,
  type InstrumentTab,
  type OscilloscopeSettings,
  type SignalGeneratorSettings,
  type SpectrumSettings,
} from '@/lib/virtual-lab/signalEngine';
import { VirtualOscilloscope } from './VirtualOscilloscope';
import { SignalGenerator } from './SignalGenerator';
import { SpectrumAnalyser } from './SpectrumAnalyser';
import { RelatedProducts } from './RelatedProducts';
import { InteractiveLearning } from './InteractiveLearning';
import {
  HeroMotion,
  LUXURY_EASE,
  StaggerGroup,
  StaggerItem,
} from '@/components/motion/MotionPrimitives';

const INSTRUMENT_TABS: {
  id: InstrumentTab;
  label: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'oscilloscope',
    label: 'Virtual Oscilloscope',
    subtitle: 'Time-domain waveforms',
    icon: Activity,
  },
  {
    id: 'generator',
    label: 'Signal Generator',
    subtitle: 'DDS function source',
    icon: Waves,
  },
  {
    id: 'spectrum',
    label: 'Spectrum Analyser',
    subtitle: 'Frequency & harmonics',
    icon: Radio,
  },
];

export function VirtualLabClient() {
  const [activeTab, setActiveTab] = useState<InstrumentTab>('oscilloscope');
  const [scopeSettings, setScopeSettings] = useState<OscilloscopeSettings>(
    DEFAULT_OSCILLOSCOPE_SETTINGS
  );
  const [genSettings, setGenSettings] = useState<SignalGeneratorSettings>(
    DEFAULT_GENERATOR_SETTINGS
  );
  const [spectrumSettings, setSpectrumSettings] = useState<SpectrumSettings>(
    DEFAULT_SPECTRUM_SETTINGS
  );

  const scrollToBench = (tab?: InstrumentTab) => {
    if (tab) setActiveTab(tab);
    const el = document.getElementById('instrument-bench');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSendGenToScope = () => {
    const vp = genSettings.active ? genSettings.amplitudeVpp / 2 : 0;
    const offset = genSettings.active ? genSettings.offsetV : 0;
    const auto = calculateAutoSet(
      genSettings.frequencyHz,
      Math.max(0.5, vp),
      offset
    );
    setScopeSettings({
      waveform: genSettings.waveform,
      frequencyHz: genSettings.frequencyHz,
      amplitudeVp: vp,
      offsetV: offset,
      timePerDivSec: auto.timePerDivSec,
      voltsPerDiv: auto.voltsPerDiv,
      running: true,
    });
    setActiveTab('oscilloscope');
  };

  const handleSendGenToSpectrum = () => {
    setSpectrumSettings((prev) => ({
      ...prev,
      sourceMode: 'synced',
      centerFreqHz: Math.max(
        500,
        Math.min(50000, Math.round(genSettings.frequencyHz * 2.5 / 100) * 100)
      ),
      spanHz:
        genSettings.frequencyHz * 6 <= 10000
          ? 10000
          : genSettings.frequencyHz * 6 <= 20000
          ? 20000
          : 50000,
      running: true,
    }));
    setActiveTab('spectrum');
  };

  return (
    <div className="min-h-screen bg-white text-[#081938]">
      {/* Dark Navy Precision Lab Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#030A18] via-[#081938] to-[#0B224A] pt-24 sm:pt-28 pb-14 sm:pb-16 text-white border-b border-[#1E3A5F]">
        {/* Subtle technical engineering grid */}
        <div
          className="pointer-events-none absolute inset-0 opacity-35"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(74,126,184,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(74,126,184,0.18) 1px, transparent 1px)',
            backgroundSize: '36px 36px',
          }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -top-24 right-0 h-96 w-96 rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(74,126,184,0.28) 0%, transparent 70%)',
          }}
          aria-hidden="true"
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-7">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:border-[#4A7EB8] hover:bg-white/10 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Website</span>
            </Link>

            <span className="inline-flex items-center gap-2 rounded-full border border-[#4A7EB8]/45 bg-[#4A7EB8]/15 px-3.5 py-1 text-[11px] font-mono uppercase tracking-wider text-sky-200">
              <span className="h-1.5 w-1.5 rounded-full bg-[#38BDF8]" />
              Interactive Simulation Environment
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <HeroMotion className="lg:col-span-7 space-y-4">
              <p className="text-xs sm:text-sm font-mono font-semibold uppercase tracking-[0.2em] text-[#60A5FA]">
                Explore. Experiment. Understand.
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-[1.12]">
                SRTRONIX Virtual Lab
              </h1>
              <p className="max-w-2xl text-sm sm:text-base lg:text-lg text-slate-300 leading-relaxed">
                Experience the world of electronic measurement through interactive virtual instruments. Explore waveforms, analyse signals and understand how modern electronic test equipment works.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <motion.button
                  type="button"
                  whileHover={{ y: -1.5 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => scrollToBench()}
                  className="inline-flex items-center gap-2.5 rounded-full bg-[#4A7EB8] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-[#4A7EB8]/25 transition-colors hover:bg-[#38BDF8] hover:text-[#040D1E] cursor-pointer"
                >
                  <span>Enter Virtual Lab</span>
                  <ArrowDown className="h-4 w-4" />
                </motion.button>

                <a
                  href="#learning-hub"
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10 hover:border-[#4A7EB8]"
                >
                  <BookOpen className="h-4 w-4 text-sky-300" />
                  <span>Learning Guide</span>
                </a>
              </div>
            </HeroMotion>

            {/* Quick Instrument Switch Cards */}
            <StaggerGroup
              staggerDelay={0.07}
              className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-3"
            >
              {INSTRUMENT_TABS.map((item) => {
                const Icon = item.icon;
                const isSelected = activeTab === item.id;
                return (
                  <StaggerItem key={item.id}>
                    <button
                      type="button"
                      onClick={() => scrollToBench(item.id)}
                      className={`group flex w-full items-center gap-3.5 rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                        isSelected
                          ? 'border-[#38BDF8]/70 bg-[#0D2144]/90 shadow-lg shadow-sky-900/20'
                          : 'border-white/10 bg-white/5 hover:border-[#4A7EB8]/60 hover:bg-white/10'
                      }`}
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#4A7EB8]/25 border border-[#4A7EB8]/45 text-sky-200 transition-transform group-hover:scale-105">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-white">
                          {item.label}
                        </div>
                        <div className="text-xs text-slate-300">
                          {item.subtitle}
                        </div>
                      </div>
                    </button>
                  </StaggerItem>
                );
              })}
            </StaggerGroup>
          </div>
        </div>
      </section>

      {/* Clean White Laboratory Workspace */}
      <section
        id="instrument-bench"
        className="relative bg-white py-10 sm:py-14 scroll-mt-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Simulation Disclosure */}
          <div className="mb-6 flex items-start gap-2.5 rounded-xl border border-[#4A7EB8]/30 bg-sky-50/70 px-4 py-3 text-xs sm:text-sm text-[#081938]">
            <Info className="h-4 w-4 shrink-0 text-[#4A7EB8] mt-0.5" />
            <p>
              <strong>Simulation Notice:</strong> All waveforms, frequencies, voltages, and spectrum traces in the SRTRONIX Virtual Lab are real-time mathematical simulations for learning and exploration. They are <strong>not calibrated hardware measurements</strong>.
            </p>
          </div>

          {/* Animated Tab Bar */}
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-4">
            <div
              role="tablist"
              aria-label="Virtual laboratory instruments"
              className="flex flex-wrap items-center gap-2"
            >
              {INSTRUMENT_TABS.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    id={`tab-${tab.id}`}
                    aria-selected={isActive}
                    aria-controls={`panel-${tab.id}`}
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                      isActive
                        ? 'text-white'
                        : 'text-[#081938] bg-slate-100 hover:bg-slate-200/80'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="virtual-lab-active-tab"
                        className="absolute inset-0 rounded-full bg-[#081938] shadow-sm z-0"
                        transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                      />
                    )}
                    <Icon
                      className={`relative z-10 h-4 w-4 ${
                        isActive ? 'text-[#38BDF8]' : 'text-[#4A7EB8]'
                      }`}
                    />
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <Link
              href="/products"
              className="text-xs sm:text-sm font-semibold text-[#4A7EB8] hover:text-[#081938] transition-colors"
            >
              Browse Real Lab Equipment →
            </Link>
          </div>

          {/* Active Instrument Panel */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              role="tabpanel"
              id={`panel-${activeTab}`}
              aria-labelledby={`tab-${activeTab}`}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28, ease: LUXURY_EASE }}
            >
              {activeTab === 'oscilloscope' && (
                <VirtualOscilloscope
                  settings={scopeSettings}
                  onChange={setScopeSettings}
                />
              )}
              {activeTab === 'generator' && (
                <SignalGenerator
                  settings={genSettings}
                  onChange={setGenSettings}
                  onSendToOscilloscope={handleSendGenToScope}
                  onSendToSpectrum={handleSendGenToSpectrum}
                />
              )}
              {activeTab === 'spectrum' && (
                <SpectrumAnalyser
                  settings={spectrumSettings}
                  onChange={setSpectrumSettings}
                  sourceWaveform={genSettings.waveform}
                  sourceFrequencyHz={genSettings.frequencyHz}
                  sourceAmplitudeVp={genSettings.active ? genSettings.amplitudeVpp / 2 : 0}
                />
              )}

              {/* Contextual Actual SRTRONIX Hardware */}
              <RelatedProducts instrument={activeTab} />
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* Interactive Educational Section */}
      <InteractiveLearning />
    </div>
  );
}
