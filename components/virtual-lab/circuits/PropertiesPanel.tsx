'use client';

import React from 'react';
import { RotateCw, Trash2, BookOpen, Cpu } from 'lucide-react';
import { getComponentDef } from '@/lib/virtual-lab/circuits/componentCatalog';
import type {
  CircuitComponentInstance,
  DcSolveResult,
  StarterCircuit,
  TransientConfig,
} from '@/lib/virtual-lab/circuits/types';

interface PropertiesPanelProps {
  dark: boolean;
  learningMode: boolean;
  selectedComponent: CircuitComponentInstance | null;
  selectedWireId: string | null;
  dcResult: DcSolveResult | null;
  simMode: 'dc' | 'transient';
  onSimModeChange: (m: 'dc' | 'transient') => void;
  transientConfig: TransientConfig;
  onTransientConfigChange: (patch: Partial<TransientConfig>) => void;
  onUpdateComponentParam: (id: string, key: string, value: number | string | boolean) => void;
  onUpdateComponentLabel: (id: string, label: string) => void;
  onRotateComponent: (id: string) => void;
  onDeleteSelected: () => void;
  activeStarter: StarterCircuit | null;
  observations: string;
  onObservationsChange: (val: string) => void;
}

export function PropertiesPanel({
  dark,
  learningMode,
  selectedComponent,
  selectedWireId,
  dcResult,
  simMode,
  onSimModeChange,
  transientConfig,
  onTransientConfigChange,
  onUpdateComponentParam,
  onUpdateComponentLabel,
  onRotateComponent,
  onDeleteSelected,
  activeStarter,
  observations,
  onObservationsChange,
}: PropertiesPanelProps) {
  const panelBg = dark
    ? 'bg-[#081326] border-white/10 text-slate-100'
    : 'bg-white border-slate-200 text-[#081938]';
  const cardBg = dark
    ? 'bg-[#0D1C36] border-white/10'
    : 'bg-slate-50 border-slate-200';
  const inputCls = dark
    ? 'bg-[#040D1E] border-white/15 text-white focus:border-[#38BDF8]'
    : 'bg-white border-slate-300 text-[#081938] focus:border-[#1D4ED8]';

  const def = selectedComponent ? getComponentDef(selectedComponent.type) : null;
  const br = selectedComponent && dcResult?.ok ? dcResult.branchResults[selectedComponent.id] : null;

  return (
    <aside className={`flex flex-col border-l ${panelBg} w-full lg:w-72 shrink-0 overflow-y-auto`}>
      <div className="p-3.5 space-y-4">
        {/* Simulation Mode */}
        <div className={`rounded-xl border p-3 space-y-2.5 ${cardBg}`}>
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#38BDF8]">
            <Cpu className="h-3.5 w-3.5" />
            <span>Simulation Settings</span>
          </div>

          <div className="grid grid-cols-2 gap-1 rounded-lg bg-black/15 p-1">
            {(['dc', 'transient'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => onSimModeChange(m)}
                className={`rounded-md py-1.5 text-[11px] font-bold uppercase cursor-pointer transition-colors ${
                  simMode === m
                    ? 'bg-[#1D4ED8] text-white'
                    : dark
                    ? 'text-slate-400 hover:text-white'
                    : 'text-slate-600 hover:text-[#081938]'
                }`}
              >
                {m === 'dc' ? 'DC MNA' : 'Transient'}
              </button>
            ))}
          </div>

          {simMode === 'transient' && (
            <div className="space-y-2 pt-1 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <label className="space-y-1 block">
                  <span className="text-[10px] font-semibold uppercase opacity-75">Duration (ms)</span>
                  <input
                    type="number"
                    min={0.5}
                    max={500}
                    step={1}
                    value={Number((transientConfig.durationSec * 1000).toFixed(2))}
                    onChange={(e) => {
                      const ms = Number(e.target.value);
                      if (Number.isFinite(ms) && ms >= 0.1) {
                        onTransientConfigChange({ durationSec: ms / 1000 });
                      }
                    }}
                    className={`w-full rounded border px-2 py-1 font-mono text-xs ${inputCls}`}
                  />
                </label>
                <label className="space-y-1 block">
                  <span className="text-[10px] font-semibold uppercase opacity-75">Step dt (ms)</span>
                  <input
                    type="number"
                    min={0.005}
                    max={10}
                    step={0.05}
                    value={Number((transientConfig.stepSec * 1000).toFixed(4))}
                    onChange={(e) => {
                      const ms = Number(e.target.value);
                      if (Number.isFinite(ms) && ms >= 0.001) {
                        onTransientConfigChange({ stepSec: ms / 1000 });
                      }
                    }}
                    className={`w-full rounded border px-2 py-1 font-mono text-xs ${inputCls}`}
                  />
                </label>
              </div>
              <div className="space-y-1.5 text-[10.5px] opacity-90">
                <label className="flex items-center justify-between gap-2">
                  <span className="opacity-75">Solver</span>
                  <select
                    aria-label="Numerical integration method"
                    value={transientConfig.method}
                    onChange={(e) =>
                      onTransientConfigChange({
                        method: e.target.value as 'trapezoidal' | 'backward-euler',
                      })
                    }
                    className={`rounded border px-1.5 py-0.5 font-mono text-[10px] ${inputCls}`}
                  >
                    <option value="trapezoidal">Trapezoidal (2nd-order)</option>
                    <option value="backward-euler">Backward Euler (1st-order)</option>
                  </select>
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(transientConfig.useSignalGenerator)}
                    onChange={(e) =>
                      onTransientConfigChange({ useSignalGenerator: e.target.checked })
                    }
                    className="accent-[#38BDF8]"
                  />
                  <span>Sync Signal Gen</span>
                </label>
              </div>
            </div>
          )}
        </div>

        {/* Selected Wire */}
        {selectedWireId && !selectedComponent && (
          <div className={`rounded-xl border p-3 space-y-2 ${cardBg}`}>
            <div className="text-xs font-bold">Wire Selected</div>
            <p className="text-[11px] opacity-75">Click below or press Delete to remove this connection.</p>
            <button
              type="button"
              onClick={onDeleteSelected}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-500 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete Wire</span>
            </button>
          </div>
        )}

        {/* Selected Component Properties */}
        {selectedComponent && def ? (
          <div className={`rounded-xl border p-3 space-y-3 ${cardBg}`}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-xs font-bold">{def.name}</div>
                <div className="text-[10.5px] opacity-70">{def.description}</div>
              </div>
            </div>

            <label className="space-y-1 block">
              <span className="text-[10px] font-semibold uppercase opacity-75">Component Label</span>
              <input
                type="text"
                value={selectedComponent.label}
                onChange={(e) => onUpdateComponentLabel(selectedComponent.id, e.target.value)}
                className={`w-full rounded border px-2 py-1 font-mono text-xs ${inputCls}`}
              />
            </label>

            {def.properties.map((prop) => {
              const rawVal = selectedComponent.params[prop.key];
              if (prop.type === 'boolean') {
                return (
                  <label key={prop.key} className="flex items-center justify-between text-xs font-medium cursor-pointer">
                    <span>{prop.label}</span>
                    <input
                      type="checkbox"
                      checked={Boolean(rawVal)}
                      onChange={(e) =>
                        onUpdateComponentParam(selectedComponent.id, prop.key, e.target.checked)
                      }
                      className="h-4 w-4 accent-[#38BDF8]"
                    />
                  </label>
                );
              }
              if (prop.type === 'select') {
                return (
                  <label key={prop.key} className="space-y-1 block">
                    <span className="text-[10px] font-semibold uppercase opacity-75">{prop.label}</span>
                    <select
                      value={String(rawVal ?? '')}
                      onChange={(e) =>
                        onUpdateComponentParam(selectedComponent.id, prop.key, e.target.value)
                      }
                      className={`w-full rounded border px-2 py-1.5 text-xs ${inputCls}`}
                    >
                      {prop.options?.map((o) => (
                        <option key={o.value} value={o.value} className={dark ? 'bg-[#081326]' : 'bg-white'}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                  </label>
                );
              }
              return (
                <label key={prop.key} className="space-y-1 block">
                  <div className="flex items-center justify-between text-[10px] font-semibold uppercase opacity-75">
                    <span>{prop.label}</span>
                    {prop.unit && <span className="font-mono">{prop.unit}</span>}
                  </div>
                  <input
                    type="number"
                    min={prop.min}
                    max={prop.max}
                    step={prop.step}
                    value={Number(rawVal ?? 0)}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (Number.isFinite(val)) {
                        onUpdateComponentParam(selectedComponent.id, prop.key, val);
                      }
                    }}
                    className={`w-full rounded border px-2 py-1 font-mono text-xs ${inputCls}`}
                  />
                </label>
              );
            })}

            {br && (
              <div className={`rounded-lg border p-2.5 text-[11px] font-mono space-y-1 ${dark ? 'border-emerald-400/25 bg-emerald-950/25' : 'border-emerald-200 bg-emerald-50/70'}`}>
                <div className="text-[9.5px] uppercase font-bold tracking-wider opacity-70">Live DC Values</div>
                <div className="flex justify-between">
                  <span>Voltage Drop</span>
                  <strong>{br.voltageDropV.toFixed(3)} V</strong>
                </div>
                <div className="flex justify-between">
                  <span>Current</span>
                  <strong>{(br.currentA * 1000).toFixed(3)} mA</strong>
                </div>
                <div className="flex justify-between">
                  <span>Power</span>
                  <strong>{(br.powerW * 1000).toFixed(3)} mW</strong>
                </div>
                {br.stateLabel && (
                  <div className="flex justify-between">
                    <span>State</span>
                    <strong>{br.stateLabel}</strong>
                  </div>
                )}
              </div>
            )}

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => onRotateComponent(selectedComponent.id)}
                className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
                  dark ? 'border-white/15 hover:bg-white/10' : 'border-slate-300 hover:bg-slate-100'
                }`}
              >
                <RotateCw className="h-3.5 w-3.5" />
                <span>Rotate</span>
              </button>
              <button
                type="button"
                onClick={onDeleteSelected}
                className="inline-flex items-center justify-center gap-1 rounded-lg bg-rose-600/90 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-500 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete</span>
              </button>
            </div>
          </div>
        ) : !selectedWireId ? (
          <div className={`rounded-xl border border-dashed p-3.5 text-xs opacity-75 ${cardBg}`}>
            Click any component on the canvas to edit its value, rotate, or inspect live electrical results.
          </div>
        ) : null}

        {/* Learning Mode Panel */}
        {learningMode && activeStarter && (
          <div className={`rounded-xl border p-3 space-y-2.5 ${dark ? 'border-sky-400/30 bg-sky-950/25' : 'border-blue-200 bg-blue-50/70'}`}>
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#38BDF8]">
              <BookOpen className="h-3.5 w-3.5" />
              <span>Learning Guide</span>
            </div>
            <p className="text-[11.5px] leading-relaxed opacity-90">{activeStarter.description}</p>
            <div className="space-y-1">
              {activeStarter.formulas.map((f) => (
                <div
                  key={f}
                  className={`rounded px-2 py-1 font-mono text-[10.5px] font-semibold ${
                    dark ? 'bg-black/30 text-sky-200' : 'bg-white text-[#081938] border border-blue-200/70'
                  }`}
                >
                  {f}
                </div>
              ))}
            </div>
            <ol className="list-decimal list-inside space-y-1 text-[11px] opacity-85">
              {activeStarter.guidedSteps.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ol>
            <div className="pt-1 text-[10.5px] font-semibold text-emerald-500">
              Expected: {activeStarter.expectedSummary}
            </div>
          </div>
        )}

        {/* Lab Observations Note (included in exported reports) */}
        <div className="space-y-1">
          <label htmlFor="circuit-obs" className="text-[10px] font-bold uppercase tracking-wider opacity-70 block">
            Observations (for Report)
          </label>
          <textarea
            id="circuit-obs"
            rows={3}
            value={observations}
            onChange={(e) => onObservationsChange(e.target.value)}
            placeholder="Write measured observations or conclusion…"
            className={`w-full rounded-lg border px-2.5 py-1.5 text-xs focus:outline-none ${inputCls}`}
          />
        </div>
      </div>
    </aside>
  );
}
