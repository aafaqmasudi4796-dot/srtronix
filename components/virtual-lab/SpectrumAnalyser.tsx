'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Play, Square, Crosshair, Radio, RotateCcw } from 'lucide-react';
import {
  DEFAULT_SPECTRUM_SETTINGS,
  SPECTRUM_SPAN_STEPS,
  formatFrequency,
  formatSpanLabel,
  generateSpectrumTrace,
  type SpectrumPeak,
  type SpectrumSettings,
  type SpectrumSourceMode,
  type WaveformType,
} from '@/lib/virtual-lab/signalEngine';

interface SpectrumAnalyserProps {
  settings: SpectrumSettings;
  onChange: React.Dispatch<React.SetStateAction<SpectrumSettings>>;
  sourceWaveform: WaveformType;
  sourceFrequencyHz: number;
  sourceAmplitudeVp: number;
}

const SOURCE_MODES: { id: SpectrumSourceMode; label: string }[] = [
  { id: 'synced', label: 'Synced Signal' },
  { id: 'single-tone', label: 'Single Carrier' },
  { id: 'multi-tone', label: 'Multi-Tone' },
  { id: 'modulated', label: 'AM Sidebands' },
];

interface PeakSummary {
  peakFrequencyHz: number;
  peakPowerDbm: number;
  detectedPeaks: SpectrumPeak[];
}

