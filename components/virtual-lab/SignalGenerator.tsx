'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Power,
  Play,
  Square,
  Waves,
  ArrowRight,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  DEFAULT_GENERATOR_SETTINGS,
  GENERATOR_WAVEFORM_OPTIONS,
  calculateMeasurements,
  clamp,
  evaluateWaveform,
  formatFrequency,
  formatTime,
  formatVoltage,
  type GeneratorWaveformType,
  type SignalGeneratorSettings,
} from '@/lib/virtual-lab/signalEngine';

interface SignalGeneratorProps {
  settings: SignalGeneratorSettings;
  onChange: React.Dispatch<React.SetStateAction<SignalGeneratorSettings>>;
  onSendToOscilloscope: () => void;
  onSendToSpectrum: () => void;
  onSendToMultimeter?: () => void;
}

/**
 * Computes a realistic time window for the generator preview so changing frequency
 * visibly compresses or expands the cycles on screen.
 */
function getPreviewWindowSec(frequencyHz: number): number {
  if (frequencyHz < 200) return 0.02;     // 20 ms
  if (frequencyHz < 800) return 0.006;    // 6 ms
  if (frequencyHz < 3000) return 0.002;   // 2 ms
  if (frequencyHz < 12000) return 0.0006; // 600 us
  return 0.00025;                         // 250 us
}

function drawGeneratorCanvas(
  canvas: HTMLCanvasElement,
  settings: SignalGeneratorSettings,
  phaseSec: number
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

  const pad = 16;
  const plotW = width - pad * 2;
  const plotH = height - pad * 2;
  const midY = pad + plotH / 2;

  ctx.fillStyle = '#030B18';
  ctx.fillRect(0, 0, width, height);

  // Grid
  ctx.strokeStyle = 'rgba(74, 126, 184, 0.14)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i <= 8; i++) {
    const x = pad + (plotW * i) / 8;
    ctx.moveTo(x, pad);
    ctx.lineTo(x, pad + plotH);
  }
  for (let j = 0; j <= 6; j++) {
    const y = pad + (plotH * j) / 6;
    ctx.moveTo(pad, y);
    ctx.lineTo(pad + plotW, y);
  }
  ctx.stroke();

  // 0V reference baseline
  ctx.save();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(pad, midY);
  ctx.lineTo(pad + plotW, midY);
  ctx.stroke();
  ctx.restore();

  const windowSec = getPreviewWindowSec(settings.frequencyHz);

  ctx.fillStyle = '#94A3B8';
  ctx.font = '10px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textAlign = 'left';
  ctx.fillText('0V', pad + 4, midY - 4);
  ctx.textAlign = 'right';
  ctx.fillText(`SPAN ${formatTime(windowSec)}`, pad + plotW - 4, pad + 11);

  const fullHalfRangeV = 15;
  const pixelsPerVolt = plotH / (fullHalfRangeV * 2);

  ctx.save();
  ctx.beginPath();
  ctx.rect(pad, pad, plotW, plotH);
  ctx.clip();

  const samples = Math.max(420, Math.round(plotW * 2.2));
  const vp = settings.amplitudeVpp / 2;
  const omega = 2 * Math.PI * settings.frequencyHz;
  const phaseRad = (settings.phaseDeg * Math.PI) / 180;

  const trace = () => {
    ctx.beginPath();
    for (let i = 0; i <= samples; i++) {
      const frac = i / samples;
      const t = frac * windowSec + phaseSec;
      const volts = settings.active
        ? settings.offsetV +
          vp * evaluateWaveform(settings.waveform, omega * t + phaseRad, settings.dutyCycle)
        : 0;
      const x = pad + frac * plotW;
      const y = midY - volts * pixelsPerVolt;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
  };

  if (settings.active) {
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.22)';
    ctx.lineWidth = 6;
    trace();
    ctx.stroke();

    ctx.strokeStyle = '#34D399';
    ctx.lineWidth = 2.4;
    ctx.shadowColor = '#10B981';
    ctx.shadowBlur = 10;
    trace();
    ctx.stroke();
    ctx.shadowBlur = 0;
  } else {
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
    ctx.lineWidth = 2;
    trace();
    ctx.stroke();
  }

  ctx.restore();
  ctx.strokeStyle = 'rgba(74, 126, 184, 0.4)';
  ctx.lineWidth = 1;
  ctx.strokeRect(pad, pad, plotW, plotH);
  ctx.restore();
}

