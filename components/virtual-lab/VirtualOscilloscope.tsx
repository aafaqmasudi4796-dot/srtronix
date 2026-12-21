'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Play,
  Square,
  Wand2,
  RotateCcw,
  Activity,
  Download,
  Zap,
} from 'lucide-react';
import {
  DEFAULT_OSCILLOSCOPE_SETTINGS,
  GRID_DIVS_X,
  GRID_DIVS_Y,
  TIME_DIV_STEPS,
  VOLT_DIV_STEPS,
  WAVEFORM_OPTIONS,
  calculateAutoSet,
  calculateMeasurements,
  clamp,
  computeTriggerLock,
  formatFrequency,
  formatTime,
  formatTimePerDiv,
  formatVoltage,
  formatVoltsPerDiv,
  sampleCoupledVoltage,
  type CouplingMode,
  type OscilloscopeSettings,
  type TriggerSlope,
} from '@/lib/virtual-lab/signalEngine';

interface VirtualOscilloscopeProps {
  settings: OscilloscopeSettings;
  onChange: React.Dispatch<React.SetStateAction<OscilloscopeSettings>>;
  onPullFromGenerator: () => void;
  generatorActive: boolean;
}

interface CursorReadout {
  active: boolean;
  normX: number;
  normY: number;
  timeSec: number;
  voltageV: number;
}

