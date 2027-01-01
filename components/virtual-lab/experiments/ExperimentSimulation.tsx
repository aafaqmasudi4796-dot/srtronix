'use client';

import React from 'react';
import Link from 'next/link';
import { RotateCcw, ExternalLink, Activity, Cpu } from 'lucide-react';
import { getTerminalGridPos } from '@/lib/virtual-lab/circuits/circuitGraph';
import {
  GRID_SIZE,
  type CircuitComponentInstance,
  type DcSolveResult,
  type TransientSolveResult,
  type WireConnection,
} from '@/lib/virtual-lab/circuits/types';
import type {
  ExperimentTheoryRow,
  LabExperimentDef,
} from '@/lib/virtual-lab/experiments/experimentTypes';
import { CircuitSymbol, getComponentValueBadge } from '../circuits/CircuitSymbols';

interface ExperimentSimulationProps {
  experiment: LabExperimentDef;
  components: CircuitComponentInstance[];
  wires: WireConnection[];
  dcResult: DcSolveResult | null;
  transientResult: TransientSolveResult | null;
  comparisonRows: ExperimentTheoryRow[];
  learningMode: boolean;
  onParamChange: (componentId: string, key: string, value: number) => void;
  onReset: () => void;
}

export function ExperimentSimulation({
  experiment,
  components,
  wires,
  dcResult,
  transientResult,
  comparisonRows,
  learningMode,
  onParamChange,
  onReset,
}: ExperimentSimulationProps) {
  const compMap = new Map(components.map((c) => [c.id, c]));

  // Auto-frame SVG schematic tightly around actual components (extra left pad for vertical source labels)
  const hasVertSource = components.some(
    (c) =>
      (c.type === 'dc-source' || c.type === 'ac-source' || c.type === 'current-source') &&
      (c.rotation === 0 || c.rotation === 180)
  );
  const minGx = Math.min(...components.map((c) => c.gx)) - (hasVertSource ? 5 : 4);
  const maxGx = Math.max(...components.map((c) => c.gx)) + 4;
  const minGy = Math.min(...components.map((c) => c.gy)) - 3;
  const maxGy = Math.max(...components.map((c) => c.gy)) + 3;
  const vbX = minGx * GRID_SIZE;
  const vbY = minGy * GRID_SIZE;
  const vbW = (maxGx - minGx) * GRID_SIZE;
  const vbH = (maxGy - minGy) * GRID_SIZE;

  // Determine transient node to plot
  let plotNodeId = 1;
  if (transientResult?.ok && transientResult.samples.length > 0) {
    if (experiment.slug === 'rc-charging-discharging' || experiment.slug === 'ac-signal-analysis-frequency-response' || experiment.slug === 'rectifier-circuits') {
      const last = transientResult.samples[transientResult.samples.length - 1];
      const keys = Object.keys(last.nodeVoltages).map(Number).filter((k) => k !== 0);
      plotNodeId = keys[keys.length - 1] ?? 1;
    } else if (experiment.slug === 'rl-transient-response') {
      const last = transientResult.samples[transientResult.samples.length - 1];
      const keys = Object.keys(last.nodeVoltages).map(Number).filter((k) => k !== 0);
      plotNodeId = keys[keys.length - 1] ?? 1;
    }
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 sm:px-5 py-3">
        <div className="flex items-center gap-2">
          <Cpu className="h-4 w-4 text-[#1D4ED8]" />
          <span className="text-xs font-bold uppercase tracking-wider text-[#081938]">
            Live Simulation ({experiment.simMode === 'dc' ? 'DC MNA Solver' : `Transient · ${experiment.transientMethod ?? 'trapezoidal'}`})
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#081938] hover:bg-slate-100 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>

          <Link
            href={`/virtual-lab/circuits?experiment=${experiment.slug}`}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#081938] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1D4ED8] transition-colors"
          >
            <span>Open Editable Circuit</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Interactive Split: Schematic + Live Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Schematic Canvas */}
        <div className="lg:col-span-7 bg-[#040D1E] p-3 border-b lg:border-b-0 lg:border-r border-slate-200 flex items-center justify-center">
          <svg
            viewBox={`${vbX} ${vbY} ${vbW} ${vbH}`}
            className="w-full h-auto max-h-[340px]"
            role="img"
            aria-label={`Interactive schematic diagram for ${experiment.title}`}
          >
            {wires.map((w) => {
              const c1 = compMap.get(w.from.componentId);
              const c2 = compMap.get(w.to.componentId);
              if (!c1 || !c2) return null;
              const p1 = getTerminalGridPos(c1, w.from.terminalId);
              const p2 = getTerminalGridPos(c2, w.to.terminalId);
              if (!p1 || !p2) return null;
              const x1 = p1.gx * GRID_SIZE;
              const y1 = p1.gy * GRID_SIZE;
              const x2 = p2.gx * GRID_SIZE;
              const y2 = p2.gy * GRID_SIZE;
              const midX = (x1 + x2) / 2;
              const d = Math.abs(x1 - x2) < 1 || Math.abs(y1 - y2) < 1
                ? `M ${x1} ${y1} L ${x2} ${y2}`
                : `M ${x1} ${y1} L ${midX} ${y1} L ${midX} ${y2} L ${x2} ${y2}`;
              return (
                <path
                  key={w.id}
                  d={d}
                  stroke={learningMode ? '#22C55E' : '#60A5FA'}
                  strokeWidth={2.2}
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              );
            })}

            {components.map((comp) => {
              const br = dcResult?.ok ? dcResult.branchResults[comp.id] : undefined;
              const val = getComponentValueBadge(comp.type, comp.params);
              const isVertSource =
                (comp.type === 'dc-source' ||
                  comp.type === 'ac-source' ||
                  comp.type === 'current-source') &&
                (comp.rotation === 0 || comp.rotation === 180);
              const isRotatedVertical = comp.rotation === 90 || comp.rotation === 270;
              const isRoundMeter = comp.type === 'voltmeter' || comp.type === 'ammeter';
              const sideOffset = isRoundMeter ? 22 : 16;
              const labelX = isVertSource ? -28 : isRotatedVertical ? sideOffset : 0;
              const labelY = isVertSource ? -3 : isRotatedVertical ? -4 : -24;
              const labelAnchor = isVertSource ? 'end' : isRotatedVertical ? 'start' : 'middle';
              const valueX = isVertSource ? -28 : isRotatedVertical ? sideOffset : 0;
              const valueY = isVertSource ? 12 : isRotatedVertical ? 11 : 29;
              const valueAnchor = isVertSource ? 'end' : isRotatedVertical ? 'start' : 'middle';

              return (
                <g key={comp.id} transform={`translate(${comp.gx * GRID_SIZE}, ${comp.gy * GRID_SIZE})`}>
                  <g transform={`rotate(${comp.rotation})`}>
                    <CircuitSymbol
                      type={comp.type}
                      stroke="#E2E8F0"
                      accent="#38BDF8"
                      bg="#0A1830"
                      params={comp.params}
                      currentMa={br ? br.currentA * 1000 : 0}
                    />
                  </g>
                  <text
                    x={labelX}
                    y={labelY}
                    textAnchor={labelAnchor}
                    fontSize="10"
                    fontFamily="ui-monospace, monospace"
                    fontWeight="bold"
                    fill="#F8FAFC"
                  >
                    {comp.label}{val ? ` ${val}` : ''}
                  </text>
                  {br && comp.type !== 'ground' && (
                    <text
                      x={valueX}
                      y={valueY}
                      textAnchor={valueAnchor}
                      fontSize="9.5"
                      fontFamily="ui-monospace, monospace"
                      fontWeight="bold"
                      fill="#34D399"
                    >
                      {comp.type === 'voltmeter' || comp.type === 'oscilloscope-probe'
                        ? `${br.voltageDropV.toFixed(2)}V`
                        : `${(br.currentA * 1000).toFixed(2)}mA`}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Live Editable Sliders */}
        <div className="lg:col-span-5 p-4 sm:p-5 space-y-4 bg-white">
          <div className="text-xs font-bold uppercase tracking-wider text-[#081938]">
            Adjust Component Parameters
          </div>
          <div className="space-y-3.5">
            {experiment.editableParams.map((ep) => {
              const comp = compMap.get(ep.componentId);
              const val = Number(comp?.params[ep.paramKey] ?? ep.min);
              return (
                <div key={`${ep.componentId}-${ep.paramKey}`} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <label
                      htmlFor={`exp-${ep.componentId}-${ep.paramKey}`}
                      className="font-semibold text-slate-700"
                    >
                      {ep.label}
                    </label>
                    <span className="font-mono font-bold text-[#1D4ED8] tabular-nums">
                      {val} {ep.unit}
                    </span>
                  </div>
                  <input
                    id={`exp-${ep.componentId}-${ep.paramKey}`}
                    type="range"
                    min={ep.min}
                    max={ep.max}
                    step={ep.step}
                    value={val}
                    onChange={(e) =>
                      onParamChange(ep.componentId, ep.paramKey, Number(e.target.value))
                    }
                    className="w-full accent-[#1D4ED8] cursor-pointer"
                  />
                </div>
              );
            })}
          </div>

          {/* Quick Instrument Jump Buttons */}
          <div className="border-t border-slate-100 pt-3 flex flex-wrap gap-1.5">
            {experiment.instruments.map((inst) => (
              <Link
                key={inst}
                href={`/virtual-lab?instrument=${inst}`}
                className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-[#081938] hover:border-[#1D4ED8] hover:text-[#1D4ED8]"
              >
                Open {inst} →
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Transient Waveform Plot */}
      {experiment.simMode === 'transient' && transientResult?.ok && transientResult.samples.length > 0 && (
        <div className="border-t border-slate-200 bg-[#061022] p-4 space-y-2">
          <div className="flex items-center justify-between text-[11px] font-mono text-sky-300">
            <span className="inline-flex items-center gap-1.5">
              <Activity className="h-3.5 w-3.5" />
              {experiment.slug === 'rl-transient-response'
                ? 'Inductor Current I_L(t) [mA]'
                : `${experiment.probeTerminal?.label ?? `Node N${plotNodeId}`} Waveform [V]`}
            </span>
            <span className="text-slate-400">
              {transientResult.method.toUpperCase()} · {(transientResult.durationSec * 1000).toFixed(2)} ms · {transientResult.samples.length} pts
            </span>
          </div>
          <TransientExperimentPlot
            samples={transientResult.samples}
            nodeId={plotNodeId}
            isCurrent={experiment.slug === 'rl-transient-response'}
          />
        </div>
      )}

      {/* Theoretical vs Simulated Comparison Table */}
      {comparisonRows.length > 0 && (
        <div className="border-t border-slate-200 p-4 sm:p-5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#081938] mb-2.5">
            Theoretical vs Simulated Comparison
          </h4>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse font-mono">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-1.5 pr-4 font-sans font-semibold">Quantity</th>
                  <th className="py-1.5 pr-4">Simulated</th>
                  <th className="py-1.5 pr-4">Theoretical</th>
                  <th className="py-1.5 pr-4">Error %</th>
                  <th className="py-1.5 font-sans">Formula</th>
                </tr>
              </thead>
              <tbody>
                {comparisonRows.map((row) => {
                  const errPct =
                    Math.abs(row.theoretical) > 1e-6
                      ? (Math.abs(row.simulated - row.theoretical) / Math.abs(row.theoretical)) * 100
                      : 0;
                  return (
                    <tr key={row.label} className="border-b border-slate-100">
                      <td className="py-2 pr-4 font-sans font-semibold text-[#081938]">{row.label}</td>
                      <td className="py-2 pr-4 text-[#1D4ED8] font-bold">
                        {row.simulated.toFixed(3)} {row.unit}
                      </td>
                      <td className="py-2 pr-4 text-slate-700">
                        {row.theoretical.toFixed(3)} {row.unit}
                      </td>
                      <td className="py-2 pr-4 text-emerald-700 font-semibold">
                        {errPct.toFixed(3)}%
                      </td>
                      <td className="py-2 font-sans text-slate-500">{row.formulaNote}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Engineering Mode: Full Node & Branch Dump */}
      {!learningMode && dcResult?.ok && (
        <div className="border-t border-slate-200 bg-slate-50/70 p-4 sm:p-5 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold uppercase tracking-wider text-[#081938]">
              Engineering Diagnostics (MNA)
            </span>
            <span className="font-mono text-[11px] text-slate-600">
              Matrix {dcResult.matrixSize}×{dcResult.matrixSize} · KCL max err: {dcResult.kclMaxErrorA.toExponential(2)} A · Power: {(dcResult.totalDissipatedPowerW * 1000).toFixed(2)} mW
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-[11px] border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-1 pr-3">Part</th>
                  <th className="py-1 pr-3">Vdrop (V)</th>
                  <th className="py-1 pr-3">I (mA)</th>
                  <th className="py-1 pr-3">P (mW)</th>
                  <th className="py-1">State</th>
                </tr>
              </thead>
              <tbody>
                {Object.values(dcResult.branchResults).map((br) => (
                  <tr key={br.componentId} className="border-b border-slate-100">
                    <td className="py-1 pr-3 font-bold text-[#081938]">{br.label}</td>
                    <td className="py-1 pr-3">{br.voltageDropV.toFixed(4)}</td>
                    <td className="py-1 pr-3 text-emerald-700">{(br.currentA * 1000).toFixed(3)}</td>
                    <td className="py-1 pr-3 text-amber-700">{(br.powerW * 1000).toFixed(3)}</td>
                    <td className="py-1 text-slate-500">{br.stateLabel ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function TransientExperimentPlot({
  samples,
  nodeId,
  isCurrent,
}: {
  samples: TransientSolveResult['samples'];
  nodeId: number;
  isCurrent: boolean;
}) {
  const w = 700;
  const h = 140;
  const padL = 48;
  const padR = 14;
  const padT = 12;
  const padB = 24;
  const innerW = w - padL - padR;
  const innerH = h - padT - padB;

  const ys = samples.map((s) =>
    isCurrent ? (s.componentCurrents.l1 ?? 0) * 1000 : s.nodeVoltages[nodeId] ?? 0
  );
  const minY = Math.min(0, ...ys);
  const maxY = Math.max(1, ...ys);
  const span = Math.max(0.5, maxY - minY);
  const tMax = samples[samples.length - 1]?.t ?? 1;

  const pts = samples
    .map((s, i) => {
      const x = padL + (s.t / tMax) * innerW;
      const y = padT + innerH - ((ys[i] - minY) / span) * innerH;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto max-h-44 rounded border border-[#2A4A72] bg-[#020813]">
      <rect x={padL} y={padT} width={innerW} height={innerH} fill="#041021" stroke="rgba(74,126,184,0.3)" />
      {[0, 0.5, 1].map((frac) => {
        const y = padT + frac * innerH;
        const val = maxY - frac * span;
        return (
          <g key={frac}>
            <line x1={padL} x2={padL + innerW} y1={y} y2={y} stroke="rgba(74,126,184,0.18)" />
            <text x={padL - 6} y={y + 3} fontSize="9" fill="#94A3B8" textAnchor="end" fontFamily="monospace">
              {val.toFixed(1)}{isCurrent ? 'mA' : 'V'}
            </text>
          </g>
        );
      })}
      <text x={padL} y={h - 6} fontSize="9" fill="#94A3B8" fontFamily="monospace">0 ms</text>
      <text x={padL + innerW} y={h - 6} fontSize="9" fill="#94A3B8" textAnchor="end" fontFamily="monospace">
        {(tMax * 1000).toFixed(2)} ms
      </text>
      <polyline points={pts} fill="none" stroke={isCurrent ? '#34D399' : '#38BDF8'} strokeWidth="2.3" strokeLinejoin="round" />
    </svg>
  );
}