function drawSpectrumCanvas(
  canvas: HTMLCanvasElement,
  settings: SpectrumSettings,
  sourceWaveform: WaveformType,
  sourceFrequencyHz: number,
  sourceAmplitudeVp: number,
  phaseTick: number,
  peakHoldRef: React.MutableRefObject<Float32Array | null>
): PeakSummary {
  const ctx = canvas.getContext('2d');
  const empty: PeakSummary = {
    peakFrequencyHz: settings.centerFreqHz,
    peakPowerDbm: -85,
    detectedPeaks: [],
  };
  if (!ctx) return empty;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (width === 0 || height === 0) return empty;

  const targetW = Math.round(width * dpr);
  const targetH = Math.round(height * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }

  ctx.save();
  ctx.scale(dpr, dpr);

  const padLeft = 52;
  const padRight = 18;
  const padTop = 20;
  const padBottom = 34;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  // Screen dark navy background
  ctx.fillStyle = '#020813';
  ctx.fillRect(0, 0, width, height);

  const numBins = 260;
  const trace = generateSpectrumTrace(
    settings,
    sourceWaveform,
    sourceFrequencyHz,
    sourceAmplitudeVp,
    numBins,
    phaseTick
  );

  // Peak hold array update
  if (
    !peakHoldRef.current ||
    peakHoldRef.current.length !== numBins
  ) {
    peakHoldRef.current = new Float32Array(trace.bins);
  } else if (settings.peakHold) {
    for (let i = 0; i < numBins; i++) {
      if (trace.bins[i] > peakHoldRef.current[i]) {
        peakHoldRef.current[i] = trace.bins[i];
      } else {
        // Gentle slow decay so changing parameters refreshes smoothly
        peakHoldRef.current[i] = Math.max(
          trace.bins[i],
          peakHoldRef.current[i] - 0.12
        );
      }
    }
  }

  const dbRange = trace.maxDbm - trace.minDbm;
  const yForDbm = (dbm: number) =>
    padTop + ((trace.maxDbm - dbm) / dbRange) * plotH;
  const xForBin = (i: number) => padLeft + (i / (numBins - 1)) * plotW;

  // Grid & axes
  const vDivs = 10; // 10 dB/div
  const hDivs = 10;

  ctx.strokeStyle = 'rgba(74, 126, 184, 0.16)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i <= hDivs; i++) {
    const x = padLeft + (plotW * i) / hDivs;
    ctx.moveTo(x, padTop);
    ctx.lineTo(x, padTop + plotH);
  }
  for (let j = 0; j <= vDivs; j++) {
    const y = padTop + (plotH * j) / vDivs;
    ctx.moveTo(padLeft, y);
    ctx.lineTo(padLeft + plotW, y);
  }
  ctx.stroke();

  // Y-axis dBm labels
  ctx.fillStyle = '#94A3B8';
  ctx.font = '10px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (let j = 0; j <= vDivs; j += 2) {
    const dbm = trace.maxDbm - (j / vDivs) * dbRange;
    const y = padTop + (plotH * j) / vDivs;
    ctx.fillText(`${Math.round(dbm)} dBm`, padLeft - 7, y);
  }

  // X-axis frequency labels (adaptive density prevents overlap on 360px/390px viewports)
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  const freqLabelSteps = plotW < 320 ? 2 : plotW < 480 ? 4 : 5;
  for (let i = 0; i <= freqLabelSteps; i++) {
    const frac = i / freqLabelSteps;
    const f = trace.startFreqHz + frac * (trace.stopFreqHz - trace.startFreqHz);
    const x = padLeft + frac * plotW;
    ctx.fillText(formatFrequency(f), x, padTop + plotH + 8);
  }

  // Plot frame
  ctx.strokeStyle = 'rgba(74, 126, 184, 0.45)';
  ctx.strokeRect(padLeft, padTop, plotW, plotH);

  // Clip traces to plot
  ctx.save();
  ctx.beginPath();
  ctx.rect(padLeft, padTop, plotW, plotH);
  ctx.clip();

  // Peak hold trace (subtle blue-violet)
  if (settings.peakHold && peakHoldRef.current) {
    ctx.beginPath();
    for (let i = 0; i < numBins; i++) {
      const x = xForBin(i);
      const y = yForDbm(peakHoldRef.current[i]);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = 'rgba(96, 165, 250, 0.45)';
    ctx.lineWidth = 1.25;
    ctx.stroke();
  }

  // Fill beneath live spectrum
  const fillGrad = ctx.createLinearGradient(0, padTop, 0, padTop + plotH);
  fillGrad.addColorStop(0, 'rgba(245, 158, 11, 0.34)');
  fillGrad.addColorStop(0.65, 'rgba(56, 189, 248, 0.14)');
  fillGrad.addColorStop(1, 'rgba(2, 8, 19, 0.02)');

  ctx.beginPath();
  ctx.moveTo(padLeft, padTop + plotH);
  for (let i = 0; i < numBins; i++) {
    ctx.lineTo(xForBin(i), yForDbm(trace.bins[i]));
  }
  ctx.lineTo(padLeft + plotW, padTop + plotH);
  ctx.closePath();
  ctx.fillStyle = fillGrad;
  ctx.fill();

  // Live spectrum trace
  ctx.beginPath();
  for (let i = 0; i < numBins; i++) {
    const x = xForBin(i);
    const y = yForDbm(trace.bins[i]);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = '#FBBF24';
  ctx.lineWidth = 2;
  ctx.shadowColor = '#F59E0B';
  ctx.shadowBlur = 7;
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Peak Marker Diamond + Callout
  const pkX = xForBin(trace.peakBinIndex);
  const pkY = yForDbm(trace.peakPowerDbm);
  ctx.fillStyle = '#38BDF8';
  ctx.strokeStyle = '#020813';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(pkX, pkY - 12);
  ctx.lineTo(pkX + 6, pkY - 2);
  ctx.lineTo(pkX - 6, pkY - 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const markerText = `M1: ${formatFrequency(trace.peakFrequencyHz)}  ${trace.peakPowerDbm.toFixed(1)} dBm`;
  ctx.font = 'bold 10.5px ui-monospace, SFMono-Regular, Menlo, monospace';
  const tw = ctx.measureText(markerText).width + 12;
  const labelX = Math.min(Math.max(padLeft + 4, pkX - tw / 2), padLeft + plotW - tw - 4);
  const labelY = Math.max(padTop + 4, pkY - 34);
  ctx.fillStyle = 'rgba(8, 25, 56, 0.92)';
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)';
  ctx.lineWidth = 1;
  ctx.fillRect(labelX, labelY, tw, 18);
  ctx.strokeRect(labelX, labelY, tw, 18);
  ctx.fillStyle = '#E0F2FE';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(markerText, labelX + 6, labelY + 9.5);

  ctx.restore();
  ctx.restore();

  return {
    peakFrequencyHz: trace.peakFrequencyHz,
    peakPowerDbm: trace.peakPowerDbm,
    detectedPeaks: trace.detectedPeaks,
  };
}

export function SpectrumAnalyser({
  settings,
  onChange,
  sourceWaveform,
  sourceFrequencyHz,
  sourceAmplitudeVp,
}: SpectrumAnalyserProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const peakHoldRef = useRef<Float32Array | null>(null);
  const tickRef = useRef(0);
  const prefersReduced = useReducedMotion();

  const [peakSummary, setPeakSummary] = useState<PeakSummary>({
    peakFrequencyHz: sourceFrequencyHz,
    peakPowerDbm: -12,
    detectedPeaks: [],
  });

  // Reset peak hold whenever window/source changes drastically
  useEffect(() => {
    peakHoldRef.current = null;
    if (canvasRef.current) {
      const next = drawSpectrumCanvas(
        canvasRef.current,
        settings,
        sourceWaveform,
        sourceFrequencyHz,
        sourceAmplitudeVp,
        tickRef.current,
        peakHoldRef
      );
      setPeakSummary(next);
    }
  }, [settings, sourceWaveform, sourceFrequencyHz, sourceAmplitudeVp]);

  // Animation loop with visibility + off-screen pause
  useEffect(() => {
    const canvas = canvasRef.current;
    const wrapper = wrapperRef.current;
    if (!canvas || !wrapper) return;

    let rafId = 0;
    let lastTime = performance.now();
    let lastSummaryUpdate = 0;
    let isVisible = true;
    let isIntersecting = true;

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (settings.running && !prefersReduced && isVisible && isIntersecting) {
        tickRef.current += dt * 3.0;
        const summary = drawSpectrumCanvas(
          canvas,
          settings,
          sourceWaveform,
          sourceFrequencyHz,
          sourceAmplitudeVp,
          tickRef.current,
          peakHoldRef
        );
        // Throttle React state readout updates to ~4Hz to avoid excessive re-renders
        if (now - lastSummaryUpdate > 260) {
          lastSummaryUpdate = now;
          setPeakSummary(summary);
        }
        rafId = window.requestAnimationFrame(frame);
      } else {
        rafId = 0;
      }
    };

    const startLoop = () => {
      if (rafId || !settings.running || prefersReduced || !isVisible || !isIntersecting) return;
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(frame);
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const ro = new ResizeObserver(() => {
      drawSpectrumCanvas(
        canvas,
        settings,
        sourceWaveform,
        sourceFrequencyHz,
        sourceAmplitudeVp,
        tickRef.current,
        peakHoldRef
      );
    });
    ro.observe(canvas);

    const io = new IntersectionObserver(
      (entries) => {
        isIntersecting = entries[0]?.isIntersecting ?? true;
        if (isIntersecting) startLoop();
        else stopLoop();
      },
      { threshold: 0.05 }
    );
    io.observe(wrapper);

    const onVis = () => {
      isVisible = !document.hidden;
      if (isVisible) startLoop();
      else stopLoop();
    };
    document.addEventListener('visibilitychange', onVis);

    startLoop();

    return () => {
      stopLoop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [settings, sourceWaveform, sourceFrequencyHz, sourceAmplitudeVp, prefersReduced]);

  const spanIndex = Math.max(
    0,
    SPECTRUM_SPAN_STEPS.findIndex((s) => s === settings.spanHz)
  );

  const handleCenterOnPeak = () => {
    onChange((prev) => ({
      ...prev,
      centerFreqHz: Math.max(500, Math.round(peakSummary.peakFrequencyHz / 100) * 100),
    }));
  };

  return (
    <div
      ref={wrapperRef}
      className="rounded-3xl border border-[#1E3A5F] bg-[#061022] text-white shadow-2xl shadow-slate-950/25 overflow-hidden"
    >
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#0A1830] px-4 sm:px-6 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/15 border border-amber-400/35 text-amber-300">
            <Radio className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs sm:text-sm font-bold tracking-wider uppercase text-white">
                SRT-SA Simulated Spectrum Analyser
              </span>
              <span className="rounded-full border border-amber-400/30 bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-200">
                Simulated
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Frequency-Domain Harmonic Display · Values Are Educational Simulations
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onChange((prev) => ({ ...prev, running: true }))}
            aria-pressed={settings.running}
            aria-label="Run spectrum sweep"
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              settings.running
                ? 'bg-emerald-600 text-white'
                : 'border border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'
            }`}
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            <span>Sweep</span>
          </button>

          <button
            type="button"
            onClick={() => onChange((prev) => ({ ...prev, running: false }))}
            aria-pressed={!settings.running}
            aria-label="Freeze spectrum sweep"
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              !settings.running
                ? 'bg-amber-600 text-white'
                : 'border border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'
            }`}
          >
            <Square className="h-3 w-3 fill-current" />
            <span>Hold</span>
          </button>

          <button
            type="button"
            onClick={handleCenterOnPeak}
            aria-label="Center spectrum on peak signal"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#4A7EB8]/50 bg-[#4A7EB8]/20 px-3 py-1.5 text-xs font-semibold text-sky-200 transition-colors hover:bg-[#4A7EB8]/35 cursor-pointer"
          >
            <Crosshair className="h-3.5 w-3.5" />
            <span>Peak → Center</span>
          </button>

          <button
            type="button"
            onClick={() => {
              peakHoldRef.current = null;
              onChange({ ...DEFAULT_SPECTRUM_SETTINGS });
            }}
            aria-label="Reset spectrum analyser"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-300 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Spectrum Canvas */}
        <div className="lg:col-span-8 p-4 sm:p-5 flex flex-col gap-3 border-b lg:border-b-0 lg:border-r border-white/10">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-300 px-1">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-amber-300 font-semibold">
                CF {formatFrequency(settings.centerFreqHz)}
              </span>
              <span className="text-slate-500">|</span>
              <span>SPAN {formatSpanLabel(settings.spanHz)}</span>
              <span className="text-slate-500 hidden sm:inline">|</span>
              <span className="hidden sm:inline">REF {settings.refLevelDbm} dBm · 10 dB/div</span>
            </div>
            <span className="text-sky-300">
              {settings.peakHold ? 'PK HOLD ON' : 'LIVE TRACE'}
            </span>
          </div>

          <div className="relative w-full aspect-[16/10] sm:aspect-[16/9] rounded-xl overflow-hidden border border-[#2A4A72] bg-[#020813]">
            <canvas
              ref={canvasRef}
              role="img"
              aria-label={`Simulated spectrum analyser centered at ${formatFrequency(
                settings.centerFreqHz
              )} with span ${formatSpanLabel(settings.spanHz)}. Peak detected near ${formatFrequency(
                peakSummary.peakFrequencyHz
              )}.`}
              className="block h-full w-full"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="rounded-xl border border-white/10 bg-[#0A1830] px-3 py-2.5">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Peak Freq (Sim)
              </div>
              <div className="mt-0.5 font-mono text-sm sm:text-base font-bold text-[#38BDF8] tabular-nums">
                {formatFrequency(peakSummary.peakFrequencyHz)}
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#0A1830] px-3 py-2.5">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Peak Power (Sim)
              </div>
              <div className="mt-0.5 font-mono text-sm sm:text-base font-bold text-amber-300 tabular-nums">
                {peakSummary.peakPowerDbm.toFixed(1)} dBm
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#0A1830] px-3 py-2.5">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Centre Freq
              </div>
              <div className="mt-0.5 font-mono text-sm sm:text-base font-bold text-white tabular-nums">
                {formatFrequency(settings.centerFreqHz)}
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#0A1830] px-3 py-2.5">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Span
              </div>
              <div className="mt-0.5 font-mono text-sm sm:text-base font-bold text-white tabular-nums">
                {formatSpanLabel(settings.spanHz)}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Controls & Peak Table */}
        <div className="lg:col-span-4 bg-[#081326] p-4 sm:p-5 space-y-5">
          {/* Signal Source */}
          <div className="space-y-2.5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Simulated Input Profile
            </label>
            <div
              role="group"
              aria-label="Spectrum input profile"
              className="grid grid-cols-2 gap-2"
            >
              {SOURCE_MODES.map((m) => {
                const isActive = settings.sourceMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onChange((prev) => ({ ...prev, sourceMode: m.id }))}
                    aria-pressed={isActive}
                    className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-all cursor-pointer ${
                      isActive
                        ? 'border-amber-400 bg-amber-500/15 text-amber-200'
                        : 'border-white/10 bg-[#0D1C36] text-slate-300 hover:border-amber-400/50 hover:text-white'
                    }`}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              {settings.sourceMode === 'synced'
                ? sourceAmplitudeVp <= 0.0001
                  ? 'Signal Generator output is STOPPED (0 V). Displaying simulated noise floor only.'
                  : `Mirroring active ${sourceWaveform.toUpperCase()} wave (${formatFrequency(
                      sourceFrequencyHz
                    )}) harmonics from the Signal Generator (30 dB sim. attenuation).`
                : 'Showing a simulated synthetic RF-style test tone profile.'}
            </p>
          </div>

          {/* Centre Frequency */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="sa-center"
                className="text-xs font-bold uppercase tracking-wider text-slate-300"
              >
                Centre Frequency
              </label>
              <span className="font-mono text-xs font-semibold text-amber-300 tabular-nums">
                {formatFrequency(settings.centerFreqHz)}
              </span>
            </div>
            <input
              id="sa-center"
              type="range"
              min={500}
              max={50000}
              step={100}
              value={settings.centerFreqHz}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  centerFreqHz: Number(e.target.value),
                }))
              }
              className="w-full accent-amber-400 cursor-pointer"
            />
            <div className="flex justify-between font-mono text-[10px] text-slate-500">
              <span>500 Hz</span>
              <span>50 kHz</span>
            </div>
          </div>

          {/* Span */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="sa-span"
                className="text-xs font-bold uppercase tracking-wider text-slate-300"
              >
                Frequency Span
              </label>
              <span className="font-mono text-xs font-semibold text-[#38BDF8] tabular-nums">
                {formatSpanLabel(settings.spanHz)}
              </span>
            </div>
            <input
              id="sa-span"
              type="range"
              min={0}
              max={SPECTRUM_SPAN_STEPS.length - 1}
              step={1}
              value={spanIndex}
              onChange={(e) => {
                const idx = Number(e.target.value);
                onChange((prev) => ({
                  ...prev,
                  spanHz: SPECTRUM_SPAN_STEPS[idx] ?? prev.spanHz,
                }));
              }}
              className="w-full accent-[#38BDF8] cursor-pointer"
            />
            <div className="flex justify-between font-mono text-[10px] text-slate-500">
              <span>1 kHz</span>
              <span>100 kHz</span>
            </div>
          </div>

          {/* Peak Hold Toggle */}
          <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#0D1C36] px-3.5 py-2.5">
            <div>
              <div className="text-xs font-semibold text-white">Peak Hold Envelope</div>
              <div className="text-[10px] text-slate-400">Tracks max level across sweeps</div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.peakHold}
              onClick={() => onChange((prev) => ({ ...prev, peakHold: !prev.peakHold }))}
              className={`relative h-6 w-11 rounded-full transition-colors cursor-pointer ${
                settings.peakHold ? 'bg-[#4A7EB8]' : 'bg-slate-700'
              }`}
            >
              <span
                className={`absolute top-1 left-1 h-4 w-4 rounded-full bg-white transition-transform ${
                  settings.peakHold ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Simulated Peaks List */}
          <div className="space-y-2 border-t border-white/10 pt-3">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
              Detected Peaks in Window
            </div>
            {peakSummary.detectedPeaks.length === 0 ? (
              <p className="text-[11px] text-slate-500">
                No prominent simulated peaks in this window. Adjust Centre Frequency or widen Span.
              </p>
            ) : (
              <div className="space-y-1.5">
                {peakSummary.detectedPeaks.map((p, idx) => (
                  <div
                    key={`${p.label}-${idx}`}
                    className="flex items-center justify-between rounded-lg border border-white/10 bg-[#0A1830] px-3 py-1.5 font-mono text-[11px]"
                  >
                    <span className="text-sky-300 font-semibold">{p.label}</span>
                    <span className="text-slate-200">{formatFrequency(p.frequencyHz)}</span>
                    <span className="text-amber-300">{p.powerDbm.toFixed(1)} dBm</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
