'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  TIME_DIV_STEPS,
  VOLT_DIV_STEPS,
  WAVEFORM_OPTIONS,
  clamp,
  formatTimePerDiv,
  formatVoltsPerDiv,
  type CouplingMode,
  type OscilloscopeSettings,
  type TriggerMode,
  type TriggerSlope,
  type TriggerSource,
} from '@/lib/virtual-lab/signalEngine';
import type { DualCursors } from './oscilloscopeDraw';

type ControlTab = 'ch1' | 'ch2' | 'trig';

interface OscilloscopeControlsProps {
  settings: OscilloscopeSettings;
  onChange: React.Dispatch<React.SetStateAction<OscilloscopeSettings>>;
  dualCursors: DualCursors;
  onCursorsChange: React.Dispatch<React.SetStateAction<DualCursors>>;
}

export function OscilloscopeControls({
  settings,
  onChange,
  dualCursors,
  onCursorsChange,
}: OscilloscopeControlsProps) {
  const [panelTab, setPanelTab] = useState<ControlTab>('ch1');
  const [freqDraft, setFreqDraft] = useState<string | null>(null);
  const [ampDraft, setAmpDraft] = useState<string | null>(null);

  const timeDivIndex = Math.max(
    0,
    TIME_DIV_STEPS.findIndex((s) => s === settings.timePerDivSec)
  );
  const voltDivIndex = Math.max(
    0,
    VOLT_DIV_STEPS.findIndex((s) => s === settings.voltsPerDiv)
  );
  const ch2VoltDivIndex = Math.max(
    0,
    VOLT_DIV_STEPS.findIndex((s) => s === settings.ch2VoltsPerDiv)
  );

  return (
    <div className="lg:col-span-4 bg-[#081326] p-4 sm:p-5 space-y-4">
      {/* Channel / Trigger Tabs */}
      <div className="grid grid-cols-3 gap-1 rounded-xl border border-white/10 bg-[#040D1E] p-1">
        {(
          [
            { id: 'ch1', label: 'CH1', color: 'bg-[#38BDF8] text-[#040D1E]' },
            {
              id: 'ch2',
              label: settings.ch2Enabled ? 'CH2 ON' : 'CH2',
              color: 'bg-emerald-400 text-[#040D1E]',
            },
            { id: 'trig', label: 'TRIG / Δ', color: 'bg-amber-400 text-[#040D1E]' },
          ] as { id: ControlTab; label: string; color: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setPanelTab(tab.id);
              setFreqDraft(null);
              setAmpDraft(null);
            }}
            className={`rounded-lg py-1.5 font-mono text-[11px] font-bold transition-colors cursor-pointer ${
              panelTab === tab.id ? tab.color : 'text-slate-400 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* CH1 CONTROLS */}
      {panelTab === 'ch1' && (
        <div className="space-y-3.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#38BDF8]">
              CH1 Coupling
            </span>
            <div className="flex gap-1" role="group" aria-label="CH1 coupling">
              {(['DC', 'AC', 'GND'] as CouplingMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={settings.coupling === mode}
                  onClick={() => onChange((prev) => ({ ...prev, coupling: mode }))}
                  className={`rounded px-2 py-0.5 font-mono text-[10px] font-bold cursor-pointer ${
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

          <div className="grid grid-cols-2 gap-1.5" role="group" aria-label="CH1 waveform">
            {WAVEFORM_OPTIONS.map((opt) => {
              const active = settings.waveform === opt.id;
              return (
                <motion.button
                  key={opt.id}
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  aria-pressed={active}
                  onClick={() => onChange((prev) => ({ ...prev, waveform: opt.id }))}
                  className={`rounded-xl border px-3 py-1.5 text-left transition-all cursor-pointer ${
                    active
                      ? 'border-[#38BDF8] bg-[#38BDF8]/15 text-white'
                      : 'border-white/10 bg-[#0D1C36] text-slate-300 hover:border-[#4A7EB8]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold">{opt.label}</span>
                    <span className={`font-mono text-[10px] ${active ? 'text-[#38BDF8]' : 'text-slate-500'}`}>
                      {opt.shortLabel}
                    </span>
                  </div>
                </motion.button>
              );
            })}
          </div>

          {settings.waveform === 'square' && (
            <SliderField
              id="scope-duty"
              label="Duty Cycle"
              valueText={`${settings.dutyCycle}%`}
              min={10}
              max={90}
              step={1}
              value={settings.dutyCycle}
              onChange={(v) => onChange((prev) => ({ ...prev, dutyCycle: v }))}
            />
          )}

          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="scope-frequency" className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Frequency
              </label>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  aria-label="CH1 frequency in Hertz"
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
              onChange={(e) => onChange((prev) => ({ ...prev, frequencyHz: Number(e.target.value) }))}
              className="w-full accent-[#38BDF8] cursor-pointer"
            />
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="scope-amplitude" className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Amplitude (Peak)
              </label>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  aria-label="CH1 peak amplitude in Volts"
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
              onChange={(e) => onChange((prev) => ({ ...prev, amplitudeVp: Number(e.target.value) }))}
              className="w-full accent-[#38BDF8] cursor-pointer"
            />
          </div>

          <SliderField
            id="scope-offset"
            label="DC Offset"
            valueText={`${settings.offsetV >= 0 ? '+' : ''}${settings.offsetV.toFixed(1)} V`}
            min={-5}
            max={5}
            step={0.1}
            value={settings.offsetV}
            onChange={(v) => onChange((prev) => ({ ...prev, offsetV: v }))}
          />

          <div className="space-y-2.5 border-t border-white/10 pt-3">
            <SliderField
              id="scope-time-div"
              label="Time / Div"
              valueText={formatTimePerDiv(settings.timePerDivSec)}
              min={0}
              max={TIME_DIV_STEPS.length - 1}
              step={1}
              value={timeDivIndex}
              onChange={(idx) =>
                onChange((prev) => ({
                  ...prev,
                  timePerDivSec: TIME_DIV_STEPS[idx] ?? prev.timePerDivSec,
                }))
              }
            />
            <SliderField
              id="scope-volt-div"
              label="CH1 Volts / Div"
              valueText={formatVoltsPerDiv(settings.voltsPerDiv)}
              min={0}
              max={VOLT_DIV_STEPS.length - 1}
              step={1}
              value={voltDivIndex}
              onChange={(idx) =>
                onChange((prev) => ({
                  ...prev,
                  voltsPerDiv: VOLT_DIV_STEPS[idx] ?? prev.voltsPerDiv,
                }))
              }
            />
          </div>

          {/* Quick Trigger Level Slider (always accessible on CH1) */}
          <div className="space-y-1.5 border-t border-white/10 pt-3">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="scope-ch1-trigger" className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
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
                    className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold cursor-pointer ${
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
              id="scope-ch1-trigger"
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
            <p className="text-[10px] text-slate-400 leading-snug">
              Drag inside the wave to lock/stop (<strong className="text-emerald-300">TRIG&apos;D</strong>), or outside to let it roll (<strong className="text-rose-300">UNTRIG</strong>).
            </p>
          </div>
        </div>
      )}

      {/* CH2 CONTROLS */}
      {panelTab === 'ch2' && (
        <div className="space-y-3.5">
          <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#0D1C36] px-3 py-2">
            <div>
              <div className="text-xs font-bold text-emerald-300">Channel 2 Display</div>
              <div className="text-[10px] text-slate-400">Dual-trace phase &amp; signal comparison</div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.ch2Enabled}
              onClick={() => onChange((prev) => ({ ...prev, ch2Enabled: !prev.ch2Enabled }))}
              className={`relative h-6 w-11 rounded-full transition-colors cursor-pointer ${
                settings.ch2Enabled ? 'bg-emerald-500' : 'bg-slate-700'
              }`}
            >
              <span
                className={`absolute top-1 left-1 h-4 w-4 rounded-full bg-white transition-transform ${
                  settings.ch2Enabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
              CH2 Coupling
            </span>
            <div className="flex gap-1">
              {(['DC', 'AC', 'GND'] as CouplingMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={settings.ch2Coupling === mode}
                  onClick={() => onChange((prev) => ({ ...prev, ch2Coupling: mode }))}
                  className={`rounded px-2 py-0.5 font-mono text-[10px] font-bold cursor-pointer ${
                    settings.ch2Coupling === mode
                      ? 'bg-emerald-400 text-[#040D1E]'
                      : 'border border-white/15 bg-[#0D1C36] text-slate-400 hover:text-white'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {WAVEFORM_OPTIONS.map((opt) => {
              const active = settings.ch2Waveform === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChange((prev) => ({ ...prev, ch2Waveform: opt.id, ch2Enabled: true }))}
                  className={`rounded-xl border px-3 py-1.5 text-left transition-all cursor-pointer ${
                    active
                      ? 'border-emerald-400 bg-emerald-500/15 text-white'
                      : 'border-white/10 bg-[#0D1C36] text-slate-300 hover:border-emerald-400/50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold">{opt.label}</span>
                    <span className="font-mono text-[10px] text-emerald-300">{opt.shortLabel}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {settings.ch2Waveform === 'square' && (
            <SliderField
              id="ch2-duty"
              label="CH2 Duty Cycle"
              valueText={`${settings.ch2DutyCycle}%`}
              min={10}
              max={90}
              step={1}
              value={settings.ch2DutyCycle}
              accent="accent-emerald-400"
              onChange={(v) => onChange((prev) => ({ ...prev, ch2DutyCycle: v, ch2Enabled: true }))}
            />
          )}

          <SliderField
            id="ch2-freq"
            label="CH2 Frequency"
            valueText={`${settings.ch2FrequencyHz} Hz`}
            min={50}
            max={25000}
            step={10}
            value={settings.ch2FrequencyHz}
            accent="accent-emerald-400"
            onChange={(v) => onChange((prev) => ({ ...prev, ch2FrequencyHz: v, ch2Enabled: true }))}
          />
          <SliderField
            id="ch2-amp"
            label="CH2 Amplitude"
            valueText={`${settings.ch2AmplitudeVp.toFixed(1)} Vp`}
            min={0.2}
            max={10}
            step={0.1}
            value={settings.ch2AmplitudeVp}
            accent="accent-emerald-400"
            onChange={(v) => onChange((prev) => ({ ...prev, ch2AmplitudeVp: v, ch2Enabled: true }))}
          />
          <SliderField
            id="ch2-phase"
            label="CH2 Phase Shift"
            valueText={`${settings.ch2PhaseDeg}°`}
            min={0}
            max={360}
            step={5}
            value={settings.ch2PhaseDeg}
            accent="accent-emerald-400"
            onChange={(v) => onChange((prev) => ({ ...prev, ch2PhaseDeg: v, ch2Enabled: true }))}
          />
          <SliderField
            id="ch2-offset"
            label="CH2 Offset"
            valueText={`${settings.ch2OffsetV >= 0 ? '+' : ''}${settings.ch2OffsetV.toFixed(1)} V`}
            min={-5}
            max={5}
            step={0.1}
            value={settings.ch2OffsetV}
            accent="accent-emerald-400"
            onChange={(v) => onChange((prev) => ({ ...prev, ch2OffsetV: v, ch2Enabled: true }))}
          />
          <SliderField
            id="ch2-volt-div"
            label="CH2 Volts / Div"
            valueText={formatVoltsPerDiv(settings.ch2VoltsPerDiv)}
            min={0}
            max={VOLT_DIV_STEPS.length - 1}
            step={1}
            value={ch2VoltDivIndex}
            accent="accent-emerald-400"
            onChange={(idx) =>
              onChange((prev) => ({
                ...prev,
                ch2VoltsPerDiv: VOLT_DIV_STEPS[idx] ?? prev.ch2VoltsPerDiv,
              }))
            }
          />
        </div>
      )}

      {/* TRIGGER & DUAL CURSORS */}
      {panelTab === 'trig' && (
        <div className="space-y-4">
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-300 block">
              Trigger Mode
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {(['auto', 'normal', 'single'] as TriggerMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={settings.triggerMode === mode}
                  onClick={() =>
                    onChange((prev) => ({
                      ...prev,
                      triggerMode: mode,
                      running: mode === 'single' ? false : prev.running,
                    }))
                  }
                  className={`rounded-lg border py-1.5 font-mono text-[11px] font-bold uppercase cursor-pointer ${
                    settings.triggerMode === mode
                      ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                      : 'border-white/10 bg-[#0D1C36] text-slate-400 hover:text-white'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1.5">
              <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-300 block">
                Source
              </span>
              <div className="flex gap-1">
                {(['ch1', 'ch2'] as TriggerSource[]).map((src) => (
                  <button
                    key={src}
                    type="button"
                    aria-pressed={settings.triggerSource === src}
                    onClick={() => onChange((prev) => ({ ...prev, triggerSource: src }))}
                    className={`flex-1 rounded py-1 font-mono text-[10.5px] font-bold uppercase cursor-pointer ${
                      settings.triggerSource === src
                        ? 'bg-[#38BDF8] text-[#040D1E]'
                        : 'border border-white/15 bg-[#0D1C36] text-slate-400 hover:text-white'
                    }`}
                  >
                    {src}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-300 block">
                Slope
              </span>
              <div className="flex gap-1">
                {(['rising', 'falling'] as TriggerSlope[]).map((slope) => (
                  <button
                    key={slope}
                    type="button"
                    aria-pressed={settings.triggerSlope === slope}
                    onClick={() => onChange((prev) => ({ ...prev, triggerSlope: slope }))}
                    className={`flex-1 rounded py-1 font-mono text-[10.5px] font-bold cursor-pointer ${
                      settings.triggerSlope === slope
                        ? 'bg-amber-400 text-[#040D1E]'
                        : 'border border-white/15 bg-[#0D1C36] text-slate-400 hover:text-white'
                    }`}
                  >
                    {slope === 'rising' ? '↑ Rise' : '↓ Fall'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <SliderField
            id="scope-trigger"
            label="Trigger Level"
            valueText={`${settings.triggerLevelV >= 0 ? '+' : ''}${settings.triggerLevelV.toFixed(1)} V`}
            min={-10}
            max={10}
            step={0.1}
            value={settings.triggerLevelV}
            accent="accent-amber-400"
            onChange={(v) => onChange((prev) => ({ ...prev, triggerLevelV: v }))}
          />

          <div className="border-t border-white/10 pt-3 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-[#60A5FA]">Dual Cursors (A / B)</div>
                <div className="text-[10px] text-slate-400">Measure exact ΔT, 1/ΔT, and ΔV</div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.cursorsEnabled}
                onClick={() =>
                  onChange((prev) => ({ ...prev, cursorsEnabled: !prev.cursorsEnabled }))
                }
                className={`relative h-6 w-11 rounded-full transition-colors cursor-pointer ${
                  settings.cursorsEnabled ? 'bg-[#4A7EB8]' : 'bg-slate-700'
                }`}
              >
                <span
                  className={`absolute top-1 left-1 h-4 w-4 rounded-full bg-white transition-transform ${
                    settings.cursorsEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {settings.cursorsEnabled && (
              <div className="space-y-2.5">
                <SliderField
                  id="cursor-ax"
                  label="Time Cursor A"
                  valueText={`${Math.round(dualCursors.aX * 100)}%`}
                  min={0.02}
                  max={0.98}
                  step={0.01}
                  value={dualCursors.aX}
                  accent="accent-blue-400"
                  onChange={(v) => onCursorsChange((p) => ({ ...p, aX: v }))}
                />
                <SliderField
                  id="cursor-bx"
                  label="Time Cursor B"
                  valueText={`${Math.round(dualCursors.bX * 100)}%`}
                  min={0.02}
                  max={0.98}
                  step={0.01}
                  value={dualCursors.bX}
                  accent="accent-amber-400"
                  onChange={(v) => onCursorsChange((p) => ({ ...p, bX: v }))}
                />
                <SliderField
                  id="cursor-ay"
                  label="Volt Cursor A"
                  valueText={`${Math.round((1 - dualCursors.aY) * 100)}%`}
                  min={0.02}
                  max={0.98}
                  step={0.01}
                  value={dualCursors.aY}
                  accent="accent-blue-400"
                  onChange={(v) => onCursorsChange((p) => ({ ...p, aY: v }))}
                />
                <SliderField
                  id="cursor-by"
                  label="Volt Cursor B"
                  valueText={`${Math.round((1 - dualCursors.bY) * 100)}%`}
                  min={0.02}
                  max={0.98}
                  step={0.01}
                  value={dualCursors.bY}
                  accent="accent-amber-400"
                  onChange={(v) => onCursorsChange((p) => ({ ...p, bY: v }))}
                />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function SliderField({
  id,
  label,
  valueText,
  min,
  max,
  step,
  value,
  accent = 'accent-[#38BDF8]',
  onChange,
}: {
  id: string;
  label: string;
  valueText: string;
  min: number;
  max: number;
  step: number;
  value: number;
  accent?: string;
  onChange: (value: number) => void;
}) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <label htmlFor={id} className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
          {label}
        </label>
        <span className="font-mono text-xs font-semibold text-sky-200 tabular-nums">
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
        className={`w-full ${accent} cursor-pointer`}
      />
    </div>
  );
}