function drawOscilloscopeCanvas(
  canvas: HTMLCanvasElement,
  settings: OscilloscopeSettings,
  freeRunPhaseSec: number,
  cursor: CursorReadout | null
): { triggered: boolean } {
  const ctx = canvas.getContext('2d');
  if (!ctx) return { triggered: false };

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (width === 0 || height === 0) return { triggered: false };

  const targetW = Math.round(width * dpr);
  const targetH = Math.round(height * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }

  ctx.save();
  ctx.scale(dpr, dpr);

  const padLeft = 10;
  const padRight = 10;
  const padTop = 10;
  const padBottom = 10;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const midY = padTop + plotH / 2;
  const midX = padLeft + plotW / 2;

  // Screen phosphor background
  const bgGrad = ctx.createRadialGradient(
    midX,
    midY,
    plotW * 0.05,
    midX,
    midY,
    plotW * 0.72
  );
  bgGrad.addColorStop(0, '#071A30');
  bgGrad.addColorStop(1, '#020813');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Graticule grid lines
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(74, 126, 184, 0.16)';
  ctx.beginPath();
  for (let i = 0; i <= GRID_DIVS_X; i++) {
    const x = padLeft + (plotW * i) / GRID_DIVS_X;
    ctx.moveTo(x, padTop);
    ctx.lineTo(x, padTop + plotH);
  }
  for (let j = 0; j <= GRID_DIVS_Y; j++) {
    const y = padTop + (plotH * j) / GRID_DIVS_Y;
    ctx.moveTo(padLeft, y);
    ctx.lineTo(padLeft + plotW, y);
  }
  ctx.stroke();

  // Center axes
  ctx.strokeStyle = 'rgba(125, 180, 235, 0.35)';
  ctx.beginPath();
  ctx.moveTo(padLeft, midY);
  ctx.lineTo(padLeft + plotW, midY);
  ctx.moveTo(midX, padTop);
  ctx.lineTo(midX, padTop + plotH);
  ctx.stroke();

  // Sub-division tick marks
  ctx.strokeStyle = 'rgba(148, 200, 255, 0.42)';
  ctx.beginPath();
  const subTicksX = GRID_DIVS_X * 5;
  for (let i = 0; i <= subTicksX; i++) {
    const x = padLeft + (plotW * i) / subTicksX;
    ctx.moveTo(x, midY - 3);
    ctx.lineTo(x, midY + 3);
  }
  const subTicksY = GRID_DIVS_Y * 5;
  for (let j = 0; j <= subTicksY; j++) {
    const y = padTop + (plotH * j) / subTicksY;
    ctx.moveTo(midX - 3, y);
    ctx.lineTo(midX + 3, y);
  }
  ctx.stroke();

  const pixelsPerVolt = plotH / (GRID_DIVS_Y * settings.voltsPerDiv);

  // Trigger lock calculation
  const trigger = computeTriggerLock(
    settings.waveform,
    settings.amplitudeVp,
    settings.offsetV,
    settings.triggerLevelV,
    settings.triggerSlope,
    settings.coupling,
    settings.dutyCycle
  );

  // Dashed amber trigger level line & right-edge marker
  const trigY = clamp(
    midY - settings.triggerLevelV * pixelsPerVolt,
    padTop,
    padTop + plotH
  );
  ctx.save();
  ctx.strokeStyle = trigger.triggered
    ? 'rgba(245, 158, 11, 0.42)'
    : 'rgba(244, 63, 94, 0.35)';
  ctx.lineWidth = 1;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(padLeft, trigY);
  ctx.lineTo(padLeft + plotW, trigY);
  ctx.stroke();
  ctx.restore();

  // Trigger marker arrow
  ctx.fillStyle = trigger.triggered ? '#F59E0B' : '#F43F5E';
  ctx.beginPath();
  ctx.moveTo(padLeft + plotW, trigY - 4.5);
  ctx.lineTo(padLeft + plotW - 9, trigY - 4.5);
  ctx.lineTo(padLeft + plotW - 14, trigY);
  ctx.lineTo(padLeft + plotW - 9, trigY + 4.5);
  ctx.lineTo(padLeft + plotW, trigY + 4.5);
  ctx.closePath();
  ctx.fill();

  // GND reference marker on left edge
  ctx.fillStyle = '#38BDF8';
  ctx.beginPath();
  ctx.moveTo(padLeft, midY - 5);
  ctx.lineTo(padLeft + 10, midY - 5);
  ctx.lineTo(padLeft + 14, midY);
  ctx.lineTo(padLeft + 10, midY + 5);
  ctx.lineTo(padLeft, midY + 5);
  ctx.closePath();
  ctx.fill();

  // Border frame
  ctx.strokeStyle = 'rgba(74, 126, 184, 0.45)';
  ctx.lineWidth = 1;
  ctx.strokeRect(padLeft, padTop, plotW, plotH);

  // Clip waveform drawing inside graticule box
  ctx.save();
  ctx.beginPath();
  ctx.rect(padLeft, padTop, plotW, plotH);
  ctx.clip();

  const totalTimeSec = GRID_DIVS_X * settings.timePerDivSec;
  const sampleCount = Math.max(480, Math.min(1600, Math.round(plotW * 2.2)));
  const omega = 2 * Math.PI * settings.frequencyHz;

  // Center trigger horizontal point at mid-screen (5th division) when triggered;
  // gently drift horizontally when untriggered (just like a real scope!)
  const phaseShiftRad = trigger.triggered
    ? trigger.phaseAtZeroRad - omega * (totalTimeSec / 2)
    : omega * freeRunPhaseSec;

  const tracePoints = () => {
    ctx.beginPath();
    for (let i = 0; i <= sampleCount; i++) {
      const frac = i / sampleCount;
      const t = frac * totalTimeSec;
      const volts = sampleCoupledVoltage(
        settings.waveform,
        omega * t + phaseShiftRad,
        settings.amplitudeVp,
        settings.offsetV,
        settings.coupling,
        settings.dutyCycle
      );
      const x = padLeft + frac * plotW;
      const y = midY - volts * pixelsPerVolt;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
  };

  // Trigger horizontal point diamond when locked
  if (trigger.triggered && settings.coupling !== 'GND') {
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.moveTo(midX, trigY - 4);
    ctx.lineTo(midX + 4, trigY);
    ctx.lineTo(midX, trigY + 4);
    ctx.lineTo(midX - 4, trigY);
    ctx.closePath();
    ctx.fill();
  }

  // Soft outer phosphor glow
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
  ctx.lineWidth = 6.5;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  tracePoints();
  ctx.stroke();

  // Crisp primary trace
  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = 2.2;
  ctx.shadowColor = '#0EA5E9';
  ctx.shadowBlur = 10;
  tracePoints();
  ctx.stroke();

  // Highlight core
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#BAE6FD';
  ctx.lineWidth = 0.9;
  tracePoints();
  ctx.stroke();

  // Interactive hover cursor crosshair
  if (cursor && cursor.active) {
    const cx = padLeft + cursor.normX * plotW;
    const cy = padTop + cursor.normY * plotH;

    ctx.save();
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.45)';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(cx, padTop);
    ctx.lineTo(cx, padTop + plotH);
    ctx.moveTo(padLeft, cy);
    ctx.lineTo(padLeft + plotW, cy);
    ctx.stroke();
    ctx.restore();

    const text = `t=${formatTime(cursor.timeSec)}  V=${formatVoltage(cursor.voltageV)}`;
    ctx.font = 'bold 10.5px ui-monospace, SFMono-Regular, Menlo, monospace';
    const tw = ctx.measureText(text).width + 12;
    const lx = clamp(cx + 10, padLeft + 4, padLeft + plotW - tw - 4);
    const ly = clamp(cy - 24, padTop + 4, padTop + plotH - 22);
    ctx.fillStyle = 'rgba(6, 16, 34, 0.92)';
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)';
    ctx.fillRect(lx, ly, tw, 18);
    ctx.strokeRect(lx, ly, tw, 18);
    ctx.fillStyle = '#E0F2FE';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, lx + 6, ly + 9.5);
  }

  ctx.restore();
  ctx.restore();

  return { triggered: trigger.triggered };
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
  const cursorRef = useRef<CursorReadout | null>(null);
  const prefersReduced = useReducedMotion();

  const triggerStatus = useMemo(
    () =>
      computeTriggerLock(
        settings.waveform,
        settings.amplitudeVp,
        settings.offsetV,
        settings.triggerLevelV,
        settings.triggerSlope,
        settings.coupling,
        settings.dutyCycle
      ).triggered,
    [
      settings.waveform,
      settings.amplitudeVp,
      settings.offsetV,
      settings.triggerLevelV,
      settings.triggerSlope,
      settings.coupling,
      settings.dutyCycle,
    ]
  );

  // Instant redraw on any control change
  useEffect(() => {
    settingsRef.current = settings;
    if (canvasRef.current) {
      drawOscilloscopeCanvas(
        canvasRef.current,
        settings,
        phaseRef.current,
        cursorRef.current
      );
    }
  }, [settings]);

  // Smooth animation loop with clean teardown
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
        drawOscilloscopeCanvas(canvas, cur, phaseRef.current, cursorRef.current);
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
        drawOscilloscopeCanvas(canvas, settingsRef.current, phaseRef.current, cursorRef.current);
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
      drawOscilloscopeCanvas(canvas, settingsRef.current, phaseRef.current, cursorRef.current);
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

    drawOscilloscopeCanvas(canvas, settingsRef.current, phaseRef.current, cursorRef.current);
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

  const timeDivIndex = Math.max(
    0,
    TIME_DIV_STEPS.findIndex((s) => s === settings.timePerDivSec)
  );
  const voltDivIndex = Math.max(
    0,
    VOLT_DIV_STEPS.findIndex((s) => s === settings.voltsPerDiv)
  );

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const pad = 10;
    const plotW = Math.max(1, rect.width - pad * 2);
    const plotH = Math.max(1, rect.height - pad * 2);
    const normX = clamp((e.clientX - rect.left - pad) / plotW, 0, 1);
    const normY = clamp((e.clientY - rect.top - pad) / plotH, 0, 1);
    const totalTimeSec = GRID_DIVS_X * settings.timePerDivSec;
    const fullVertV = GRID_DIVS_Y * settings.voltsPerDiv;

    cursorRef.current = {
      active: true,
      normX,
      normY,
      timeSec: normX * totalTimeSec,
      voltageV: (0.5 - normY) * fullVertV,
    };
    drawOscilloscopeCanvas(canvas, settingsRef.current, phaseRef.current, cursorRef.current);
  };

  const handlePointerLeave = () => {
    cursorRef.current = null;
    if (canvasRef.current) {
      drawOscilloscopeCanvas(canvasRef.current, settingsRef.current, phaseRef.current, null);
    }
  };

  const handleSingleShot = () => {
    phaseRef.current = 0;
    onChange((prev) => ({ ...prev, running: false }));
  };

  const handleAutoSet = () => {
    onChange((prev) => ({
      ...prev,
      ...calculateAutoSet(prev.frequencyHz, prev.amplitudeVp, prev.coupling === 'AC' ? 0 : prev.offsetV),
      triggerLevelV: prev.coupling === 'AC' ? 0 : Number(prev.offsetV.toFixed(1)),
    }));
  };

  const handleReset = () => {
    phaseRef.current = 0;
    cursorRef.current = null;
    onChange({ ...DEFAULT_OSCILLOSCOPE_SETTINGS });
  };

  const [freqDraft, setFreqDraft] = useState<string | null>(null);
  const [ampDraft, setAmpDraft] = useState<string | null>(null);

  return (
    <div
      ref={wrapperRef}
      className="rounded-3xl border border-[#1E3A5F] bg-[#061022] text-white shadow-2xl shadow-slate-950/25 overflow-hidden"
    >
      {/* Instrument Bezel Top Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#0A1830] px-4 sm:px-6 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#4A7EB8]/20 border border-[#4A7EB8]/40 text-[#38BDF8]">
            <Activity className="h-4 w-4" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs sm:text-sm font-bold tracking-wider uppercase text-white">
                SRT-DSO Virtual Oscilloscope
              </span>
              <span className="rounded-full border border-sky-400/30 bg-sky-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-sky-300">
                Simulated
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              CH1 Time-Domain · AC/DC/GND · Trigger Lock · Hover for Cursor Measurements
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
            {!settings.running ? 'STOP' : triggerStatus ? "TRIG'D" : 'UNTRIG'}
          </span>

          <button
            type="button"
            onClick={() => onChange((prev) => ({ ...prev, running: true }))}
            aria-pressed={settings.running}
            aria-label="Run oscilloscope capture"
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
            aria-pressed={!settings.running}
            aria-label="Stop oscilloscope capture"
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              !settings.running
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
            aria-label="Capture single triggered waveform"
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/40 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-200 transition-colors hover:bg-amber-500/25 cursor-pointer"
          >
            <Zap className="h-3.5 w-3.5" />
            <span>Single</span>
          </button>

          <button
            type="button"
            onClick={handleAutoSet}
            aria-label="Auto set oscilloscope time, voltage, and trigger scales"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#4A7EB8]/50 bg-[#4A7EB8]/20 px-3 py-1.5 text-xs font-semibold text-sky-200 transition-colors hover:bg-[#4A7EB8]/35 cursor-pointer"
          >
            <Wand2 className="h-3.5 w-3.5" />
            <span>Auto Set</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset oscilloscope to default settings"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-300 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Screen + Readouts */}
        <div className="lg:col-span-8 p-4 sm:p-5 flex flex-col gap-3 border-b lg:border-b-0 lg:border-r border-white/10">
          {/* Screen HUD */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-300 px-1">
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#38BDF8]">
                <span className="h-2 w-2 rounded-xs bg-[#38BDF8]" />
                CH1 {settings.coupling} · {formatVoltsPerDiv(settings.voltsPerDiv)}
              </span>
              <span className="text-slate-500">|</span>
              <span>TIME {formatTimePerDiv(settings.timePerDivSec)}</span>
              <span className="text-slate-500 hidden sm:inline">|</span>
              <span className="hidden sm:inline text-amber-300">
                TRIG {settings.triggerSlope === 'rising' ? '↑' : '↓'}{' '}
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

          {/* Canvas Container */}
          <div className="relative w-full aspect-[16/10] sm:aspect-[16/9] rounded-xl overflow-hidden border border-[#2A4A72] bg-[#020813] shadow-inner cursor-crosshair">
            <canvas
              ref={canvasRef}
              onPointerMove={handlePointerMove}
              onPointerLeave={handlePointerLeave}
              role="img"
              aria-label={`Simulated oscilloscope displaying a ${settings.waveform} wave at ${formatFrequency(
                settings.frequencyHz
              )} and ${formatVoltage(settings.amplitudeVp)} peak amplitude`}
              className="block h-full w-full touch-none"
            />
          </div>

          {/* Primary Readout Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <ReadoutTile label="Frequency" value={formatFrequency(measurements.frequencyHz)} accent="sky" />
            <ReadoutTile label="Amplitude (Vp)" value={formatVoltage(measurements.amplitudeVp)} accent="sky" />
            <ReadoutTile label="Period (T)" value={formatTime(measurements.periodSec)} accent="white" />
            <ReadoutTile label="Peak-to-Peak" value={formatVoltage(measurements.vpp)} accent="amber" />
          </div>

          {/* Secondary Engineering Readouts */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-mono text-slate-400 px-1">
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
        </div>

        {/* Right: Hardware Control Rack */}
        <div className="lg:col-span-4 bg-[#081326] p-4 sm:p-5 space-y-4">
          {/* Waveform Selector */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Waveform Type
              </label>
              <div className="flex gap-1" role="group" aria-label="Input coupling">
                {(['DC', 'AC', 'GND'] as CouplingMode[]).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    aria-pressed={settings.coupling === mode}
                    onClick={() => onChange((prev) => ({ ...prev, coupling: mode }))}
                    className={`rounded px-2 py-0.5 font-mono text-[10px] font-bold transition-colors cursor-pointer ${
                      settings.coupling === mode
                        ? 'bg-[#38BDF8] text-[#040D1E]'
                        : 'border border-white/15 bg-[#0D1C36] text-slate-400 hover:text-white'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            <div
              role="group"
              aria-label="Waveform type selector"
              className="grid grid-cols-2 gap-1.5"
            >
              {WAVEFORM_OPTIONS.map((opt) => {
                const isActive = settings.waveform === opt.id;
                return (
                  <motion.button
                    key={opt.id}
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() => onChange((prev) => ({ ...prev, waveform: opt.id }))}
                    aria-pressed={isActive}
                    className={`rounded-xl border px-3 py-2 text-left transition-all cursor-pointer ${
                      isActive
                        ? 'border-[#38BDF8] bg-[#38BDF8]/15 text-white'
                        : 'border-white/10 bg-[#0D1C36] text-slate-300 hover:border-[#4A7EB8] hover:text-white'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold">{opt.label}</span>
                      <span className={`font-mono text-[10px] ${isActive ? 'text-[#38BDF8]' : 'text-slate-500'}`}>
                        {opt.shortLabel}
                      </span>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Duty Cycle (Square Wave only) */}
          {settings.waveform === 'square' && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="scope-duty" className="text-xs font-bold uppercase tracking-wider text-slate-300">
                  Duty Cycle
                </label>
                <span className="font-mono text-xs font-semibold text-[#38BDF8] tabular-nums">
                  {settings.dutyCycle}%
                </span>
              </div>
              <input
                id="scope-duty"
                type="range"
                min={10}
                max={90}
                step={1}
                value={settings.dutyCycle}
                onChange={(e) =>
                  onChange((prev) => ({ ...prev, dutyCycle: Number(e.target.value) }))
                }
                className="w-full accent-[#38BDF8] cursor-pointer"
              />
            </div>
          )}

          {/* Frequency with Numeric Input */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="scope-frequency" className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Frequency
              </label>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  aria-label="Frequency value in Hertz"
                  min={50}
                  max={25000}
                  step={10}
                  value={freqDraft ?? settings.frequencyHz}
                  onChange={(e) => {
                    setFreqDraft(e.target.value);
                    const val = Number(e.target.value);
                    if (Number.isFinite(val) && val >= 50 && val <= 25000) {
                      onChange((prev) => ({ ...prev, frequencyHz: val }));
                    }
                  }}
                  onBlur={() => setFreqDraft(null)}
                  className="w-20 rounded border border-white/15 bg-[#040D1E] px-1.5 py-0.5 text-right font-mono text-xs text-[#38BDF8] focus:border-[#38BDF8] focus:outline-none"
                />
                <span className="font-mono text-[10px] text-slate-400">Hz</span>
              </div>
            </div>
            <input
              id="scope-frequency"
              type="range"
              min={50}
              max={25000}
              step={10}
              value={settings.frequencyHz}
              onChange={(e) =>
                onChange((prev) => ({ ...prev, frequencyHz: Number(e.target.value) }))
              }
              className="w-full accent-[#38BDF8] cursor-pointer"
            />
          </div>

          {/* Amplitude with Numeric Input */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="scope-amplitude" className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Amplitude (Peak)
              </label>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  aria-label="Peak amplitude in Volts"
                  min={0.2}
                  max={10}
                  step={0.1}
                  value={ampDraft ?? settings.amplitudeVp.toFixed(1)}
                  onChange={(e) => {
                    setAmpDraft(e.target.value);
                    const val = Number(e.target.value);
                    if (Number.isFinite(val) && val >= 0 && val <= 10) {
                      onChange((prev) => ({ ...prev, amplitudeVp: val }));
                    }
                  }}
                  onBlur={() => setAmpDraft(null)}
                  className="w-16 rounded border border-white/15 bg-[#040D1E] px-1.5 py-0.5 text-right font-mono text-xs text-[#38BDF8] focus:border-[#38BDF8] focus:outline-none"
                />
                <span className="font-mono text-[10px] text-slate-400">Vp</span>
              </div>
            </div>
            <input
              id="scope-amplitude"
              type="range"
              min={0.2}
              max={10}
              step={0.1}
              value={clamp(settings.amplitudeVp, 0.2, 10)}
              onChange={(e) =>
                onChange((prev) => ({ ...prev, amplitudeVp: Number(e.target.value) }))
              }
              className="w-full accent-[#38BDF8] cursor-pointer"
            />
          </div>

          {/* DC Offset */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="scope-offset" className="text-xs font-bold uppercase tracking-wider text-slate-300">
                DC Offset
              </label>
              <span className="font-mono text-xs font-semibold text-sky-300 tabular-nums">
                {settings.offsetV >= 0 ? '+' : ''}
                {settings.offsetV.toFixed(1)} V
              </span>
            </div>
            <input
              id="scope-offset"
              type="range"
              min={-5}
              max={5}
              step={0.1}
              value={settings.offsetV}
              onChange={(e) =>
                onChange((prev) => ({ ...prev, offsetV: Number(e.target.value) }))
              }
              className="w-full accent-[#38BDF8] cursor-pointer"
            />
          </div>

          {/* Horizontal Time/Div & Vertical Volts/Div */}
          <div className="space-y-3 border-t border-white/10 pt-3">
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label htmlFor="scope-time-div" className="text-xs font-bold uppercase tracking-wider text-slate-300">
                  Time / Div
                </label>
                <span className="font-mono text-xs font-semibold text-[#38BDF8] tabular-nums">
                  {formatTimePerDiv(settings.timePerDivSec)}
                </span>
              </div>
              <input
                id="scope-time-div"
                type="range"
                min={0}
                max={TIME_DIV_STEPS.length - 1}
                step={1}
                value={timeDivIndex}
                onChange={(e) => {
                  const idx = Number(e.target.value);
                  onChange((prev) => ({
                    ...prev,
                    timePerDivSec: TIME_DIV_STEPS[idx] ?? prev.timePerDivSec,
                  }));
                }}
                className="w-full accent-[#38BDF8] cursor-pointer"
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label htmlFor="scope-volt-div" className="text-xs font-bold uppercase tracking-wider text-slate-300">
                  Volts / Div
                </label>
                <span className="font-mono text-xs font-semibold text-[#38BDF8] tabular-nums">
                  {formatVoltsPerDiv(settings.voltsPerDiv)}
                </span>
              </div>
              <input
                id="scope-volt-div"
                type="range"
                min={0}
                max={VOLT_DIV_STEPS.length - 1}
                step={1}
                value={voltDivIndex}
                onChange={(e) => {
                  const idx = Number(e.target.value);
                  onChange((prev) => ({
                    ...prev,
                    voltsPerDiv: VOLT_DIV_STEPS[idx] ?? prev.voltsPerDiv,
                  }));
                }}
                className="w-full accent-[#38BDF8] cursor-pointer"
              />
            </div>
          </div>

          {/* Trigger Control */}
          <div className="space-y-1.5 border-t border-white/10 pt-3">
            <div className="flex items-center justify-between">
              <label htmlFor="scope-trigger" className="text-xs font-bold uppercase tracking-wider text-amber-300">
                Trigger Level
              </label>
              <div className="flex items-center gap-1.5">
                <span className="font-mono text-xs font-semibold text-amber-300 tabular-nums">
                  {settings.triggerLevelV >= 0 ? '+' : ''}
                  {settings.triggerLevelV.toFixed(1)} V
                </span>
                {(['rising', 'falling'] as TriggerSlope[]).map((slope) => (
                  <button
                    key={slope}
                    type="button"
                    aria-label={`${slope} edge trigger`}
                    aria-pressed={settings.triggerSlope === slope}
                    onClick={() => onChange((prev) => ({ ...prev, triggerSlope: slope }))}
                    className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold transition-colors cursor-pointer ${
                      settings.triggerSlope === slope
                        ? 'bg-amber-400 text-[#061022]'
                        : 'border border-white/15 bg-[#0D1C36] text-slate-400 hover:text-white'
                    }`}
                  >
                    {slope === 'rising' ? '↑' : '↓'}
                  </button>
                ))}
              </div>
            </div>
            <input
              id="scope-trigger"
              type="range"
              min={-10}
              max={10}
              step={0.1}
              value={settings.triggerLevelV}
              onChange={(e) =>
                onChange((prev) => ({ ...prev, triggerLevelV: Number(e.target.value) }))
              }
              className="w-full accent-amber-400 cursor-pointer"
            />
          </div>
        </div>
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
    accent === 'sky'
      ? 'text-[#38BDF8]'
      : accent === 'amber'
      ? 'text-amber-300'
      : 'text-white';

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
