'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Gauge,
  RotateCcw,
  ArrowLeftRight,
  Volume2,
  VolumeX,
  Pause,
  Play,
} from 'lucide-react';
import {
  DMM_MODE_META,
  DMM_TEST_TARGETS,
  evaluateMultimeter,
  type DmmMode,
  type DmmRange,
} from '@/lib/virtual-lab/multimeterEngine';

interface DigitalMultimeterProps {
  initialTargetId?: string;
  initialMode?: DmmMode;
  liveGen?: {
    active: boolean;
    dcOffsetV: number;
    acRmsV: number;
  };
  livePsu?: {
    outputOn: boolean;
    vOutV: number;
    iOutA: number;
    rippleMvpp: number;
    loadOhm: number | null;
    mode: 'OFF' | 'CV' | 'CC';
  };
}

const MODES: DmmMode[] = ['DCV', 'ACV', 'DCI', 'RES', 'CONT', 'DIODE'];
const RANGES: DmmRange[] = ['AUTO', '200m', '2', '20', '200', '1000'];

export function DigitalMultimeter({
  initialTargetId,
  initialMode,
  liveGen,
  livePsu,
}: DigitalMultimeterProps) {
  const [mode, setMode] = useState<DmmMode>(initialMode ?? 'DCV');
  const [range, setRange] = useState<DmmRange>('AUTO');
  const [targetId, setTargetId] = useState<string>(initialTargetId ?? 'usb-5v');
  const [reversed, setReversed] = useState(false);
  const [held, setHeld] = useState(false);
  const [customOhm, setCustomOhm] = useState<number>(1000);
  const [useCustomR, setUseCustomR] = useState(false);
  const [beepEnabled, setBeepEnabled] = useState(false);
  const [heldReading, setHeldReading] = useState<{
    displayValue: string;
    unit: string;
    activeRangeLabel: string;
  } | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);

  const selectedTarget = useMemo(
    () => DMM_TEST_TARGETS.find((t) => t.id === targetId) ?? DMM_TEST_TARGETS[0],
    [targetId]
  );

  const measurement = useMemo(
    () =>
      evaluateMultimeter(
        mode,
        range,
        selectedTarget,
        reversed,
        useCustomR && (mode === 'RES' || mode === 'CONT') ? customOhm : undefined,
        liveGen,
        livePsu
      ),
    [mode, range, selectedTarget, reversed, useCustomR, customOhm, liveGen, livePsu]
  );

  const shownDisplay = held && heldReading ? heldReading.displayValue : measurement.displayValue;
  const shownUnit = held && heldReading ? heldReading.unit : measurement.unit;
  const shownRange = held && heldReading ? heldReading.activeRangeLabel : measurement.activeRangeLabel;

  // Optional continuity buzzer tone via Web Audio API (default OFF)
  useEffect(() => {
    const shouldBeep = beepEnabled && measurement.continuityBeep && !held;
    if (!shouldBeep) {
      if (oscRef.current) {
        try {
          oscRef.current.stop();
          oscRef.current.disconnect();
        } catch {
          // Already stopped
        }
        oscRef.current = null;
      }
      return;
    }

    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});

      if (!oscRef.current) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = 2200;
        gain.gain.value = 0.06;
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        oscRef.current = osc;
      }
    } catch {
      // Fail silently if browser blocks audio
    }
  }, [beepEnabled, measurement.continuityBeep, held]);

  useEffect(() => {
    return () => {
      if (oscRef.current) {
        try {
          oscRef.current.stop();
          oscRef.current.disconnect();
        } catch {
          // Ignore
        }
      }
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const handleToggleHold = () => {
    if (!held) {
      setHeldReading({
        displayValue: measurement.displayValue,
        unit: measurement.unit,
        activeRangeLabel: measurement.activeRangeLabel,
      });
      setHeld(true);
    } else {
      setHeld(false);
      setHeldReading(null);
    }
  };

  const handleReset = () => {
    setMode('DCV');
    setRange('AUTO');
    setTargetId('usb-5v');
    setReversed(false);
    setHeld(false);
    setHeldReading(null);
    setUseCustomR(false);
  };

  return (
    <div className="rounded-3xl border border-[#1E3A5F] bg-[#061022] text-white shadow-2xl shadow-slate-950/25 overflow-hidden">
      {/* Top Bezel */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#0A1830] px-4 sm:px-6 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/15 border border-sky-400/35 text-[#38BDF8]">
            <Gauge className="h-4 w-4" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs sm:text-sm font-bold tracking-wider uppercase text-white">
                SRT-DMM True-RMS Multimeter
              </span>
              <span className="rounded-full border border-sky-400/30 bg-sky-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-sky-300">
                Simulated
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              DCV · ACV (True-RMS) · DCI · Resistance · Continuity · Diode Forward Drop
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleToggleHold}
            aria-pressed={held}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              held
                ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                : 'border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'
            }`}
          >
            {held ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            <span>{held ? 'Resume' : 'Hold'}</span>
          </button>

          <button
            type="button"
            onClick={() => setReversed((r) => !r)}
            aria-pressed={reversed}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              reversed
                ? 'border-rose-400/60 bg-rose-500/20 text-rose-200'
                : 'border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'
            }`}
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
            <span>{reversed ? 'Probes Swapped' : 'Swap Probes'}</span>
          </button>

          <button
            type="button"
            onClick={() => setBeepEnabled((b) => !b)}
            aria-pressed={beepEnabled}
            aria-label="Toggle continuity tone indicator"
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              beepEnabled
                ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                : 'border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            {beepEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            <span>Buzzer</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Realistic Backlit LCD Screen & Jack Indicators */}
        <div className="lg:col-span-7 p-4 sm:p-6 flex flex-col gap-5 border-b lg:border-b-0 lg:border-r border-white/10">
          {/* LCD Panel */}
          <div className="rounded-2xl border-2 border-[#2A4A72] bg-gradient-to-br from-[#06182C] to-[#020B17] p-5 sm:p-6 shadow-inner">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-sky-300/80 mb-4">
              <div className="flex items-center gap-2">
                <span className="rounded border border-sky-400/35 bg-sky-500/15 px-2 py-0.5 font-bold text-[#38BDF8]">
                  {mode}
                </span>
                <span>{shownRange}</span>
                {held && (
                  <span className="rounded bg-amber-500/20 border border-amber-400/40 px-1.5 py-0.5 text-amber-300 font-bold">
                    HOLD
                  </span>
                )}
              </div>
              <span className="text-slate-400">20,000 COUNTS (SIM)</span>
            </div>

            <div className="flex items-baseline justify-end gap-3 py-4 border-y border-white/10">
              {measurement.continuityBeep && !held && (
                <span className="mr-auto inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 px-3 py-1 font-mono text-xs font-bold text-emerald-300 animate-pulse">
                  <Volume2 className="h-3.5 w-3.5" />
                  BEEP
                </span>
              )}
              <span
                aria-live="polite"
                className={`font-mono text-5xl sm:text-6xl font-bold tracking-tight tabular-nums ${
                  measurement.overload && !held ? 'text-amber-300' : 'text-[#7DD3FC]'
                }`}
              >
                {shownDisplay}
              </span>
              <span className="font-mono text-xl sm:text-2xl font-semibold text-slate-300">
                {shownUnit}
              </span>
            </div>

            <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs">
              <span className="text-slate-200">{measurement.statusNote}</span>
              <span className="font-mono text-[11px] text-sky-300/90 shrink-0">
                {measurement.formulaNote}
              </span>
            </div>
          </div>

          {/* Banana Jack Safety Guide */}
          <div className="grid grid-cols-3 gap-3">
            {[
              {
                label: '10A FUSED',
                color: 'border-rose-500/50 text-rose-300 bg-rose-500/10',
                active: mode === 'DCI',
                note: 'High Current',
              },
              {
                label: 'COM (BLACK)',
                color: 'border-slate-500/60 text-slate-200 bg-slate-800/70',
                active: true,
                note: 'Ground Ref',
              },
              {
                label: 'V Ω →|+ (RED)',
                color: 'border-rose-400/60 text-rose-200 bg-rose-500/15',
                active: mode !== 'DCI',
                note: 'Voltage / Ω / Diode',
              },
            ].map((jack) => (
              <div
                key={jack.label}
                className={`rounded-xl border p-3 text-center transition-all ${
                  jack.active ? jack.color : 'border-white/10 bg-[#0A1830] text-slate-500'
                }`}
              >
                <div
                  className={`mx-auto mb-1.5 h-5 w-5 rounded-full border-2 ${
                    jack.active ? 'border-current bg-black/50' : 'border-slate-600'
                  }`}
                />
                <div className="font-mono text-[10.5px] font-bold">{jack.label}</div>
                <div className="text-[10px] opacity-80">{jack.note}</div>
              </div>
            ))}
          </div>

          {/* Test Bench Probe Hint */}
          <div className="rounded-xl border border-white/10 bg-[#0A1830] p-3.5 text-xs text-slate-300 leading-relaxed">
            <strong className="text-white">Probing {selectedTarget.label}:</strong>{' '}
            {selectedTarget.description}
            {!selectedTarget.compatibleModes.includes(mode) && (
              <span className="block mt-1 text-amber-300 font-medium">
                Tip: Switch mode to {selectedTarget.compatibleModes.join(' / ')} for the primary characteristic of this target.
              </span>
            )}
          </div>
        </div>

        {/* Right: Mode Selector, Range & Simulated Circuit Targets */}
        <div className="lg:col-span-5 bg-[#081326] p-4 sm:p-5 space-y-5">
          {/* Rotary Mode Matrix */}
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300 block">
              Measurement Function
            </span>
            <div className="grid grid-cols-3 gap-2">
              {MODES.map((m) => {
                const active = mode === m;
                return (
                  <button
                    key={m}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setMode(m);
                      setHeld(false);
                    }}
                    className={`rounded-xl border px-2 py-2.5 text-center transition-all cursor-pointer ${
                      active
                        ? 'border-[#38BDF8] bg-[#38BDF8]/20 text-white'
                        : 'border-white/10 bg-[#0D1C36] text-slate-300 hover:border-[#4A7EB8]'
                    }`}
                  >
                    <div className="font-mono text-sm font-bold text-[#38BDF8]">
                      {DMM_MODE_META[m].shortLabel}
                    </div>
                    <div className="mt-0.5 text-[10.5px] font-semibold">{m}</div>
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-slate-400">{DMM_MODE_META[mode].description}</p>
          </div>

          {/* Range Selection (for DCV, ACV, DCI) */}
          {(mode === 'DCV' || mode === 'ACV' || mode === 'DCI') && (
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300 block">
                {mode === 'DCI' ? 'Current Range (A)' : 'Voltage Range (V)'}
              </span>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                {RANGES.map((r) => (
                  <button
                    key={r}
                    type="button"
                    aria-pressed={range === r}
                    onClick={() => setRange(r)}
                    className={`rounded-lg py-1.5 font-mono text-[10.5px] font-bold transition-colors cursor-pointer ${
                      range === r
                        ? 'bg-amber-400 text-[#040D1E]'
                        : 'border border-white/15 bg-[#0D1C36] text-slate-400 hover:text-white'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Custom Resistor Slider in RES / CONT */}
          {(mode === 'RES' || mode === 'CONT') && (
            <div className="rounded-xl border border-white/10 bg-[#0D1C36] p-3 space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor="dmm-custom-r" className="text-xs font-semibold text-white">
                  Test Custom Resistor
                </label>
                <button
                  type="button"
                  onClick={() => setUseCustomR((u) => !u)}
                  className={`rounded px-2 py-0.5 font-mono text-[10px] font-bold cursor-pointer ${
                    useCustomR
                      ? 'bg-emerald-500 text-[#040D1E]'
                      : 'border border-white/15 text-slate-300'
                  }`}
                >
                  {useCustomR ? 'ACTIVE' : 'OFF'}
                </button>
              </div>
              {useCustomR && (
                <>
                  <input
                    id="dmm-custom-r"
                    type="range"
                    min={1}
                    max={10000}
                    step={1}
                    value={customOhm}
                    onChange={(e) => setCustomOhm(Number(e.target.value))}
                    className="w-full accent-[#38BDF8] cursor-pointer"
                  />
                  <div className="flex justify-between font-mono text-[10px] text-sky-300">
                    <span>1 Ω</span>
                    <span>{customOhm} Ω</span>
                    <span>10 kΩ</span>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Test Target Selector */}
          <div className="space-y-2">
            <label htmlFor="dmm-target" className="text-xs font-bold uppercase tracking-wider text-slate-300 block">
              Simulated Component / Node Under Test
            </label>
            <select
              id="dmm-target"
              value={targetId}
              onChange={(e) => {
                setTargetId(e.target.value);
                setUseCustomR(false);
                setHeld(false);
              }}
              className="w-full rounded-xl border border-white/15 bg-[#0D1C36] px-3 py-2.5 text-sm font-medium text-white focus:border-[#38BDF8] focus:outline-none"
            >
              {DMM_TEST_TARGETS.map((t) => (
                <option key={t.id} value={t.id} className="bg-[#061022]">
                  [{t.category}] {t.label}
                </option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-1.5 pt-1">
              {['psu-live', 'sig-gen-live', 'led-loop', 'si-diode', 'res-1k', 'jumper-short'].map(
                (id) => {
                  const t = DMM_TEST_TARGETS.find((item) => item.id === id);
                  if (!t) return null;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        setTargetId(id);
                        setUseCustomR(false);
                        setHeld(false);
                      }}
                      className={`truncate rounded-lg border px-2.5 py-1.5 text-left text-[11px] font-medium transition-colors cursor-pointer ${
                        targetId === id
                          ? 'border-[#38BDF8] bg-[#38BDF8]/15 text-white'
                          : 'border-white/10 bg-[#0D1C36] text-slate-300 hover:border-white/25'
                      }`}
                    >
                      {t.label}
                    </button>
                  );
                }
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
