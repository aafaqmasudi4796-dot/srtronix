'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Activity,
  Waves,
  Radio,
  Gauge,
  Zap,
  ArrowLeft,
  ArrowDown,
  Info,
  BookOpen,
  Bookmark,
  Check,
} from 'lucide-react';
import {
  DEFAULT_GENERATOR_SETTINGS,
  DEFAULT_OSCILLOSCOPE_SETTINGS,
  DEFAULT_SPECTRUM_SETTINGS,
  calculateAcRms,
  calculateAutoSet,
  clamp,
  formatFrequency,
  type GeneratorWaveformType,
  type InstrumentTab,
  type OscilloscopeSettings,
  type SignalGeneratorSettings,
  type SpectrumSettings,
  type WaveformType,
} from '@/lib/virtual-lab/signalEngine';
import {
  DEFAULT_PSU_SETTINGS,
  calculatePowerSupplyOutput,
  type PowerSupplySettings,
} from '@/lib/virtual-lab/powerSupplyEngine';
import { saveLabSnapshot } from '@/lib/virtual-lab/workspaceStorage';
import { VirtualOscilloscope } from './VirtualOscilloscope';
import { SignalGenerator } from './SignalGenerator';
import { SpectrumAnalyser } from './SpectrumAnalyser';
import { DigitalMultimeter } from './instruments/multimeter/DigitalMultimeter';
import { DcPowerSupply } from './instruments/power-supply/DcPowerSupply';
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
    label: 'Oscilloscope',
    subtitle: 'Dual-CH waveforms & cursors',
    icon: Activity,
  },
  {
    id: 'generator',
    label: 'Signal Generator',
    subtitle: 'DDS wave & phase source',
    icon: Waves,
  },
  {
    id: 'spectrum',
    label: 'Spectrum Analyser',
    subtitle: 'Radix-2 FFT & harmonics',
    icon: Radio,
  },
  {
    id: 'multimeter',
    label: 'Multimeter',
    subtitle: 'True-RMS V, A, Ω & diode',
    icon: Gauge,
  },
  {
    id: 'power-supply',
    label: 'DC Power Supply',
    subtitle: '0–30 V CV/CC bench output',
    icon: Zap,
  },
];

const VALID_WAVEFORMS: readonly WaveformType[] = ['sine', 'square', 'triangle', 'sawtooth'];

