'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Play, Square, Wand2, RotateCcw, Activity } from 'lucide-react';
import {
  DEFAULT_OSCILLOSCOPE_SETTINGS,
  GRID_DIVS_X,
  GRID_DIVS_Y,
  TIME_DIV_STEPS,
  VOLT_DIV_STEPS,
  WAVEFORM_OPTIONS,
  calculateAutoSet,
  calculateMeasurements,
  evaluateWaveform,
  formatFrequency,
  formatTime,
  formatTimePerDiv,
  formatVoltage,
  formatVoltsPerDiv,
  type OscilloscopeSettings,
  type WaveformType,
} from '@/lib/virtual-lab/signalEngine';

interface VirtualOscilloscopeProps {
  settings: OscilloscopeSettings;
  onChange: React.Dispatch<React.SetStateAction<OscilloscopeSettings>>;
}

function drawOscilloscopeCanvas(
  canvas: HTMLCanvasElement,
  settings: OscilloscopeSettings,
  phaseOffsetSec: number
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (width === 0 || height === 0) return;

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

  // Graticule minor grid lines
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

  // Center axes with slightly stronger contrast + sub-ticks
  ctx.strokeStyle = 'rgba(125, 180, 235, 0.35)';
  ctx.beginPath();
  ctx.moveTo(padLeft, midY);
  ctx.lineTo(padLeft + plotW, midY);
  ctx.moveTo(midX, padTop);
  ctx.lineTo(midX, padTop + plotH);
  ctx.stroke();

  // Sub-division tick marks along center crosshair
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

  // GND reference marker on left edge
  const pixelsPerVolt = plotH / (GRID_DIVS_Y * settings.voltsPerDiv);
  const gndY = midY;
  ctx.fillStyle = '#38BDF8';
  ctx.beginPath();
  ctx.moveTo(padLeft, gndY - 5);
  ctx.lineTo(padLeft + 10, gndY - 5);
  ctx.lineTo(padLeft + 14, gndY);
  ctx.lineTo(padLeft + 10, gndY + 5);
  ctx.lineTo(padLeft, gndY + 5);
  ctx.closePath();
  ctx.fill();

  // Trigger marker on right edge
  ctx.fillStyle = '#F59E0B';
  ctx.beginPath();
  ctx.moveTo(padLeft + plotW, midY - 4);
  ctx.lineTo(padLeft + plotW - 9, midY - 4);
  ctx.lineTo(padLeft + plotW - 13, midY);
  ctx.lineTo(padLeft + plotW - 9, midY + 4);
  ctx.lineTo(padLeft + plotW, midY + 4);
  ctx.closePath();
  ctx.fill();

  // Border frame around graticule
  ctx.strokeStyle = 'rgba(74, 126, 184, 0.45)';
  ctx.lineWidth = 1;
  ctx.strokeRect(padLeft, padTop, plotW, plotH);

  // Clip waveform drawing inside graticule box
  ctx.save();
  ctx.beginPath();
  ctx.rect(padLeft, padTop, plotW, plotH);
  ctx.clip();

  const totalTimeSec = GRID_DIVS_X * settings.timePerDivSec;
  const sampleCount = Math.max(400, Math.min(1400, Math.round(plotW * 2)));
  const omega = 2 * Math.PI * settings.frequencyHz;

  const tracePoints = () => {
    ctx.beginPath();
    for (let i = 0; i <= sampleCount; i++) {
      const frac = i / sampleCount;
      const t = frac * totalTimeSec + phaseOffsetSec;
      const volts =
        settings.offsetV +
        settings.amplitudeVp * evaluateWaveform(settings.waveform, omega * t);
      const x = padLeft + frac * plotW;
      const y = midY - volts * pixelsPerVolt;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
  };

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

  // Subtle highlight core
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#BAE6FD';
  ctx.lineWidth = 0.9;
  tracePoints();
  ctx.stroke();

  ctx.restore();
  ctx.restore();
}

export function VirtualOscilloscope({
  settings,
  onChange,
}: VirtualOscilloscopeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const settingsRef = useRef(settings);
  const phaseRef = useRef(0);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    settingsRef.current = settings;
    if (canvasRef.current) {
      drawOscilloscopeCanvas(canvasRef.current, settings, phaseRef.current);
    }
  }, [settings]);

  // Animation loop with visibility + off-screen pause and clean disposal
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
        // Gentle visual scroll proportional to timebase so phase motion feels natural & readable
        phaseRef.current += dt * cur.timePerDivSec * 1.4;
        drawOscilloscopeCanvas(canvas, cur, phaseRef.current);
        rafId = window.requestAnimationFrame(renderFrame);
      } else {
        rafId = 0;
      }
    };

    const startLoop = () => {
      if (rafId || !settingsRef.current.running || prefersReduced || !isVisible || !isIntersecting) {
        drawOscilloscopeCanvas(canvas, settingsRef.current, phaseRef.current);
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
      drawOscilloscopeCanvas(canvas, settingsRef.current, phaseRef.current);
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

    drawOscilloscopeCanvas(canvas, settingsRef.current, phaseRef.current);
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
        settings.offsetV
      ),
    [settings.waveform, settings.frequencyHz, settings.amplitudeVp, settings.offsetV]
  );

  const timeDivIndex = Math.max(
    0,
    TIME_DIV_STEPS.findIndex((s) => s === settings.timePerDivSec)
  );
  const voltDivIndex = Math.max(
    0,
    VOLT_DIV_STEPS.findIndex((s) => s === settings.voltsPerDiv)
  );

  const handleWaveformChange = (waveform: WaveformType) => {
    onChange((prev) => ({ ...prev, waveform }));
  };

  const handleAutoSet = () => {
    onChange((prev) => ({
      ...prev,
      ...calculateAutoSet(prev.frequencyHz, prev.amplitudeVp, prev.offsetV),
    }));
  };

  const handleReset = () => {
    phaseRef.current = 0;
    onChange({ ...DEFAULT_OSCILLOSCOPE_SETTINGS });
  };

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
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs sm:text-sm font-bold tracking-wider uppercase text-white">
                SRT-DSO Virtual Oscilloscope
              </span>
              <span className="rounded-full border border-sky-400/30 bg-sky-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-sky-300">
                Simulated
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              CH1 Time-Domain Waveform Viewer · 10×8 Graticule Display
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider ${
              settings.running
                ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300'
                : 'border-amber-400/35 bg-amber-500/15 text-amber-300'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                settings.running ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
              }`}
            />
            {settings.running ? 'RUN' : 'STOP'}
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
            onClick={handleAutoSet}
            aria-label="Auto set oscilloscope time and voltage scales"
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

      {/* Main Layout: Screen + Hardware Control Rack */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Oscilloscope Screen + Measurement Strip */}
        <div className="lg:col-span-8 p-4 sm:p-5 flex flex-col gap-3 border-b lg:border-b-0 lg:border-r border-white/10">
          {/* Screen HUD Top */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-300 px-1">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#38BDF8]">
                <span className="h-2 w-2 rounded-xs bg-[#38BDF8]" />
                CH1 {formatVoltsPerDiv(settings.voltsPerDiv)}
              </span>
              <span className="text-slate-400">|</span>
              <span>TIME {formatTimePerDiv(settings.timePerDivSec)}</span>
              <span className="text-slate-400 hidden sm:inline">|</span>
              <span className="hidden sm:inline text-amber-300">TRIG: EDGE ↑ 0.0V</span>
            </div>
            <span className="text-slate-400">
              MODE: {settings.waveform.toUpperCase()}
            </span>
          </div>

          {/* Canvas Container */}
          <div className="relative w-full aspect-[16/10] sm:aspect-[16/9] rounded-xl overflow-hidden border border-[#2A4A72] bg-[#020813] shadow-inner">
            <canvas
              ref={canvasRef}
              role="img"
              aria-label={`Simulated oscilloscope displaying a ${settings.waveform} wave at ${formatFrequency(
                settings.frequencyHz
              )} and ${formatVoltage(settings.amplitudeVp)} peak amplitude`}
              className="block h-full w-full"
            />
          </div>

          {/* Live Readout Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <ReadoutTile label="Frequency" value={formatFrequency(measurements.frequencyHz)} accent="sky" />
            <ReadoutTile label="Amplitude (Vp)" value={formatVoltage(measurements.amplitudeVp)} accent="sky" />
            <ReadoutTile label="Period (T)" value={formatTime(measurements.periodSec)} accent="white" />
            <ReadoutTile label="Peak-to-Peak" value={formatVoltage(measurements.vpp)} accent="amber" />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400 px-1 pt-0.5">
            <span>Calculated Vrms (simulated): <strong className="text-slate-200">{formatVoltage(measurements.vrms)}</strong></span>
            <span>DC Offset: <strong className="text-slate-200">{formatVoltage(settings.offsetV)}</strong></span>
          </div>
        </div>

        {/* Right: Instrument Control Panel */}
        <div className="lg:col-span-4 bg-[#081326] p-4 sm:p-5 space-y-5">
          {/* Waveform Selector */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Waveform Type
              </label>
              <span className="font-mono text-[10px] text-[#38BDF8]">CH1 INPUT</span>
            </div>
            <div
              role="group"
              aria-label="Waveform type selector"
              className="grid grid-cols-2 gap-2"
            >
              {WAVEFORM_OPTIONS.map((opt) => {
                const isActive = settings.waveform === opt.id;
                return (
                  <motion.button
                    key={opt.id}
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() => handleWaveformChange(opt.id)}
                    aria-pressed={isActive}
                    className={`rounded-xl border px-3 py-2 text-left transition-all cursor-pointer ${
                      isActive
                        ? 'border-[#38BDF8] bg-[#38BDF8]/15 text-white shadow-sm shadow-sky-500/20'
                        : 'border-white/10 bg-[#0D1C36] text-slate-300 hover:border-[#4A7EB8] hover:text-white'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold">{opt.label}</span>
                      <span
                        className={`font-mono text-[10px] ${
                          isActive ? 'text-[#38BDF8]' : 'text-slate-500'
                        }`}
                      >
                        {opt.shortLabel}
                      </span>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Frequency Control */}
          <SliderControl
            id="scope-frequency"
            label="Frequency"
            valueText={formatFrequency(settings.frequencyHz)}
            min={50}
            max={25000}
            step={10}
            value={settings.frequencyHz}
            onChange={(frequencyHz) =>
              onChange((prev) => ({ ...prev, frequencyHz }))
            }
            hint="50 Hz – 25.00 kHz"
          />

          {/* Amplitude Control */}
          <SliderControl
            id="scope-amplitude"
            label="Amplitude (Peak)"
            valueText={formatVoltage(settings.amplitudeVp)}
            min={0.2}
            max={10}
            step={0.1}
            value={settings.amplitudeVp}
            onChange={(amplitudeVp) =>
              onChange((prev) => ({ ...prev, amplitudeVp }))
            }
            hint="0.2 V – 10.0 Vp"
          />

          {/* Horizontal Time/Div */}
          <div className="space-y-2 border-t border-white/10 pt-4">
            <div className="flex items-center justify-between">
              <label
                htmlFor="scope-time-div"
                className="text-xs font-bold uppercase tracking-wider text-slate-300"
              >
                Horizontal · Time / Div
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
              aria-label="Time per division control"
              className="w-full accent-[#38BDF8] cursor-pointer"
            />
            <div className="flex justify-between font-mono text-[10px] text-slate-500">
              <span>50 µs</span>
              <span>Window: {formatTime(settings.timePerDivSec * GRID_DIVS_X)}</span>
              <span>50 ms</span>
            </div>
          </div>

          {/* Vertical Volts/Div */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="scope-volt-div"
                className="text-xs font-bold uppercase tracking-wider text-slate-300"
              >
                Vertical · Volts / Div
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
              aria-label="Voltage per division control"
              className="w-full accent-[#38BDF8] cursor-pointer"
            />
            <div className="flex justify-between font-mono text-[10px] text-slate-500">
              <span>200 mV</span>
              <span>Span: ±{formatVoltage(settings.voltsPerDiv * (GRID_DIVS_Y / 2))}</span>
              <span>10 V</span>
            </div>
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

function SliderControl({
  id,
  label,
  valueText,
  min,
  max,
  step,
  value,
  onChange,
  hint,
}: {
  id: string;
  label: string;
  valueText: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (val: number) => void;
  hint: string;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label
          htmlFor={id}
          className="text-xs font-bold uppercase tracking-wider text-slate-300"
        >
          {label}
        </label>
        <span className="font-mono text-xs font-semibold text-[#38BDF8] tabular-nums">
          {valueText}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-[#38BDF8] cursor-pointer"
      />
      <div className="flex justify-between font-mono text-[10px] text-slate-500">
        <span>{hint}</span>
        <span>Live</span>
      </div>
    </div>
  );
}
