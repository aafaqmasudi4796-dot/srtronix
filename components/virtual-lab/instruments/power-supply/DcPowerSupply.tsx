'use client';

import React, { useMemo } from 'react';
import { Power, Zap, RotateCcw, AlertTriangle, ArrowRight } from 'lucide-react';
import {
  DEFAULT_PSU_SETTINGS,
  PSU_LOAD_PRESETS,
  calculatePowerSupplyOutput,
  type PowerSupplySettings,
  type PsuLoadMode,
} from '@/lib/virtual-lab/powerSupplyEngine';

interface DcPowerSupplyProps {
  settings: PowerSupplySettings;
  onChange: React.Dispatch<React.SetStateAction<PowerSupplySettings>>;
  onProbeWithDmm?: () => void;
  onInspectRippleOnScope?: (vOutV: number, rippleMvpp: number) => void;
}

export function DcPowerSupply({
  settings,
  onChange,
  onProbeWithDmm,
  onInspectRippleOnScope,
}: DcPowerSupplyProps) {
  const reading = useMemo(() => calculatePowerSupplyOutput(settings), [settings]);

  // Build SVG coordinates for V-I regulation envelope (0..30V x 0..5A)
  const plotW = 280;
  const plotH = 120;
  const padL = 32;
  const padB = 22;
  const padT = 10;
  const padR = 12;
  const innerW = plotW - padL - padR;
  const innerH = plotH - padT - padB;
  const xForI = (i: number) => padL + (Math.min(5, Math.max(0, i)) / 5) * innerW;
  const yForV = (v: number) => padT + innerH - (Math.min(30, Math.max(0, v)) / 30) * innerH;

  return (
    <div className="rounded-3xl border border-[#1E3A5F] bg-[#061022] text-white shadow-2xl shadow-slate-950/25 overflow-hidden">
      {/* Top Bezel */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#0A1830] px-4 sm:px-6 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/15 border border-amber-400/35 text-amber-300">
            <Zap className="h-4 w-4" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs sm:text-sm font-bold tracking-wider uppercase text-white">
                SRT-PSU Programmable DC Power Supply
              </span>
              <span className="rounded-full border border-amber-400/30 bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-200">
                Simulated
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              0–30 V / 0–5 A Linear Regulation · Live CV / CC Current-Limit Protection
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider ${
              reading.mode === 'CC'
                ? 'border-rose-400/50 bg-rose-500/20 text-rose-300'
                : reading.mode === 'CV'
                ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300'
                : 'border-white/15 bg-white/5 text-slate-400'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                reading.mode === 'CC'
                  ? 'bg-rose-400 animate-pulse'
                  : reading.mode === 'CV'
                  ? 'bg-emerald-400'
                  : 'bg-slate-500'
              }`}
            />
            {reading.mode === 'CC' ? 'CC LIMIT' : reading.mode === 'CV' ? 'CV MODE' : 'OFF'}
          </span>

          <button
            type="button"
            onClick={() => onChange((p) => ({ ...p, outputOn: !p.outputOn }))}
            aria-pressed={settings.outputOn}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
              settings.outputOn
                ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                : 'border border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'
            }`}
          >
            <Power className="h-3.5 w-3.5" />
            <span>{settings.outputOn ? 'Output ON' : 'Output OFF'}</span>
          </button>

          <button
            type="button"
            onClick={() => onChange({ ...DEFAULT_PSU_SETTINGS })}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Digital Dual LED Readout + I-V Curve */}
        <div className="lg:col-span-7 p-4 sm:p-6 flex flex-col gap-4 border-b lg:border-b-0 lg:border-r border-white/10">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-2xl border border-emerald-400/25 bg-[#020A17] p-4">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Output Voltage
              </div>
              <div
                aria-live="polite"
                className="mt-1 font-mono text-3xl sm:text-4xl font-bold tabular-nums text-emerald-300"
              >
                {reading.vOutV.toFixed(2)}
                <span className="ml-1 text-base text-slate-400">V</span>
              </div>
              <div className="mt-1 font-mono text-[10.5px] text-slate-500">
                SET {settings.voltageSetV.toFixed(2)} V
              </div>
            </div>

            <div className="rounded-2xl border border-amber-400/25 bg-[#020A17] p-4">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Output Current
              </div>
              <div
                aria-live="polite"
                className={`mt-1 font-mono text-3xl sm:text-4xl font-bold tabular-nums ${
                  reading.mode === 'CC' ? 'text-rose-300' : 'text-amber-300'
                }`}
              >
                {reading.iOutA.toFixed(3)}
                <span className="ml-1 text-base text-slate-400">A</span>
              </div>
              <div className="mt-1 font-mono text-[10.5px] text-slate-500">
                LIM {settings.currentLimitA.toFixed(2)} A
              </div>
            </div>

            <div className="rounded-2xl border border-sky-400/25 bg-[#020A17] p-4">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Delivered Power
              </div>
              <div className="mt-1 font-mono text-3xl sm:text-4xl font-bold tabular-nums text-[#38BDF8]">
                {reading.powerW.toFixed(2)}
                <span className="ml-1 text-base text-slate-400">W</span>
              </div>
              <div className="mt-1 font-mono text-[10.5px] text-slate-500">
                P = V × I
              </div>
            </div>
          </div>

          {reading.mode === 'CC' && (
            <div className="flex items-start gap-2.5 rounded-xl border border-rose-400/35 bg-rose-950/35 px-4 py-2.5 text-xs text-rose-200">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-rose-300" />
              <span>{reading.thermalNote}</span>
            </div>
          )}

          {/* CV/CC Operating Envelope SVG */}
          <div className="rounded-2xl border border-[#2A4A72] bg-[#020A17] p-4">
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mb-2">
              <span className="uppercase tracking-wider text-sky-300">
                V–I Regulation Envelope (CV / CC)
              </span>
              <span>
                Ripple: {reading.rippleMvpp.toFixed(2)} mVpp · Eff: {reading.efficiencyPct}% (sim)
              </span>
            </div>
            <svg
              viewBox={`0 0 ${plotW} ${plotH}`}
              className="w-full h-auto"
              role="img"
              aria-label="Voltage versus current regulation curve showing CV and CC operating point"
            >
              {/* Grid */}
              <rect x={padL} y={padT} width={innerW} height={innerH} fill="#041021" stroke="rgba(74,126,184,0.35)" />
              {[0, 10, 20, 30].map((v) => (
                <g key={v}>
                  <line
                    x1={padL}
                    x2={padL + innerW}
                    y1={yForV(v)}
                    y2={yForV(v)}
                    stroke="rgba(74,126,184,0.16)"
                  />
                  <text x={padL - 5} y={yForV(v) + 3} fontSize="8" fill="#94A3B8" textAnchor="end">
                    {v}V
                  </text>
                </g>
              ))}
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <g key={i}>
                  <line
                    x1={xForI(i)}
                    x2={xForI(i)}
                    y1={padT}
                    y2={padT + innerH}
                    stroke="rgba(74,126,184,0.16)"
                  />
                  <text x={xForI(i)} y={padT + innerH + 12} fontSize="8" fill="#94A3B8" textAnchor="middle">
                    {i}A
                  </text>
                </g>
              ))}

              {/* Allowed CV/CC box */}
              <path
                d={`M ${xForI(0)} ${yForV(settings.voltageSetV)} L ${xForI(settings.currentLimitA)} ${yForV(settings.voltageSetV)} L ${xForI(settings.currentLimitA)} ${yForV(0)}`}
                fill="none"
                stroke="#38BDF8"
                strokeWidth="2"
              />

              {/* Load line from origin */}
              {reading.effectiveLoadOhm !== null && (
                <line
                  x1={xForI(0)}
                  y1={yForV(0)}
                  x2={xForI(Math.min(5, 30 / Math.max(0.1, reading.effectiveLoadOhm)))}
                  y2={yForV(Math.min(30, 5 * reading.effectiveLoadOhm))}
                  stroke="rgba(251, 191, 36, 0.55)"
                  strokeWidth="1.25"
                  strokeDasharray="3 3"
                />
              )}

              {/* Active operating point */}
              <circle
                cx={xForI(reading.iOutA)}
                cy={yForV(reading.vOutV)}
                r="4.5"
                fill={reading.mode === 'CC' ? '#FB7185' : '#34D399'}
                stroke="#FFFFFF"
                strokeWidth="1.5"
              />
            </svg>
          </div>

          <div className="grid grid-cols-3 gap-2.5 text-[11px] font-mono text-slate-300">
            <div className="rounded-xl border border-white/10 bg-[#0A1830] px-3 py-2">
              <span className="text-slate-400 block text-[10px] uppercase">Load (R)</span>
              <strong className="text-white">
                {reading.effectiveLoadOhm === null ? '∞ Ω (Open)' : `${reading.effectiveLoadOhm} Ω`}
              </strong>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#0A1830] px-3 py-2">
              <span className="text-slate-400 block text-[10px] uppercase">Ideal I (V/R)</span>
              <strong className="text-amber-300">
                {reading.effectiveLoadOhm === null
                  ? '0.000 A'
                  : `${(settings.voltageSetV / reading.effectiveLoadOhm).toFixed(2)} A`}
              </strong>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#0A1830] px-3 py-2">
              <span className="text-slate-400 block text-[10px] uppercase">State</span>
              <strong className={reading.mode === 'CC' ? 'text-rose-300' : 'text-emerald-300'}>
                {reading.mode}
              </strong>
            </div>
          </div>

          {(onProbeWithDmm || onInspectRippleOnScope) && (
            <div className="flex flex-wrap gap-2 pt-1">
              {onProbeWithDmm && (
                <button
                  type="button"
                  onClick={onProbeWithDmm}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#4A7EB8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#38BDF8] hover:text-[#061022] transition-colors cursor-pointer"
                >
                  <span>Probe Live Output on DMM</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
              {onInspectRippleOnScope && (
                <button
                  type="button"
                  onClick={() => onInspectRippleOnScope(reading.vOutV, reading.rippleMvpp)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-200 hover:border-[#4A7EB8] hover:text-white transition-colors cursor-pointer"
                >
                  <span>Inspect Ripple on Scope</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          )}
        </div>

        {/* Right: Controls */}
        <div className="lg:col-span-5 bg-[#081326] p-4 sm:p-5 space-y-5">
          {/* Voltage Set */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="psu-vset" className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                Voltage Setpoint
              </label>
              <span className="font-mono text-xs font-bold text-emerald-300 tabular-nums">
                {settings.voltageSetV.toFixed(1)} V
              </span>
            </div>
            <input
              id="psu-vset"
              type="range"
              min={0}
              max={30}
              step={0.1}
              value={settings.voltageSetV}
              onChange={(e) => onChange((p) => ({ ...p, voltageSetV: Number(e.target.value) }))}
              className="w-full accent-emerald-400 cursor-pointer"
            />
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              {[3.3, 5, 9, 12, 15, 24].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => onChange((p) => ({ ...p, voltageSetV: v }))}
                  className={`rounded-md border px-2 py-0.5 font-mono text-[10.5px] font-semibold cursor-pointer ${
                    Math.abs(settings.voltageSetV - v) < 0.05
                      ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                      : 'border-white/10 bg-[#0D1C36] text-slate-400 hover:text-white'
                  }`}
                >
                  {v}V
                </button>
              ))}
              <button
                type="button"
                onClick={() => onChange((p) => ({ ...p, voltageSetV: Math.max(0, Number((p.voltageSetV - 0.1).toFixed(1))) }))}
                aria-label="Decrease voltage by 0.1V"
                className="ml-auto rounded border border-white/15 bg-[#0D1C36] px-2 py-0.5 font-mono text-[10.5px] text-slate-200 hover:border-emerald-400 cursor-pointer"
              >
                −0.1
              </button>
              <button
                type="button"
                onClick={() => onChange((p) => ({ ...p, voltageSetV: Math.min(30, Number((p.voltageSetV + 0.1).toFixed(1))) }))}
                aria-label="Increase voltage by 0.1V"
                className="rounded border border-white/15 bg-[#0D1C36] px-2 py-0.5 font-mono text-[10.5px] text-slate-200 hover:border-emerald-400 cursor-pointer"
              >
                +0.1
              </button>
            </div>
          </div>

          {/* Current Limit */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="psu-ilim" className="text-xs font-bold uppercase tracking-wider text-amber-300">
                Current Limit (CC Threshold)
              </label>
              <span className="font-mono text-xs font-bold text-amber-300 tabular-nums">
                {settings.currentLimitA.toFixed(2)} A
              </span>
            </div>
            <input
              id="psu-ilim"
              type="range"
              min={0.05}
              max={5}
              step={0.05}
              value={settings.currentLimitA}
              onChange={(e) => onChange((p) => ({ ...p, currentLimitA: Number(e.target.value) }))}
              className="w-full accent-amber-400 cursor-pointer"
            />
          </div>

          {/* Load Selection */}
          <div className="space-y-2 border-t border-white/10 pt-4">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300 block">
              Simulated Bench Load
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {PSU_LOAD_PRESETS.map((preset) => {
                const active = settings.loadMode === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      onChange((p) => ({
                        ...p,
                        loadMode: preset.id as PsuLoadMode,
                      }))
                    }
                    className={`rounded-xl border px-3 py-2 text-left transition-all cursor-pointer ${
                      active
                        ? 'border-[#38BDF8] bg-[#38BDF8]/15 text-white'
                        : 'border-white/10 bg-[#0D1C36] text-slate-300 hover:border-[#4A7EB8]'
                    }`}
                  >
                    <div className="text-xs font-semibold">{preset.label}</div>
                    <div className="text-[10px] text-slate-400">{preset.description}</div>
                  </button>
                );
              })}
            </div>

            {settings.loadMode === 'resistor' && (
              <div className="pt-2 space-y-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="psu-rload" className="text-xs font-semibold text-slate-300">
                    Load Resistance
                  </label>
                  <span className="font-mono text-xs font-bold text-[#38BDF8]">
                    {settings.loadResistanceOhm} Ω
                  </span>
                </div>
                <input
                  id="psu-rload"
                  type="range"
                  min={1}
                  max={500}
                  step={1}
                  value={settings.loadResistanceOhm}
                  onChange={(e) =>
                    onChange((p) => ({ ...p, loadResistanceOhm: Number(e.target.value) }))
                  }
                  className="w-full accent-[#38BDF8] cursor-pointer"
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