function parseLaunchQuery(searchParams: ReturnType<typeof useSearchParams>) {
  const instParam = searchParams.get('instrument');
  const waveParam = searchParams.get('wave') as WaveformType | null;
  const freqParam = searchParams.get('freq');
  const ampParam = searchParams.get('amp');
  const offsetParam = searchParams.get('offset');

  const validTab: InstrumentTab =
    instParam === 'generator' ||
    instParam === 'spectrum' ||
    instParam === 'multimeter' ||
    instParam === 'power-supply'
      ? instParam
      : 'oscilloscope';
  const validWave: WaveformType | undefined =
    waveParam && VALID_WAVEFORMS.includes(waveParam) ? waveParam : undefined;
  const freq = freqParam ? clamp(Number(freqParam) || 1000, 50, 25000) : undefined;
  const amp = ampParam !== null ? clamp(Number(ampParam) || 2.5, 0.2, 20) : undefined;
  const offset = offsetParam !== null ? clamp(Number(offsetParam) || 0, -5, 5) : undefined;

  let scope: OscilloscopeSettings = { ...DEFAULT_OSCILLOSCOPE_SETTINGS };
  let gen: SignalGeneratorSettings = { ...DEFAULT_GENERATOR_SETTINGS };
  let spectrum: SpectrumSettings = { ...DEFAULT_SPECTRUM_SETTINGS };

  if (instParam === 'oscilloscope' && (validWave || freq || amp !== undefined || offset !== undefined)) {
    const nextWave = validWave ?? DEFAULT_OSCILLOSCOPE_SETTINGS.waveform;
    const nextFreq = freq ?? DEFAULT_OSCILLOSCOPE_SETTINGS.frequencyHz;
    const nextAmp = amp !== undefined ? clamp(amp, 0.2, 10) : DEFAULT_OSCILLOSCOPE_SETTINGS.amplitudeVp;
    const nextOffset = offset ?? 0;
    scope = {
      ...DEFAULT_OSCILLOSCOPE_SETTINGS,
      waveform: nextWave,
      frequencyHz: nextFreq,
      amplitudeVp: nextAmp,
      offsetV: nextOffset,
      triggerLevelV: Number(nextOffset.toFixed(1)),
      ...calculateAutoSet(nextFreq, nextAmp, nextOffset),
      running: true,
    };
  } else if (instParam === 'generator' && (validWave || freq || amp !== undefined || offset !== undefined)) {
    const nextGenWave: GeneratorWaveformType = validWave ?? 'sine';
    gen = {
      ...DEFAULT_GENERATOR_SETTINGS,
      waveform: nextGenWave,
      frequencyHz: freq ?? DEFAULT_GENERATOR_SETTINGS.frequencyHz,
      amplitudeVpp: amp !== undefined ? clamp(amp, 0.4, 20) : DEFAULT_GENERATOR_SETTINGS.amplitudeVpp,
      offsetV: offset ?? 0,
      active: true,
    };
  } else if (instParam === 'spectrum' && (validWave || freq || amp !== undefined)) {
    const nextGenWave: GeneratorWaveformType = validWave ?? 'sine';
    const nextFreq = freq ?? DEFAULT_GENERATOR_SETTINGS.frequencyHz;
    gen = {
      ...gen,
      waveform: nextGenWave,
      frequencyHz: nextFreq,
      amplitudeVpp: amp !== undefined ? clamp(amp, 0.4, 20) : gen.amplitudeVpp,
      active: true,
    };
    spectrum = {
      ...spectrum,
      sourceMode: 'synced',
      centerFreqHz: clamp(Math.round((nextFreq * 4) / 100) * 100, 500, 50000),
      spanHz: nextFreq * 8 <= 10000 ? 10000 : 20000,
      running: true,
    };
  }

  return { validTab, scope, gen, spectrum };
}

