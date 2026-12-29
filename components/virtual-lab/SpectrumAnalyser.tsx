'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Play, Square, Crosshair, Radio, RotateCcw } from 'lucide-react';
import {
  DEFAULT_SPECTRUM_SETTINGS,
  SPECTRUM_REF_LEVEL_STEPS,
  SPECTRUM_SPAN_STEPS,
  clamp,
  formatFrequency,
  formatSpanLabel,
  generateSpectrumTrace,
  type FftWindowType,
  type SpectrumPeak,
  type SpectrumRbw,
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
  sourceDutyCycle: number;
}

const SOURCE_MODES: { id: SpectrumSourceMode; label: string }[] = [
  { id: 'synced', label: 'Signal Gen' },
  { id: 'oscilloscope', label: 'Oscilloscope' },
  { id: 'single-tone', label: 'Single Carrier' },
  { id: 'multi-tone', label: 'Multi-Tone' },
  { id: 'modulated', label: 'AM Sidebands' },
];

interface PeakSummary {
  peakFrequencyHz: number;
  peakPowerDbm: number;
  detectedPeaks: SpectrumPeak[];
}

interface HoverCursor {
  normX: number;
  freqHz: number;
  powerDbm: number;
}

function drawSpectrumCanvas(
  canvas: HTMLCanvasElement,
  settings: SpectrumSettings,
  sourceWaveform: WaveformType,
  sourceFrequencyHz: number,
  sourceAmplitudeVp: number,
  sourceDutyCycle: number,
  phaseTick: number,
  peakHoldRef: React.MutableRefObject<Float32Array | null>,
  hoverRef: React.MutableRefObject<HoverCursor | null>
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

  ctx.fillStyle = '#020813';
  ctx.fillRect(0, 0, width, height);

  const numBins = 260;
  const trace = generateSpectrumTrace(
    settings,
    sourceWaveform,
    sourceFrequencyHz,
    sourceAmplitudeVp,
    numBins,
    phaseTick,
    sourceDutyCycle
  );

  // Peak hold array update (never reset on Hold toggle!)
  if (!peakHoldRef.current || peakHoldRef.current.length !== numBins) {
    peakHoldRef.current = new Float32Array(trace.bins);
  } else if (settings.peakHold && settings.running) {
    for (let i = 0; i < numBins; i++) {
      if (trace.bins[i] > peakHoldRef.current[i]) {
        peakHoldRef.current[i] = trace.bins[i];
      } else {
        peakHoldRef.current[i] = Math.max(
          trace.bins[i],
          peakHoldRef.current[i] - 0.1
        );
      }
    }
  }

  const dbRange = trace.maxDbm - trace.minDbm;
  const yForDbm = (dbm: number) =>
    padTop + ((trace.maxDbm - dbm) / dbRange) * plotH;
  const xForBin = (i: number) => padLeft + (i / (numBins - 1)) * plotW;

  // Grid lines
  const vDivs = 10;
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

  // Y-axis labels
  ctx.fillStyle = '#94A3B8';
  ctx.font = '10px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (let j = 0; j <= vDivs; j += 2) {
    const dbm = trace.maxDbm - (j / vDivs) * dbRange;
    const y = padTop + (plotH * j) / vDivs;
    ctx.fillText(`${Math.round(dbm)} dBm`, padLeft - 7, y);
  }

  // Adaptive X-axis labels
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

  ctx.save();
  ctx.beginPath();
  ctx.rect(padLeft, padTop, plotW, plotH);
  ctx.clip();

  // Peak hold trace
  if (settings.peakHold && peakHoldRef.current) {
    ctx.beginPath();
    for (let i = 0; i < numBins; i++) {
      const x = xForBin(i);
      const y = yForDbm(peakHoldRef.current[i]);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = 'rgba(96, 165, 250, 0.5)';
    ctx.lineWidth = 1.25;
    ctx.stroke();
  }

  // Area fill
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

  // Live trace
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

  // M1 Peak marker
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
  const labelX = clamp(pkX - tw / 2, padLeft + 4, padLeft + plotW - tw - 4);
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

  // Interactive hover crosshair
  const hover = hoverRef.current;
  if (hover) {
    const binIdx = Math.round(clamp(hover.normX, 0, 1) * (numBins - 1));
    const hx = xForBin(binIdx);
    const hPower = trace.bins[binIdx];
    const hFreq = trace.freqs[binIdx];
    const hy = yForDbm(hPower);
    hoverRef.current = { normX: hover.normX, freqHz: hFreq, powerDbm: hPower };

    ctx.save();
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.45)';
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(hx, padTop);
    ctx.lineTo(hx, padTop + plotH);
    ctx.moveTo(padLeft, hy);
    ctx.lineTo(padLeft + plotW, hy);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(hx, hy, 3, 0, Math.PI * 2);
    ctx.fill();

    const hText = `${formatFrequency(hFreq)} · ${hPower.toFixed(1)} dBm`;
    ctx.font = 'bold 10px ui-monospace, SFMono-Regular, Menlo, monospace';
    const hw = ctx.measureText(hText).width + 10;
    const hlx = clamp(hx + 8, padLeft + 4, padLeft + plotW - hw - 4);
    const hly = clamp(hy + 8, padTop + 4, padTop + plotH - 20);
    ctx.fillStyle = 'rgba(2, 8, 19, 0.9)';
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.7)';
    ctx.fillRect(hlx, hly, hw, 17);
    ctx.strokeRect(hlx, hly, hw, 17);
    ctx.fillStyle = '#FEF3C7';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(hText, hlx + 5, hly + 9);
  }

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
  sourceDutyCycle,
}: SpectrumAnalyserProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const peakHoldRef = useRef<Float32Array | null>(null);
  const hoverRef = useRef<HoverCursor | null>(null);
  const tickRef = useRef(0);
  const prefersReduced = useReducedMotion();

  const [peakSummary, setPeakSummary] = useState<PeakSummary>({
    peakFrequencyHz: sourceFrequencyHz,
    peakPowerDbm: -12,
    detectedPeaks: [],
  });

  // Only reset peak hold when window/RBW/source parameters actually change (NOT on Sweep/Hold toggle!)
  const peakResetKey = [
    settings.sourceMode,
    settings.centerFreqHz,
    settings.spanHz,
    settings.refLevelDbm,
    settings.rbw,
    settings.windowType,
    settings.analysisMode,
    sourceWaveform,
    sourceFrequencyHz,
    sourceAmplitudeVp,
    sourceDutyCycle,
  ].join('|');

  useEffect(() => {
    peakHoldRef.current = null;
  }, [peakResetKey]);

  // Redraw immediately on any setting change
  useEffect(() => {
    if (canvasRef.current) {
      const next = drawSpectrumCanvas(
        canvasRef.current,
        settings,
        sourceWaveform,
        sourceFrequencyHz,
        sourceAmplitudeVp,
        sourceDutyCycle,
        tickRef.current,
        peakHoldRef,
        hoverRef
      );
      setPeakSummary(next);
    }
  }, [
    settings,
    sourceWaveform,
    sourceFrequencyHz,
    sourceAmplitudeVp,
    sourceDutyCycle,
  ]);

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
          sourceDutyCycle,
          tickRef.current,
          peakHoldRef,
          hoverRef
        );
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
        sourceDutyCycle,
        tickRef.current,
        peakHoldRef,
        hoverRef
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
  }, [
    settings,
    sourceWaveform,
    sourceFrequencyHz,
    sourceAmplitudeVp,
    sourceDutyCycle,
    prefersReduced,
  ]);

  const spanIndex = Math.max(
    0,
    SPECTRUM_SPAN_STEPS.findIndex((s) => s === settings.spanHz)
  );

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const padLeft = 52;
    const padRight = 18;
    const plotW = Math.max(1, rect.width - padLeft - padRight);
    const normX = clamp((e.clientX - rect.left - padLeft) / plotW, 0, 1);
    hoverRef.current = { normX, freqHz: settings.centerFreqHz, powerDbm: -80 };
    drawSpectrumCanvas(
      canvas,
      settings,
      sourceWaveform,
      sourceFrequencyHz,
      sourceAmplitudeVp,
      sourceDutyCycle,
      tickRef.current,
      peakHoldRef,
      hoverRef
    );
  };

  const handlePointerLeave = () => {
    hoverRef.current = null;
    if (canvasRef.current) {
      drawSpectrumCanvas(
        canvasRef.current,
        settings,
        sourceWaveform,
        sourceFrequencyHz,
        sourceAmplitudeVp,
        sourceDutyCycle,
        tickRef.current,
        peakHoldRef,
        hoverRef
      );
    }
  };

  const handleCenterOnFreq = (freqHz: number) => {
    onChange((prev) => ({
      ...prev,
      centerFreqHz: clamp(Math.round(freqHz / 100) * 100, 500, 50000),
    }));
  };

  const isSyncedMode =
    settings.sourceMode === 'synced' || settings.sourceMode === 'oscilloscope';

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
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs sm:text-sm font-bold tracking-wider uppercase text-white">
                SRT-SA Simulated Spectrum Analyser
              </span>
              <span className="rounded-full border border-amber-400/30 bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-200">
                Simulated
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              {settings.analysisMode === 'fft'
                ? `Radix-2 FFT · ${settings.windowType.toUpperCase()} Window · Live Harmonic Analysis`
                : 'Analytical Fourier Synthesis · RBW & Ref Level'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onChange((prev) => ({ ...prev, running: true }))}
            aria-pressed={settings.running}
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
            onClick={() => handleCenterOnFreq(peakSummary.peakFrequencyHz)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#4A7EB8]/50 bg-[#4A7EB8]/20 px-3 py-1.5 text-xs font-semibold text-sky-200 transition-colors hover:bg-[#4A7EB8]/35 cursor-pointer"
          >
            <Crosshair className="h-3.5 w-3.5" />
            <span>Peak → Center</span>
          </button>

          <button
            type="button"
            onClick={() => {
              peakHoldRef.current = null;
              hoverRef.current = null;
              onChange({ ...DEFAULT_SPECTRUM_SETTINGS });
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-300 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left Canvas */}
        <div className="lg:col-span-8 p-4 sm:p-5 flex flex-col gap-3 border-b lg:border-b-0 lg:border-r border-white/10">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-300 px-1">
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
              <span className="text-amber-300 font-semibold">
                CF {formatFrequency(settings.centerFreqHz)}
              </span>
              <span className="text-slate-500">|</span>
              <span>SPAN {formatSpanLabel(settings.spanHz)}</span>
              <span className="text-slate-500 hidden sm:inline">|</span>
              <span className="hidden sm:inline">
                REF {settings.refLevelDbm} dBm · RBW {settings.rbw.toUpperCase()}
              </span>
            </div>
            <span className="text-sky-300 inline-flex items-center gap-2">
              {settings.analysisMode === 'fft' && (
                <span className="text-slate-400">
                  N={settings.rbw === 'narrow' ? 2048 : settings.rbw === 'wide' ? 512 : 1024}
                </span>
              )}
              <span>{settings.peakHold ? 'PK HOLD ON' : 'LIVE TRACE'}</span>
              {settings.peakHold && (
                <button
                  type="button"
                  onClick={() => {
                    peakHoldRef.current = null;
                    if (canvasRef.current) {
                      drawSpectrumCanvas(
                        canvasRef.current,
                        settings,
                        sourceWaveform,
                        sourceFrequencyHz,
                        sourceAmplitudeVp,
                        sourceDutyCycle,
                        tickRef.current,
                        peakHoldRef,
                        hoverRef
                      );
                    }
                  }}
                  className="rounded border border-sky-400/35 bg-sky-500/10 px-1.5 py-0.5 text-[9.5px] font-semibold text-sky-200 hover:bg-sky-500/20 cursor-pointer"
                >
                  Clear
                </button>
              )}
            </span>
          </div>

          <div className="relative w-full aspect-[16/10] sm:aspect-[16/9] rounded-xl overflow-hidden border border-[#2A4A72] bg-[#020813] cursor-crosshair">
            <canvas
              ref={canvasRef}
              onPointerMove={handlePointerMove}
              onPointerLeave={handlePointerLeave}
              role="img"
              aria-label={`Simulated spectrum analyser centered at ${formatFrequency(
                settings.centerFreqHz
              )} with span ${formatSpanLabel(settings.spanHz)}. Peak detected near ${formatFrequency(
                peakSummary.peakFrequencyHz
              )}.`}
              className="block h-full w-full touch-none"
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

        {/* Right Controls */}
        <div className="lg:col-span-4 bg-[#081326] p-4 sm:p-5 space-y-4">
          {/* Source Profile */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Input Source
            </label>
            <div role="group" aria-label="Spectrum input profile" className="grid grid-cols-2 gap-1.5">
              {SOURCE_MODES.map((m) => {
                const isActive = settings.sourceMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onChange((prev) => ({ ...prev, sourceMode: m.id }))}
                    aria-pressed={isActive}
                    className={`rounded-xl border px-2.5 py-1.5 text-[11.5px] font-semibold transition-all cursor-pointer ${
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
              {isSyncedMode
                ? sourceAmplitudeVp <= 0.0001
                  ? 'Signal source output is STOPPED (0 V). Displaying simulated noise floor only.'
                  : `Mirroring ${
                      settings.sourceMode === 'oscilloscope' ? 'Oscilloscope' : 'Signal Generator'
                    }: ${sourceWaveform.toUpperCase()}${
                      sourceWaveform === 'square' ? ` (${sourceDutyCycle}%)` : ''
                    } at ${formatFrequency(sourceFrequencyHz)} (30 dB sim. atten.).`
                : 'Showing a simulated synthetic RF-style test tone profile.'}
            </p>
          </div>

          {/* Centre Frequency */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="sa-center" className="text-xs font-bold uppercase tracking-wider text-slate-300">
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
                onChange((prev) => ({ ...prev, centerFreqHz: Number(e.target.value) }))
              }
              className="w-full accent-amber-400 cursor-pointer"
            />
          </div>

          {/* Span */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="sa-span" className="text-xs font-bold uppercase tracking-wider text-slate-300">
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
          </div>

          {/* RBW & Reference Level */}
          <div className="grid grid-cols-2 gap-3 border-t border-white/10 pt-3">
            <div className="space-y-1.5">
              <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-300 block">
                Analysis Engine
              </span>
              <div className="flex gap-1">
                {(['fft', 'analytical'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    aria-pressed={settings.analysisMode === m}
                    onClick={() => onChange((prev) => ({ ...prev, analysisMode: m }))}
                    className={`flex-1 rounded py-1 font-mono text-[9.5px] font-bold uppercase transition-colors cursor-pointer ${
                      settings.analysisMode === m
                        ? 'bg-emerald-400 text-[#040D1E]'
                        : 'border border-white/15 bg-[#0D1C36] text-slate-400 hover:text-white'
                    }`}
                  >
                    {m === 'fft' ? 'FFT' : 'Exact'}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-300 block">
                FFT Window
              </span>
              <div className="flex gap-1">
                {(['hann', 'blackman', 'rect'] as FftWindowType[]).map((w) => (
                  <button
                    key={w}
                    type="button"
                    disabled={settings.analysisMode !== 'fft'}
                    aria-pressed={settings.windowType === w}
                    onClick={() => onChange((prev) => ({ ...prev, windowType: w }))}
                    className={`flex-1 rounded py-1 font-mono text-[9px] font-bold uppercase transition-colors cursor-pointer disabled:opacity-40 ${
                      settings.windowType === w
                        ? 'bg-[#38BDF8] text-[#040D1E]'
                        : 'border border-white/15 bg-[#0D1C36] text-slate-400 hover:text-white'
                    }`}
                  >
                    {w === 'blackman' ? 'Blk' : w}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-300 block">
                RBW
              </span>
              <div className="flex gap-1">
                {(['narrow', 'medium', 'wide'] as SpectrumRbw[]).map((rbw) => (
                  <button
                    key={rbw}
                    type="button"
                    aria-pressed={settings.rbw === rbw}
                    onClick={() => onChange((prev) => ({ ...prev, rbw }))}
                    className={`flex-1 rounded py-1 font-mono text-[10px] font-bold uppercase transition-colors cursor-pointer ${
                      settings.rbw === rbw
                        ? 'bg-[#38BDF8] text-[#040D1E]'
                        : 'border border-white/15 bg-[#0D1C36] text-slate-400 hover:text-white'
                    }`}
                  >
                    {rbw[0]}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-300 block">
                Ref Level
              </span>
              <div className="flex gap-1">
                {SPECTRUM_REF_LEVEL_STEPS.map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    aria-pressed={settings.refLevelDbm === lvl}
                    onClick={() => onChange((prev) => ({ ...prev, refLevelDbm: lvl }))}
                    className={`flex-1 rounded py-1 font-mono text-[9.5px] font-bold transition-colors cursor-pointer ${
                      settings.refLevelDbm === lvl
                        ? 'bg-amber-400 text-[#040D1E]'
                        : 'border border-white/15 bg-[#0D1C36] text-slate-400 hover:text-white'
                    }`}
                  >
                    {lvl > 0 ? `+${lvl}` : lvl}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Peak Hold Toggle */}
          <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#0D1C36] px-3.5 py-2">
            <div>
              <div className="text-xs font-semibold text-white">Peak Hold Envelope</div>
              <div className="text-[10px] text-slate-400">Preserved when sweep is held</div>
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

          {/* Clickable Peaks List */}
          <div className="space-y-1.5 border-t border-white/10 pt-3">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
              Detected Peaks (Click to Center)
            </div>
            {peakSummary.detectedPeaks.length === 0 ? (
              <p className="text-[11px] text-slate-500">
                No prominent simulated peaks in this window. Adjust Centre Frequency or widen Span.
              </p>
            ) : (
              <div className="space-y-1">
                {peakSummary.detectedPeaks.map((p, idx) => (
                  <button
                    key={`${p.label}-${idx}`}
                    type="button"
                    onClick={() => handleCenterOnFreq(p.frequencyHz)}
                    className="flex w-full items-center justify-between rounded-lg border border-white/10 bg-[#0A1830] px-3 py-1.5 font-mono text-[11px] hover:border-[#38BDF8]/60 hover:bg-[#0F2447] transition-colors cursor-pointer"
                  >
                    <span className="text-sky-300 font-semibold">{p.label}</span>
                    <span className="text-slate-200">{formatFrequency(p.frequencyHz)}</span>
                    <span className="text-amber-300">{p.powerDbm.toFixed(1)} dBm</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