export function SignalGenerator({
  settings,
  onChange,
  onSendToOscilloscope,
  onSendToSpectrum,
  onSendToMultimeter,
}: SignalGeneratorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const settingsRef = useRef(settings);
  const phaseRef = useRef(0);
  const prefersReduced = useReducedMotion();

  const [audioEnabled, setAudioEnabled] = useState(false);
  const [freqDraft, setFreqDraft] = useState<string | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  // Safely create / stop Web Audio API tone monitor (optional user toggle, default OFF)
  useEffect(() => {
    const shouldPlay = audioEnabled && settings.active;

    if (!shouldPlay) {
      if (oscRef.current) {
        try {
          oscRef.current.stop();
          oscRef.current.disconnect();
        } catch {
          // Ignore already stopped oscillator
        }
        oscRef.current = null;
      }
      if (gainRef.current) {
        try {
          gainRef.current.disconnect();
        } catch {
          // Ignore
        }
        gainRef.current = null;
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
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }

      if (!oscRef.current || !gainRef.current) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        oscRef.current = osc;
        gainRef.current = gain;
      }

      const safeFreq = clamp(settings.frequencyHz, 50, 12000);
      const safeGain = clamp((settings.amplitudeVpp / 20) * 0.16, 0.01, 0.16);
      oscRef.current.type = settings.waveform;
      oscRef.current.frequency.setTargetAtTime(safeFreq, ctx.currentTime, 0.015);
      gainRef.current.gain.setTargetAtTime(safeGain, ctx.currentTime, 0.02);
    } catch {
      // Browser may block Web Audio; fail silently
    }
  }, [audioEnabled, settings.active, settings.frequencyHz, settings.amplitudeVpp, settings.waveform]);

  // Cleanup AudioContext on unmount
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

  useEffect(() => {
    settingsRef.current = settings;
    if (canvasRef.current) {
      drawGeneratorCanvas(canvasRef.current, settings, phaseRef.current);
    }
  }, [settings]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrapper = wrapperRef.current;
    if (!canvas || !wrapper) return;

    let rafId = 0;
    let lastTime = performance.now();
    let isVisible = true;
    let isIntersecting = true;

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      if (settingsRef.current.active && !prefersReduced && isVisible && isIntersecting) {
        const winSec = getPreviewWindowSec(settingsRef.current.frequencyHz);
        phaseRef.current += dt * winSec * 0.25;
        drawGeneratorCanvas(canvas, settingsRef.current, phaseRef.current);
        rafId = window.requestAnimationFrame(frame);
      } else {
        rafId = 0;
      }
    };

    const startLoop = () => {
      if (rafId || !settingsRef.current.active || prefersReduced || !isVisible || !isIntersecting) {
        drawGeneratorCanvas(canvas, settingsRef.current, phaseRef.current);
        return;
      }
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
      drawGeneratorCanvas(canvas, settingsRef.current, phaseRef.current);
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

    drawGeneratorCanvas(canvas, settingsRef.current, phaseRef.current);
    startLoop();

    return () => {
      stopLoop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [settings.active, prefersReduced]);

  const measurements = useMemo(
    () =>
      calculateMeasurements(
        settings.waveform,
        settings.frequencyHz,
        settings.amplitudeVpp / 2,
        settings.offsetV,
        'DC',
        settings.dutyCycle
      ),
    [
      settings.waveform,
      settings.frequencyHz,
      settings.amplitudeVpp,
      settings.offsetV,
      settings.dutyCycle,
    ]
  );

  const handleWaveform = (waveform: GeneratorWaveformType) => {
    onChange((prev) => ({ ...prev, waveform }));
  };

  return (
    <div
      ref={wrapperRef}
      className="rounded-3xl border border-[#1E3A5F] bg-[#061022] text-white shadow-2xl shadow-slate-950/25 overflow-hidden"
    >
      {/* Top Bezel Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#0A1830] px-4 sm:px-6 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 border border-emerald-400/35 text-emerald-300">
            <Waves className="h-4 w-4" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs sm:text-sm font-bold tracking-wider uppercase text-white">
                SRT-SG Virtual Signal Generator
              </span>
              <span className="rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                Simulated DDS
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Sine, Square (PWM), Triangle &amp; Sawtooth · Phase 0–360° · Optional Audio Monitor
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setAudioEnabled((prev) => !prev)}
            aria-pressed={audioEnabled}
            aria-label={audioEnabled ? 'Mute audio tone monitor' : 'Enable audio tone monitor'}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              audioEnabled
                ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                : 'border-white/15 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            {audioEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            <span>{audioEnabled ? 'Audio ON' : 'Audio OFF'}</span>
          </button>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider ${
              settings.active
                ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300'
                : 'border-white/15 bg-white/5 text-slate-400'
            }`}
          >
            <Power className="h-3 w-3" />
            {settings.active ? 'OUTPUT ON' : 'OUTPUT OFF'}
          </span>

          <button
            type="button"
            onClick={() => onChange((prev) => ({ ...prev, active: true }))}
            aria-pressed={settings.active}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              settings.active
                ? 'bg-emerald-600 text-white'
                : 'border border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'
            }`}
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            <span>Start</span>
          </button>

          <button
            type="button"
            onClick={() => onChange((prev) => ({ ...prev, active: false }))}
            aria-pressed={!settings.active}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              !settings.active
                ? 'bg-rose-600 text-white'
                : 'border border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'
            }`}
          >
            <Square className="h-3 w-3 fill-current" />
            <span>Stop</span>
          </button>

          <button
            type="button"
            onClick={() => {
              phaseRef.current = 0;
              setAudioEnabled(false);
              onChange({ ...DEFAULT_GENERATOR_SETTINGS });
            }}
            aria-label="Reset signal generator parameters"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-300 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left Display */}
        <div className="lg:col-span-7 p-4 sm:p-5 flex flex-col gap-4 border-b lg:border-b-0 lg:border-r border-white/10">
          <div className="rounded-2xl border border-[#2A4A72] bg-[#020A17] p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <span className="font-mono text-[11px] uppercase tracking-widest text-emerald-300">
                CH1 · {settings.waveform.toUpperCase()}
                {settings.waveform === 'square' ? ` (${settings.dutyCycle}%)` : ''} · 50 Ω LOAD (SIM)
              </span>
              <span className="font-mono text-[11px] text-slate-400">
                {settings.active ? 'GENERATING' : 'STANDBY (0V)'}
              </span>
            </div>

            <div className="font-mono text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white tabular-nums">
              {formatFrequency(settings.frequencyHz)}
            </div>

            <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-3 border-t border-white/10">
              <div>
                <div className="text-[10px] uppercase tracking-wider text-slate-400">Amplitude</div>
                <div className="font-mono text-sm font-bold text-emerald-300 tabular-nums">
                  {settings.amplitudeVpp.toFixed(1)} Vpp
                </div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-wider text-slate-400">DC Offset</div>
                <div className="font-mono text-sm font-bold text-sky-300 tabular-nums">
                  {settings.offsetV >= 0 ? '+' : ''}
                  {settings.offsetV.toFixed(2)} V
                </div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-wider text-slate-400">Period</div>
                <div className="font-mono text-sm font-bold text-white tabular-nums">
                  {formatTime(measurements.periodSec)}
                </div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-wider text-slate-400">Calc. Vrms</div>
                <div className="font-mono text-sm font-bold text-amber-300 tabular-nums">
                  {formatVoltage(measurements.vrms)}
                </div>
              </div>
            </div>
          </div>

          <div className="relative w-full aspect-[16/7] rounded-xl overflow-hidden border border-[#2A4A72] bg-[#030B18]">
            <canvas
              ref={canvasRef}
              role="img"
              aria-label={`Signal generator preview showing ${
                settings.active ? `${settings.waveform} wave` : 'stopped zero volt output'
              } at ${formatFrequency(settings.frequencyHz)}`}
              className="block h-full w-full"
            />
          </div>

          {audioEnabled && settings.frequencyHz > 12000 && (
            <p className="text-[11px] font-mono text-amber-300">
              Audio monitor capped at 12.0 kHz for safe speaker playback.
            </p>
          )}

          {/* Inter-instrument Routing */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={onSendToOscilloscope}
              className="inline-flex items-center gap-2 rounded-full bg-[#4A7EB8] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#38BDF8] hover:text-[#061022] cursor-pointer"
            >
              <span>Inspect on Oscilloscope</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onSendToSpectrum}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-[#4A7EB8] hover:text-white cursor-pointer"
            >
              <span>View Harmonics in Spectrum</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            {onSendToMultimeter && (
              <button
                type="button"
                onClick={onSendToMultimeter}
                className="inline-flex items-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-500/10 px-4 py-2 text-xs font-semibold text-emerald-300 transition-colors hover:bg-emerald-500/20 cursor-pointer"
              >
                <span>Measure on Multimeter</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Right Controls */}
        <div className="lg:col-span-5 bg-[#081326] p-4 sm:p-5 space-y-5">
          {/* Waveform Selection */}
          <div className="space-y-2.5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Output Waveform
            </label>
            <div
              role="group"
              aria-label="Signal generator waveform type"
              className="grid grid-cols-2 sm:grid-cols-4 gap-2"
            >
              {GENERATOR_WAVEFORM_OPTIONS.map((opt) => {
                const isActive = settings.waveform === opt.id;
                return (
                  <motion.button
                    key={opt.id}
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => handleWaveform(opt.id)}
                    aria-pressed={isActive}
                    className={`rounded-xl border px-3 py-3 text-center transition-all cursor-pointer ${
                      isActive
                        ? 'border-emerald-400 bg-emerald-500/15 text-white'
                        : 'border-white/10 bg-[#0D1C36] text-slate-300 hover:border-emerald-400/60 hover:text-white'
                    }`}
                  >
                    <div className="text-xs font-bold">{opt.label}</div>
                    <div className={`mt-0.5 font-mono text-[10px] ${isActive ? 'text-emerald-300' : 'text-slate-500'}`}>
                      {opt.shortLabel}
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Square Duty Cycle */}
          {settings.waveform === 'square' && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor="gen-duty" className="text-xs font-bold uppercase tracking-wider text-slate-300">
                  Duty Cycle
                </label>
                <span className="font-mono text-xs font-semibold text-emerald-300 tabular-nums">
                  {settings.dutyCycle}%
                </span>
              </div>
              <input
                id="gen-duty"
                type="range"
                min={10}
                max={90}
                step={1}
                value={settings.dutyCycle}
                onChange={(e) =>
                  onChange((prev) => ({ ...prev, dutyCycle: Number(e.target.value) }))
                }
                className="w-full accent-emerald-400 cursor-pointer"
              />
            </div>
          )}

          {/* Frequency */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="gen-frequency" className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Frequency
              </label>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  aria-label="Signal generator frequency in Hertz"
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
                  className="w-20 rounded border border-white/15 bg-[#040D1E] px-1.5 py-0.5 text-right font-mono text-xs text-emerald-300 focus:border-emerald-400 focus:outline-none"
                />
                <span className="font-mono text-[10px] text-slate-400">Hz</span>
              </div>
            </div>
            <input
              id="gen-frequency"
              type="range"
              min={50}
              max={25000}
              step={10}
              value={settings.frequencyHz}
              onChange={(e) =>
                onChange((prev) => ({ ...prev, frequencyHz: Number(e.target.value) }))
              }
              className="w-full accent-emerald-400 cursor-pointer"
            />
            <div className="flex flex-wrap gap-1.5 pt-1">
              {[100, 250, 1000, 2500, 5000, 10000].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => onChange((prev) => ({ ...prev, frequencyHz: preset }))}
                  className={`rounded-md border px-2 py-1 font-mono text-[10px] font-semibold transition-colors cursor-pointer ${
                    settings.frequencyHz === preset
                      ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                      : 'border-white/10 bg-[#0D1C36] text-slate-400 hover:text-white hover:border-white/25'
                  }`}
                >
                  {preset >= 1000 ? `${preset / 1000} kHz` : `${preset} Hz`}
                </button>
              ))}
            </div>
          </div>

          {/* Amplitude */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="gen-amplitude" className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Amplitude (Vpp)
              </label>
              <span className="font-mono text-xs font-semibold text-emerald-300 tabular-nums">
                {settings.amplitudeVpp.toFixed(1)} Vpp
              </span>
            </div>
            <input
              id="gen-amplitude"
              type="range"
              min={0.4}
              max={20}
              step={0.2}
              value={settings.amplitudeVpp}
              onChange={(e) =>
                onChange((prev) => ({ ...prev, amplitudeVpp: Number(e.target.value) }))
              }
              className="w-full accent-emerald-400 cursor-pointer"
            />
            <div className="flex justify-between font-mono text-[10px] text-slate-500">
              <span>0.4 Vpp</span>
              <span>Vp: {(settings.amplitudeVpp / 2).toFixed(1)} V</span>
              <span>20.0 Vpp</span>
            </div>
          </div>

          {/* DC Offset */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="gen-offset" className="text-xs font-bold uppercase tracking-wider text-slate-300">
                DC Offset
              </label>
              <span className="font-mono text-xs font-semibold text-sky-300 tabular-nums">
                {settings.offsetV >= 0 ? '+' : ''}
                {settings.offsetV.toFixed(1)} V
              </span>
            </div>
            <input
              id="gen-offset"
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
            <div className="flex justify-between font-mono text-[10px] text-slate-500">
              <span>-5.0 V</span>
              <button
                type="button"
                onClick={() => onChange((prev) => ({ ...prev, offsetV: 0 }))}
                className="text-sky-300 hover:underline cursor-pointer"
              >
                Zero Offset
              </button>
              <span>+5.0 V</span>
            </div>
          </div>

          {/* Phase Adjustment */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="gen-phase" className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Phase Offset
              </label>
              <span className="font-mono text-xs font-semibold text-amber-300 tabular-nums">
                {settings.phaseDeg}°
              </span>
            </div>
            <input
              id="gen-phase"
              type="range"
              min={0}
              max={360}
              step={5}
              value={settings.phaseDeg}
              onChange={(e) =>
                onChange((prev) => ({ ...prev, phaseDeg: Number(e.target.value) }))
              }
              className="w-full accent-amber-400 cursor-pointer"
            />
            <div className="flex justify-between font-mono text-[10px] text-slate-500">
              {[0, 90, 180, 270].map((deg) => (
                <button
                  key={deg}
                  type="button"
                  onClick={() => onChange((prev) => ({ ...prev, phaseDeg: deg }))}
                  className="hover:text-amber-300 cursor-pointer"
                >
                  {deg}°
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
