'use client';

import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Activity,
  Waves,
  Maximize2,
  Zap,
  TrendingUp,
  Radio,
  Cpu,
  BookOpen,
} from 'lucide-react';
import {
  evaluateWaveform,
  type WaveformType,
} from '@/lib/virtual-lab/signalEngine';
import { LUXURY_EASE, ScrollReveal } from '@/components/motion/MotionPrimitives';

type LessonId =
  | 'oscilloscope'
  | 'frequency'
  | 'amplitude'
  | 'voltage'
  | 'waveform'
  | 'spectrum'
  | 'generator';

interface LessonTopic {
  id: LessonId;
  title: string;
  shortTitle: string;
  summary: string;
  keyTakeaway: string;
  formula?: string;
  icon: React.ComponentType<{ className?: string }>;
}

const LESSONS: LessonTopic[] = [
  {
    id: 'oscilloscope',
    title: 'What is an Oscilloscope?',
    shortTitle: 'Oscilloscope',
    summary:
      'An oscilloscope plots voltage on the vertical axis against time on the horizontal axis, letting engineers see invisible electrical signals as live waveforms and diagnose timing, noise, or distortion.',
    keyTakeaway:
      'Horizontal axis = Time/div · Vertical axis = Volts/div · Trigger stabilizes repeating signals.',
    icon: Activity,
  },
  {
    id: 'frequency',
    title: 'What is Frequency?',
    shortTitle: 'Frequency',
    summary:
      'Frequency counts how many complete cycles a repeating signal completes in one second, measured in Hertz (Hz). Higher frequencies pack more cycles into the same time window.',
    keyTakeaway: '1 kHz = 1,000 cycles per second · Period T shrinks as frequency rises.',
    formula: 'f = 1 / T',
    icon: TrendingUp,
  },
  {
    id: 'amplitude',
    title: 'What is Amplitude?',
    shortTitle: 'Amplitude',
    summary:
      'Amplitude measures how far a signal swings from its zero reference line. Peak amplitude (Vp) is the maximum height above zero, while peak-to-peak (Vpp) spans from the lowest trough to the highest crest.',
    keyTakeaway: 'For a symmetric sine wave: Vpp = 2 × Vp and Vrms ≈ 0.707 × Vp.',
    formula: 'Vpp = 2 · Vp',
    icon: Maximize2,
  },
  {
    id: 'voltage',
    title: 'What is Voltage?',
    shortTitle: 'Voltage',
    summary:
      'Voltage (electric potential difference, measured in Volts) is the electrical pressure that pushes current through a circuit between two points—always measured relative to a reference such as ground (0 V).',
    keyTakeaway:
      'Oscilloscopes measure voltage across time; DC offset shifts the entire waveform above or below 0 V.',
    formula: 'V = I · R',
    icon: Zap,
  },
  {
    id: 'waveform',
    title: 'What is a Waveform?',
    shortTitle: 'Waveform',
    summary:
      'A waveform is the geometric shape of a signal over time. Common lab shapes include Sine (smooth AC), Square (digital clocks), Triangle (linear sweep), and Sawtooth (timing ramps).',
    keyTakeaway:
      'Different shapes carry very different harmonic energy even when they share the exact same frequency.',
    icon: Waves,
  },
  {
    id: 'spectrum',
    title: 'What is a Spectrum Analyser?',
    shortTitle: 'Spectrum Analyser',
    summary:
      'While an oscilloscope views signals in the time domain, a spectrum analyser views the same signal in the frequency domain—plotting signal strength (dBm) across frequency to expose harmonics, spurs, and interference.',
    keyTakeaway:
      'A pure sine wave shows one dominant peak; a square wave reveals strong odd harmonics (3f₀, 5f₀, 7f₀).',
    icon: Radio,
  },
  {
    id: 'generator',
    title: 'What is a Signal Generator?',
    shortTitle: 'Signal Generator',
    summary:
      'A signal (or function) generator creates clean, repeatable test waveforms with adjustable frequency, amplitude, and DC offset so engineers can stimulate circuits and observe how they respond.',
    keyTakeaway:
      'Standard bench workflow: Signal Generator → Circuit Under Test → Oscilloscope or Spectrum Analyser.',
    icon: Cpu,
  },
];

