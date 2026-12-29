'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import {
  Play,
  Square,
  Wand2,
  RotateCcw,
  Activity,
  Download,
  Zap,
  Crosshair,
} from 'lucide-react';
import {
  DEFAULT_OSCILLOSCOPE_SETTINGS,
  GRID_DIVS_X,
  GRID_DIVS_Y,
  calculateAutoSet,
  calculateMeasurements,
  clamp,
  formatFrequency,
  formatTime,
  formatTimePerDiv,
  formatVoltage,
  formatVoltsPerDiv,
  type OscilloscopeSettings,
} from '@/lib/virtual-lab/signalEngine';
import {
  DEFAULT_DUAL_CURSORS,
  drawOscilloscopeCanvas,
  getEffectiveTrigger,
  type CursorPoint,
  type DualCursors,
} from './instruments/oscilloscope/oscilloscopeDraw';
import { OscilloscopeControls } from './instruments/oscilloscope/OscilloscopeControls';

interface VirtualOscilloscopeProps {
  settings: OscilloscopeSettings;
  onChange: React.Dispatch<React.SetStateAction<OscilloscopeSettings>>;
  onPullFromGenerator: () => void;
  generatorActive: boolean;
}

export function VirtualOscilloscope({
  settings,
  onChange,
  onPullFromGenerator,
  generatorActive,
}: VirtualOscilloscopeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const settingsRef = useRef(settings);
  const phaseRef = useRef(0);
  const cursorRef = useRef<CursorPoint | null>(null);
  const draggingTrigRef = useRef(false);
  const [dualCursors, setDualCursors] = useState<DualCursors>(DEFAULT_DUAL_CURSORS);
  const dualCursorsRef = useRef(dualCursors);
  const prefersReduced = useReducedMotion();

  const triggerStatus = useMemo(() => getEffectiveTrigger(settings).triggered, [settings]);

  useEffect(() => {
    settingsRef.current = settings;
    dualCursorsRef.current = dualCursors;
    if (canvasRef.current) {
      drawOscilloscopeCanvas(
        canvasRef.current,
        settings,
        phaseRef.current,
        cursorRef.current,
        dualCursors
      );
    }
  }, [settings, dualCursors]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrapper = wrapperRef.current;
    if (!canvas || !wrapper) return;

    let rafId = 0;
    let lastTime = performance.now();
    let isVisible = true;
    let isIntersecting = true;

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const cur = settingsRef.current;
      if (cur.running && !prefersReduced && isVisible && isIntersecting) {
        phaseRef.current += dt * cur.timePerDivSec * 1.6;
        drawOscilloscopeCanvas(
          canvas,
          cur,
          phaseRef.current,
          cursorRef.current,
          dualCursorsRef.current
        );
        rafId = window.requestAnimationFrame(renderFrame);
      } else {
        rafId = 0;
      }
    };

    const startLoop = () => {
      if (
        rafId ||
        !settingsRef.current.running ||
        prefersReduced ||
        !isVisible ||
        !isIntersecting
      ) {
        drawOscilloscopeCanvas(
          canvas,
          settingsRef.current,
          phaseRef.current,
          cursorRef.current,
          dualCursorsRef.current
        );
        return;
      }
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(renderFrame);
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const resizeObserver = new ResizeObserver(() => {
      drawOscilloscopeCanvas(
        canvas,
        settingsRef.current,
        phaseRef.current,
        cursorRef.current,
        dualCursorsRef.current
      );
    });
    resizeObserver.observe(canvas);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isIntersecting = entries[0]?.isIntersecting ?? true;
        if (isIntersecting) startLoop();
        else stopLoop();
      },
      { threshold: 0.05 }
    );
    intersectionObserver.observe(wrapper);

    const handleVisibility = () => {
      isVisible = !document.hidden;
      if (isVisible) startLoop();
      else stopLoop();
    };
    document.addEventListener('visibilitychange', handleVisibility);

    drawOscilloscopeCanvas(
      canvas,
      settingsRef.current,
      phaseRef.current,
      cursorRef.current,
      dualCursorsRef.current
    );
    startLoop();

    return () => {
      stopLoop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [settings.running, prefersReduced]);

  const measurements = useMemo(
    () =>
      calculateMeasurements(
        settings.waveform,
        settings.frequencyHz,
        settings.amplitudeVp,
        settings.offsetV,
        settings.coupling,
        settings.dutyCycle
      ),
    [
      settings.waveform,
      settings.frequencyHz,
      settings.amplitudeVp,
      settings.offsetV,
      settings.coupling,
      settings.dutyCycle,
    ]
  );

  const ch2Measurements = useMemo(
    () =>
      calculateMeasurements(
        settings.ch2Waveform,
        settings.ch2FrequencyHz,
        settings.ch2AmplitudeVp,
        settings.ch2OffsetV,
        settings.ch2Coupling,
        settings.ch2DutyCycle
      ),
    [
      settings.ch2Waveform,
      settings.ch2FrequencyHz,
      settings.ch2AmplitudeVp,
      settings.ch2OffsetV,
      settings.ch2Coupling,
      settings.ch2DutyCycle,
    ]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const pad = 10;
    const plotH = Math.max(1, rect.height - pad * 2);
    const localX = e.clientX - rect.left;
    const localY = e.clientY - rect.top;
    const midY = pad + plotH / 2;
    const trigIsCh2 = settings.triggerSource === 'ch2' && settings.ch2Enabled;
    const vDiv = trigIsCh2 ? settings.ch2VoltsPerDiv : settings.voltsPerDiv;
    const pxPerVolt = plotH / (GRID_DIVS_Y * vDiv);
    const trigY = clamp(midY - settings.triggerLevelV * pxPerVolt, pad, pad + plotH);

    // Grab the trigger tag/line when clicking near its vertical position or right edge
    if (Math.abs(localY - trigY) <= 18 || localX >= rect.width - 36) {
      draggingTrigRef.current = true;
      canvas.setPointerCapture(e.pointerId);
      const normY = clamp((localY - pad) / plotH, 0, 1);
      const nextTrigV = clamp(Number(((0.5 - normY) * GRID_DIVS_Y * vDiv).toFixed(1)), -10, 10);
      onChange((prev) => ({ ...prev, triggerLevelV: nextTrigV }));
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (draggingTrigRef.current && canvasRef.current) {
      try {
        canvasRef.current.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore
      }
      draggingTrigRef.current = false;
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const pad = 10;
    const plotW = Math.max(1, rect.width - pad * 2);
    const plotH = Math.max(1, rect.height - pad * 2);
    const normX = clamp((e.clientX - rect.left - pad) / plotW, 0, 1);
    const normY = clamp((e.clientY - rect.top - pad) / plotH, 0, 1);

    if (draggingTrigRef.current) {
      const trigIsCh2 = settings.triggerSource === 'ch2' && settings.ch2Enabled;
      const vDiv = trigIsCh2 ? settings.ch2VoltsPerDiv : settings.voltsPerDiv;
      const nextTrigV = clamp(Number(((0.5 - normY) * GRID_DIVS_Y * vDiv).toFixed(1)), -10, 10);
      onChange((prev) => ({ ...prev, triggerLevelV: nextTrigV }));
      return;
    }

    cursorRef.current = {
      active: true,
      normX,
      normY,
      timeSec: normX * GRID_DIVS_X * settings.timePerDivSec,
      voltageV: (0.5 - normY) * GRID_DIVS_Y * settings.voltsPerDiv,
    };
    drawOscilloscopeCanvas(
      canvas,
      settingsRef.current,
      phaseRef.current,
      cursorRef.current,
      dualCursorsRef.current
    );
  };

  const handlePointerLeave = () => {
    draggingTrigRef.current = false;
    cursorRef.current = null;
    if (canvasRef.current) {
      drawOscilloscopeCanvas(
        canvasRef.current,
        settingsRef.current,
        phaseRef.current,
        null,
        dualCursorsRef.current
      );
    }
  };

  const handleSingleShot = () => {
    phaseRef.current = 0;
    onChange((prev) => ({ ...prev, triggerMode: 'single', running: false }));
  };

  const handleAutoSet = () => {
    onChange((prev) => ({
      ...prev,
      ...calculateAutoSet(
        prev.frequencyHz,
        prev.amplitudeVp,
        prev.coupling === 'AC' ? 0 : prev.offsetV
      ),
      triggerLevelV: prev.coupling === 'AC' ? 0 : Number(prev.offsetV.toFixed(1)),
      triggerMode: 'auto',
      triggerSource: 'ch1',
    }));
  };

  const handleReset = () => {
    phaseRef.current = 0;
    cursorRef.current = null;
    setDualCursors(DEFAULT_DUAL_CURSORS);
    onChange({ ...DEFAULT_OSCILLOSCOPE_SETTINGS });
  };

  return (
    <div
      ref={wrapperRef}
      className="rounded-3xl border border-[#1E3A5F] bg-[#061022] text-white shadow-2xl shadow-slate-950/25 overflow-hidden"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#0A1830] px-4 sm:px-6 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#4A7EB8]/20 border border-[#4A7EB8]/40 text-[#38BDF8]">
            <Activity className="h-4 w-4" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs sm:text-sm font-bold tracking-wider uppercase text-white">
                SRT-DSO Dual-Channel Oscilloscope
              </span>
              <span className="rounded-full border border-sky-400/30 bg-sky-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-sky-300">
                Simulated
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              CH1 &amp; CH2 · AC/DC/GND · Auto/Normal/Single Trigger · Dual ΔT / ΔV Cursors
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10.5px] font-semibold uppercase tracking-wider ${
              !settings.running
                ? 'border-amber-400/35 bg-amber-500/15 text-amber-300'
                : triggerStatus
                ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300'
                : 'border-rose-400/35 bg-rose-500/15 text-rose-300'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                !settings.running
                  ? 'bg-amber-400'
                  : triggerStatus
                  ? 'bg-emerald-400 animate-pulse'
                  : 'bg-rose-400'
              }`}
            />
            {!settings.running
              ? settings.triggerMode === 'single'
                ? 'SINGLE'
                : 'STOP'
              : triggerStatus
              ? "TRIG'D"
              : 'UNTRIG'}
          </span>

          <button
            type="button"
            onClick={() =>
              onChange((prev) => ({
                ...prev,
                running: true,
                triggerMode: prev.triggerMode === 'single' ? 'auto' : prev.triggerMode,
              }))
            }
            aria-pressed={settings.running}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              settings.running
                ? 'bg-emerald-600 text-white'
                : 'border border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'
            }`}
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            <span>Run</span>
          </button>

          <button
            type="button"
            onClick={() => onChange((prev) => ({ ...prev, running: false }))}
            aria-pressed={!settings.running && settings.triggerMode !== 'single'}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              !settings.running && settings.triggerMode !== 'single'
                ? 'bg-amber-600 text-white'
                : 'border border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'
            }`}
          >
            <Square className="h-3 w-3 fill-current" />
            <span>Stop</span>
          </button>

          <button
            type="button"
            onClick={handleSingleShot}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/40 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-200 transition-colors hover:bg-amber-500/25 cursor-pointer"
          >
            <Zap className="h-3.5 w-3.5" />
            <span>Single</span>
          </button>

          <button
            type="button"
            onClick={() => onChange((prev) => ({ ...prev, cursorsEnabled: !prev.cursorsEnabled }))}
            aria-pressed={settings.cursorsEnabled}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              settings.cursorsEnabled
                ? 'border-blue-400 bg-blue-500/25 text-blue-100'
                : 'border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            <Crosshair className="h-3.5 w-3.5" />
            <span>Cursors</span>
          </button>

          <button
            type="button"
            onClick={handleAutoSet}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#4A7EB8]/50 bg-[#4A7EB8]/20 px-3 py-1.5 text-xs font-semibold text-sky-200 transition-colors hover:bg-[#4A7EB8]/35 cursor-pointer"
          >
            <Wand2 className="h-3.5 w-3.5" />
            <span>Auto Set</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-300 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-8 p-4 sm:p-5 flex flex-col gap-3 border-b lg:border-b-0 lg:border-r border-white/10">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-300 px-1">
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#38BDF8]">
                <span className="h-2 w-2 rounded-xs bg-[#38BDF8]" />
                CH1 {settings.coupling} · {formatVoltsPerDiv(settings.voltsPerDiv)}
              </span>
              {settings.ch2Enabled && (
                <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-300">
                  <span className="h-2 w-2 rounded-xs bg-emerald-400" />
                  CH2 {settings.ch2Coupling} · {formatVoltsPerDiv(settings.ch2VoltsPerDiv)} · {settings.ch2PhaseDeg}°
                </span>
              )}
              <span className="text-slate-500">|</span>
              <span>TIME {formatTimePerDiv(settings.timePerDivSec)}</span>
              <span className="hidden sm:inline text-amber-300">
                TRIG {settings.triggerSource.toUpperCase()} {settings.triggerMode.toUpperCase()}{' '}
                {settings.triggerSlope === 'rising' ? '↑' : '↓'}{' '}
                {settings.triggerLevelV >= 0 ? '+' : ''}
                {settings.triggerLevelV.toFixed(1)}V
              </span>
            </div>

            <button
              type="button"
              onClick={onPullFromGenerator}
              className="inline-flex items-center gap-1 rounded-md border border-emerald-400/35 bg-emerald-500/10 px-2 py-0.5 text-[10.5px] font-semibold text-emerald-300 hover:bg-emerald-500/20 transition-colors cursor-pointer"
            >
              <Download className="h-3 w-3" />
              <span>Pull from Gen ({generatorActive ? 'ON' : 'OFF'})</span>
            </button>
          </div>

          <div className="relative w-full aspect-[16/10] sm:aspect-[16/9] rounded-xl overflow-hidden border border-[#2A4A72] bg-[#020813] shadow-inner cursor-crosshair">
            <canvas
              ref={canvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerLeave}
              role="img"
              aria-label={`Simulated dual-channel oscilloscope displaying CH1 ${settings.waveform} at ${formatFrequency(
                settings.frequencyHz
              )}`}
              className="block h-full w-full touch-none"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <ReadoutTile label="CH1 Freq" value={formatFrequency(measurements.frequencyHz)} accent="sky" />
            <ReadoutTile label="CH1 Vp" value={formatVoltage(measurements.amplitudeVp)} accent="sky" />
            <ReadoutTile label="CH1 Period" value={formatTime(measurements.periodSec)} accent="white" />
            <ReadoutTile label="CH1 Vpp" value={formatVoltage(measurements.vpp)} accent="amber" />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400 px-1">
            <div className="flex flex-wrap gap-x-4 gap-y-1">
              <span>
                Vrms: <strong className="text-slate-200">{formatVoltage(measurements.vrms)}</strong>
              </span>
              <span>
                Vmax: <strong className="text-emerald-300">{formatVoltage(measurements.vmax)}</strong>
              </span>
              <span>
                Vmin: <strong className="text-rose-300">{formatVoltage(measurements.vmin)}</strong>
              </span>
              <span>
                Offset: <strong className="text-slate-200">{formatVoltage(measurements.offsetV)}</strong>
              </span>
            </div>
            {settings.ch2Enabled && (
              <div className="text-emerald-300">
                CH2: {formatFrequency(ch2Measurements.frequencyHz)} · {formatVoltage(ch2Measurements.vpp)}pp · Vrms {formatVoltage(ch2Measurements.vrms)}
              </div>
            )}
          </div>
        </div>

        <OscilloscopeControls
          settings={settings}
          onChange={onChange}
          dualCursors={dualCursors}
          onCursorsChange={setDualCursors}
        />
      </div>
    </div>
  );
}

function ReadoutTile({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent: 'sky' | 'amber' | 'white';
}) {
  const valueClass =
    accent === 'sky' ? 'text-[#38BDF8]' : accent === 'amber' ? 'text-amber-300' : 'text-white';

  return (
    <div className="rounded-xl border border-white/10 bg-[#0A1830] px-3 py-2.5">
      <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
        {label}
      </div>
      <div className={`mt-0.5 font-mono text-sm sm:text-base font-bold tabular-nums ${valueClass}`}>
        {value}
      </div>
    </div>
  );
}