export function VirtualLabClient() {
  const searchParams = useSearchParams();
  const queryStr = searchParams.toString();

  const [prevQueryStr, setPrevQueryStr] = useState(queryStr);
  const [activeTab, setActiveTab] = useState<InstrumentTab>(() => parseLaunchQuery(searchParams).validTab);
  const [scopeSettings, setScopeSettings] = useState<OscilloscopeSettings>(
    () => parseLaunchQuery(searchParams).scope
  );
  const [genSettings, setGenSettings] = useState<SignalGeneratorSettings>(
    () => parseLaunchQuery(searchParams).gen
  );
  const [spectrumSettings, setSpectrumSettings] = useState<SpectrumSettings>(
    () => parseLaunchQuery(searchParams).spectrum
  );
  const [psuSettings, setPsuSettings] = useState<PowerSupplySettings>({
    ...DEFAULT_PSU_SETTINGS,
  });
  const [dmmPreset, setDmmPreset] = useState<{ targetId: string; mode: 'DCV' | 'ACV' | 'DCI' }>({
    targetId: 'psu-live',
    mode: 'DCV',
  });
  const [savedFeedback, setSavedFeedback] = useState(false);
  const savedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Sync instrument & preset state when URL query changes during client navigation
  if (prevQueryStr !== queryStr) {
    setPrevQueryStr(queryStr);
    const parsed = parseLaunchQuery(searchParams);
    setActiveTab(parsed.validTab);
    if (searchParams.get('wave') || searchParams.get('freq') || searchParams.get('amp') || searchParams.get('offset')) {
      setScopeSettings(parsed.scope);
      setGenSettings(parsed.gen);
      setSpectrumSettings(parsed.spectrum);
    }
  }

  useEffect(() => {
    return () => {
      if (savedTimerRef.current) clearTimeout(savedTimerRef.current);
    };
  }, []);

  // Scroll directly to the instrument bench when opened via an instrument link, experiment, project, or saved snapshot
  useEffect(() => {
    if (!searchParams.get('instrument')) return;
    const timer = window.setTimeout(() => {
      document.getElementById('instrument-bench')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 120);
    return () => window.clearTimeout(timer);
  }, [searchParams]);

  const handleSaveSnapshot = () => {
    if (activeTab === 'oscilloscope') {
      saveLabSnapshot({
        label: `Oscilloscope · ${scopeSettings.waveform.toUpperCase()} ${formatFrequency(
          scopeSettings.frequencyHz
        )}`,
        instrument: 'oscilloscope',
        waveform: scopeSettings.waveform,
        frequencyHz: scopeSettings.frequencyHz,
        amplitudeVp: scopeSettings.amplitudeVp,
        offsetV: scopeSettings.offsetV,
      });
    } else if (activeTab === 'generator') {
      saveLabSnapshot({
        label: `Generator · ${genSettings.waveform.toUpperCase()} ${formatFrequency(
          genSettings.frequencyHz
        )}`,
        instrument: 'generator',
        waveform: genSettings.waveform,
        frequencyHz: genSettings.frequencyHz,
        amplitudeVp: genSettings.amplitudeVpp / 2,
        offsetV: genSettings.offsetV,
      });
    } else if (activeTab === 'multimeter' || activeTab === 'power-supply') {
      return;
    } else {
      saveLabSnapshot({
        label: `Spectrum · ${formatFrequency(spectrumSettings.centerFreqHz)} CF`,
        instrument: 'spectrum',
        waveform: genSettings.waveform,
        frequencyHz: genSettings.frequencyHz,
        amplitudeVp: genSettings.active ? genSettings.amplitudeVpp / 2 : 0,
        offsetV: genSettings.offsetV,
      });
    }

    setSavedFeedback(true);
    if (savedTimerRef.current) clearTimeout(savedTimerRef.current);
    savedTimerRef.current = setTimeout(() => setSavedFeedback(false), 2200);
  };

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
    setScopeSettings((prev) => ({
      ...prev,
      waveform: genSettings.waveform,
      frequencyHz: genSettings.frequencyHz,
      amplitudeVp: vp,
      offsetV: offset,
      dutyCycle: genSettings.dutyCycle,
      ch2PhaseDeg: genSettings.phaseDeg,
      coupling: 'DC',
      triggerLevelV: Number(offset.toFixed(1)),
      timePerDivSec: auto.timePerDivSec,
      voltsPerDiv: auto.voltsPerDiv,
      running: true,
    }));
    setActiveTab('oscilloscope');
  };

  const handleSendGenToDmm = () => {
    setDmmPreset({ targetId: 'sig-gen-live', mode: 'ACV' });
    setActiveTab('multimeter');
  };

  const handleProbePsuWithDmm = () => {
    setDmmPreset({ targetId: 'psu-live', mode: 'DCV' });
    setActiveTab('multimeter');
  };

  const handleInspectPsuRipple = (vOutV: number, rippleMvpp: number) => {
    const rippleVp = Math.max(0.05, rippleMvpp / 2000);
    setScopeSettings((prev) => ({
      ...prev,
      waveform: 'sine',
      frequencyHz: 100, // Classic 100 Hz full-wave rectifier ripple!
      amplitudeVp: rippleVp,
      offsetV: vOutV,
      coupling: 'AC',
      voltsPerDiv: 0.2,
      timePerDivSec: 0.005,
      triggerLevelV: 0,
      running: true,
    }));
    setActiveTab('oscilloscope');
  };

  const psuReading = calculatePowerSupplyOutput(psuSettings);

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
      <section className="relative overflow-hidden bg-gradient-to-br from-[#030A18] via-[#081938] to-[#0B224A] pt-10 sm:pt-12 pb-12 sm:pb-14 text-white border-b border-[#1E3A5F]">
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
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:border-[#4A7EB8] hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>SRTRONIX Website</span>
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
              staggerDelay={0.05}
              className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2"
            >
              {INSTRUMENT_TABS.map((item) => {
                const Icon = item.icon;
                const isSelected = activeTab === item.id;
                return (
                  <StaggerItem key={item.id}>
                    <button
                      type="button"
                      onClick={() => scrollToBench(item.id)}
                      className={`group flex w-full items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-all cursor-pointer ${
                        isSelected
                          ? 'border-[#38BDF8]/70 bg-[#0D2144]/90 shadow-lg shadow-sky-900/20'
                          : 'border-white/10 bg-white/5 hover:border-[#4A7EB8]/60 hover:bg-white/10'
                      }`}
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#4A7EB8]/25 border border-[#4A7EB8]/45 text-sky-200 transition-transform group-hover:scale-105">
                        <Icon className="h-4 w-4" />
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

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleSaveSnapshot}
                disabled={activeTab === 'multimeter' || activeTab === 'power-supply'}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#081938] transition-colors hover:border-[#1D4ED8] hover:text-[#1D4ED8] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
              >
                {savedFeedback ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    <span className="text-emerald-700">Saved</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="h-3.5 w-3.5 text-[#1D4ED8]" />
                    <span>Save to Workspace</span>
                  </>
                )}
              </button>

              <Link
                href="/products"
                className="text-xs sm:text-sm font-semibold text-[#4A7EB8] hover:text-[#081938] transition-colors"
              >
                Browse Real Lab Equipment →
              </Link>
            </div>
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
                  onPullFromGenerator={handleSendGenToScope}
                  generatorActive={genSettings.active}
                />
              )}
              {activeTab === 'generator' && (
                <SignalGenerator
                  settings={genSettings}
                  onChange={setGenSettings}
                  onSendToOscilloscope={handleSendGenToScope}
                  onSendToSpectrum={handleSendGenToSpectrum}
                  onSendToMultimeter={handleSendGenToDmm}
                />
              )}
              {activeTab === 'spectrum' && (
                <SpectrumAnalyser
                  settings={spectrumSettings}
                  onChange={setSpectrumSettings}
                  sourceWaveform={
                    spectrumSettings.sourceMode === 'oscilloscope'
                      ? scopeSettings.waveform
                      : genSettings.waveform
                  }
                  sourceFrequencyHz={
                    spectrumSettings.sourceMode === 'oscilloscope'
                      ? scopeSettings.frequencyHz
                      : genSettings.frequencyHz
                  }
                  sourceAmplitudeVp={
                    spectrumSettings.sourceMode === 'oscilloscope'
                      ? scopeSettings.coupling === 'GND'
                        ? 0
                        : scopeSettings.amplitudeVp
                      : genSettings.active
                      ? genSettings.amplitudeVpp / 2
                      : 0
                  }
                  sourceDutyCycle={
                    spectrumSettings.sourceMode === 'oscilloscope'
                      ? scopeSettings.dutyCycle
                      : genSettings.dutyCycle
                  }
                />
              )}
              {activeTab === 'multimeter' && (
                <DigitalMultimeter
                  key={`${dmmPreset.targetId}-${dmmPreset.mode}`}
                  initialTargetId={dmmPreset.targetId}
                  initialMode={dmmPreset.mode}
                  liveGen={{
                    active: genSettings.active,
                    dcOffsetV: genSettings.offsetV,
                    acRmsV: calculateAcRms(
                      genSettings.waveform,
                      genSettings.amplitudeVpp / 2,
                      genSettings.dutyCycle
                    ),
                  }}
                  livePsu={{
                    outputOn: psuSettings.outputOn,
                    vOutV: psuReading.vOutV,
                    iOutA: psuReading.iOutA,
                    rippleMvpp: psuReading.rippleMvpp,
                    loadOhm: psuReading.effectiveLoadOhm,
                    mode: psuReading.mode,
                  }}
                />
              )}
              {activeTab === 'power-supply' && (
                <DcPowerSupply
                  settings={psuSettings}
                  onChange={setPsuSettings}
                  onProbeWithDmm={handleProbePsuWithDmm}
                  onInspectRippleOnScope={handleInspectPsuRipple}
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