function buildWavePath(
  type: WaveformType,
  cycles: number,
  ampNorm: number,
  offsetNorm = 0,
  width = 420,
  height = 140
): string {
  const steps = 180;
  const midY = height / 2;
  const maxAmpPx = height * 0.38;
  const pts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const frac = i / steps;
    const val = evaluateWaveform(type, frac * cycles * Math.PI * 2);
    const x = (frac * width).toFixed(1);
    const y = (midY - (val * ampNorm + offsetNorm) * maxAmpPx).toFixed(1);
    pts.push(`${i === 0 ? 'M' : 'L'}${x},${y}`);
  }
  return pts.join(' ');
}

export function InteractiveLearning() {
  const [activeId, setActiveId] = useState<LessonId>('oscilloscope');
  const [demoCycles, setDemoCycles] = useState(3);
  const [demoAmp, setDemoAmp] = useState(0.8);
  const [demoOffset, setDemoOffset] = useState(0);
  const [demoWave, setDemoWave] = useState<WaveformType>('sine');
  const [viewMode, setViewMode] = useState<'time' | 'freq'>('time');

  const activeLesson = useMemo(
    () => LESSONS.find((l) => l.id === activeId) ?? LESSONS[0],
    [activeId]
  );

  const svgPath = useMemo(() => {
    if (activeId === 'frequency') return buildWavePath('sine', demoCycles, 0.78);
    if (activeId === 'amplitude') return buildWavePath('sine', 2.5, demoAmp);
    if (activeId === 'voltage') return buildWavePath('sine', 2.5, 0.45, demoOffset);
    if (activeId === 'waveform') return buildWavePath(demoWave, 3, 0.78);
    return buildWavePath('sine', 3, 0.75);
  }, [activeId, demoCycles, demoAmp, demoOffset, demoWave]);

  return (
    <section
      id="learning-hub"
      className="bg-slate-50 border-t border-slate-200 py-12 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ScrollReveal className="max-w-3xl mb-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#4A7EB8]/30 bg-white px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#081938] shadow-xs mb-3">
            <BookOpen className="h-3.5 w-3.5 text-[#4A7EB8]" />
            <span>Interactive Learning Hub</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-[#081938]">
            Understand Electronic Measurement
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-slate-600 leading-relaxed">
            Explore fundamental laboratory concepts with concise engineering notes and hands-on visual examples. Select any topic below to experiment directly.
          </p>
        </ScrollReveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Topic Selector Column */}
          <div
            role="tablist"
            aria-label="Electronics learning topics"
            className="lg:col-span-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-2"
          >
            {LESSONS.map((lesson) => {
              const Icon = lesson.icon;
              const isSelected = lesson.id === activeId;
              return (
                <button
                  key={lesson.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveId(lesson.id)}
                  className={`relative flex items-center gap-3 rounded-xl border px-3.5 py-3 text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'border-[#081938] bg-[#081938] text-white shadow-md shadow-slate-900/10'
                      : 'border-slate-200 bg-white text-[#081938] hover:border-[#4A7EB8] hover:bg-sky-50/40'
                  }`}
                >
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                      isSelected
                        ? 'bg-[#4A7EB8]/30 text-sky-200'
                        : 'bg-slate-100 text-[#4A7EB8]'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-semibold truncate">
                      {lesson.shortTitle}
                    </div>
                    <div
                      className={`hidden lg:block text-[11px] truncate ${
                        isSelected ? 'text-sky-200/80' : 'text-slate-500'
                      }`}
                    >
                      {lesson.title}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Interactive Lesson Panel */}
          <div className="lg:col-span-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeLesson.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25, ease: LUXURY_EASE }}
                className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-8 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#4A7EB8]">
                      Concept Guide
                    </span>
                    <h3 className="mt-1 text-xl sm:text-2xl font-bold text-[#081938]">
                      {activeLesson.title}
                    </h3>
                  </div>
                  {activeLesson.formula && (
                    <div className="rounded-xl border border-[#4A7EB8]/30 bg-slate-50 px-3.5 py-2 font-mono text-sm font-bold text-[#081938]">
                      {activeLesson.formula}
                    </div>
                  )}
                </div>

                <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">
                  {activeLesson.summary}
                </p>

                {/* Interactive Diagram Display */}
                <div className="mt-6 rounded-2xl border border-[#1E3A5F] bg-[#040D1E] p-4 sm:p-5 text-white overflow-hidden">
                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-300 mb-2">
                    <span>
                      {activeId === 'spectrum' && viewMode === 'freq'
                        ? 'FREQUENCY DOMAIN (AMPLITUDE vs FREQ)'
                        : activeId === 'generator'
                        ? 'TYPICAL TEST BENCH SIGNAL FLOW'
                        : 'TIME DOMAIN ILLUSTRATION (VOLTS vs TIME)'}
                    </span>
                    <span className="text-[#38BDF8]">INTERACTIVE</span>
                  </div>

                  {activeId === 'generator' ? (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 py-5 items-center text-center">
                      <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/10 p-4">
                        <div className="font-mono text-[10px] uppercase tracking-wider text-emerald-300">
                          Step 1 · Source
                        </div>
                        <div className="mt-1 text-sm font-bold text-white">
                          Signal Generator
                        </div>
                        <div className="mt-1 text-[11px] text-slate-300">
                          Creates Sine / Square / Triangle stimulus
                        </div>
                      </div>
                      <div className="rounded-xl border border-[#4A7EB8]/50 bg-[#4A7EB8]/15 p-4">
                        <div className="font-mono text-[10px] uppercase tracking-wider text-sky-300">
                          Step 2 · Device
                        </div>
                        <div className="mt-1 text-sm font-bold text-white">
                          Circuit Under Test
                        </div>
                        <div className="mt-1 text-[11px] text-slate-300">
                          Filter, amplifier, sensor or PCB
                        </div>
                      </div>
                      <div className="rounded-xl border border-amber-400/40 bg-amber-500/10 p-4">
                        <div className="font-mono text-[10px] uppercase tracking-wider text-amber-300">
                          Step 3 · Measure
                        </div>
                        <div className="mt-1 text-sm font-bold text-white">
                          Scope / Spectrum
                        </div>
                        <div className="mt-1 text-[11px] text-slate-300">
                          Captures waveform shape &amp; harmonics
                        </div>
                      </div>
                    </div>
                  ) : activeId === 'spectrum' && viewMode === 'freq' ? (
                    <svg
                      viewBox="0 0 420 140"
                      className="w-full h-36 sm:h-40"
                      role="img"
                      aria-label="Frequency domain bar spectrum showing fundamental and odd harmonics of a square wave"
                    >
                      <line x1="20" y1="120" x2="400" y2="120" stroke="rgba(148,163,184,0.4)" />
                      {[
                        { x: 80, h: 92, label: 'f₀' },
                        { x: 160, h: 42, label: '3f₀' },
                        { x: 240, h: 28, label: '5f₀' },
                        { x: 320, h: 19, label: '7f₀' },
                      ].map((bar) => (
                        <g key={bar.label}>
                          <rect
                            x={bar.x - 10}
                            y={120 - bar.h}
                            width="20"
                            height={bar.h}
                            rx="3"
                            fill="#FBBF24"
                            fillOpacity="0.85"
                          />
                          <text
                            x={bar.x}
                            y="134"
                            textAnchor="middle"
                            fill="#94A3B8"
                            fontSize="10"
                            fontFamily="monospace"
                          >
                            {bar.label}
                          </text>
                        </g>
                      ))}
                    </svg>
                  ) : (
                    <svg
                      viewBox="0 0 420 140"
                      className="w-full h-36 sm:h-40"
                      role="img"
                      aria-label={`${activeLesson.title} interactive waveform diagram`}
                    >
                      {/* Subtle grid */}
                      {[35, 70, 105].map((y) => (
                        <line
                          key={y}
                          x1="0"
                          y1={y}
                          x2="420"
                          y2={y}
                          stroke={
                            y === 70
                              ? 'rgba(148,163,184,0.45)'
                              : 'rgba(74,126,184,0.18)'
                          }
                          strokeDasharray={y === 70 ? '4 4' : undefined}
                        />
                      ))}
                      {[84, 168, 252, 336].map((x) => (
                        <line
                          key={x}
                          x1={x}
                          y1="0"
                          x2={x}
                          y2="140"
                          stroke="rgba(74,126,184,0.18)"
                        />
                      ))}
                      <text x="6" y="65" fill="#94A3B8" fontSize="9" fontFamily="monospace">
                        0V
                      </text>
                      <path
                        d={
                          activeId === 'spectrum'
                            ? buildWavePath('square', 3, 0.72)
                            : svgPath
                        }
                        fill="none"
                        stroke="#38BDF8"
                        strokeWidth="2.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}

                  {/* Per-topic micro-interactive control */}
                  {activeId === 'frequency' && (
                    <div className="mt-3 pt-3 border-t border-white/10 flex flex-wrap items-center gap-3">
                      <label htmlFor="learn-freq" className="text-xs font-semibold text-sky-200">
                        Cycles in window: <span className="font-mono">{demoCycles}</span>
                      </label>
                      <input
                        id="learn-freq"
                        type="range"
                        min={1}
                        max={8}
                        step={1}
                        value={demoCycles}
                        onChange={(e) => setDemoCycles(Number(e.target.value))}
                        className="flex-1 min-w-[140px] accent-[#38BDF8] cursor-pointer"
                      />
                    </div>
                  )}

                  {activeId === 'amplitude' && (
                    <div className="mt-3 pt-3 border-t border-white/10 flex flex-wrap items-center gap-3">
                      <label htmlFor="learn-amp" className="text-xs font-semibold text-sky-200">
                        Peak height: <span className="font-mono">{(demoAmp * 5).toFixed(1)} Vp</span>
                      </label>
                      <input
                        id="learn-amp"
                        type="range"
                        min={0.2}
                        max={1}
                        step={0.05}
                        value={demoAmp}
                        onChange={(e) => setDemoAmp(Number(e.target.value))}
                        className="flex-1 min-w-[140px] accent-[#38BDF8] cursor-pointer"
                      />
                    </div>
                  )}

                  {activeId === 'voltage' && (
                    <div className="mt-3 pt-3 border-t border-white/10 flex flex-wrap items-center gap-3">
                      <label htmlFor="learn-offset" className="text-xs font-semibold text-sky-200">
                        DC Offset:{' '}
                        <span className="font-mono">
                          {demoOffset >= 0 ? '+' : ''}
                          {(demoOffset * 5).toFixed(1)} V
                        </span>
                      </label>
                      <input
                        id="learn-offset"
                        type="range"
                        min={-0.5}
                        max={0.5}
                        step={0.05}
                        value={demoOffset}
                        onChange={(e) => setDemoOffset(Number(e.target.value))}
                        className="flex-1 min-w-[140px] accent-[#38BDF8] cursor-pointer"
                      />
                    </div>
                  )}

                  {activeId === 'waveform' && (
                    <div className="mt-3 pt-3 border-t border-white/10 flex flex-wrap gap-2">
                      {(['sine', 'square', 'triangle', 'sawtooth'] as WaveformType[]).map((w) => (
                        <button
                          key={w}
                          type="button"
                          onClick={() => setDemoWave(w)}
                          className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-colors cursor-pointer ${
                            demoWave === w
                              ? 'bg-[#38BDF8] text-[#040D1E]'
                              : 'border border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'
                          }`}
                        >
                          {w}
                        </button>
                      ))}
                    </div>
                  )}

                  {activeId === 'spectrum' && (
                    <div className="mt-3 pt-3 border-t border-white/10 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setViewMode('time')}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                          viewMode === 'time'
                            ? 'bg-[#38BDF8] text-[#040D1E]'
                            : 'border border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'
                        }`}
                      >
                        Time Domain (Square)
                      </button>
                      <button
                        type="button"
                        onClick={() => setViewMode('freq')}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                          viewMode === 'freq'
                            ? 'bg-amber-400 text-[#040D1E]'
                            : 'border border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'
                        }`}
                      >
                        Frequency Domain (Harmonics)
                      </button>
                    </div>
                  )}
                </div>

                {/* Key Takeaway */}
                <div className="mt-5 rounded-xl border border-[#4A7EB8]/25 bg-sky-50/70 px-4 py-3 text-xs sm:text-sm text-[#081938]">
                  <span className="font-bold text-[#1D4ED8]">Key Takeaway: </span>
                  {activeLesson.keyTakeaway}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
