'use client';

import React, { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Activity,
  Gauge,
  Radio,
  Zap,
} from 'lucide-react';
import { computeRadix2Fft, formatFrequency } from '@/lib/virtual-lab/signalEngine';
import type {
  CircuitGraph,
  DcSolveResult,
  TransientSolveResult,
} from '@/lib/virtual-lab/circuits/types';

type ConsoleTab = 'summary' | 'nodes' | 'branches' | 'waveforms' | 'instruments';

interface SimulationConsoleProps {
  dark: boolean;
  graph: CircuitGraph;
  dcResult: DcSolveResult | null;
  transientResult: TransientSolveResult | null;
  onInjectPsuVoltage: (v: number) => void;
  psuVoltage: number;
  onPsuVoltageChange: (v: number) => void;
}

function computeNodeFft(transientResult: TransientSolveResult | null, nodeId: number) {
  if (!transientResult?.ok || transientResult.samples.length < 32) return null;
  const samples = transientResult.samples;
  const n = 256;
  const re = new Float64Array(n);
  const im = new Float64Array(n);
  const values = samples.map((s) => s.nodeVoltages[nodeId] ?? 0);
  const mean = values.reduce((a, b) => a + b, 0) / values.length;

  for (let i = 0; i < n; i++) {
    const idx = Math.min(samples.length - 1, Math.floor((i / n) * samples.length));
    const win = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (n - 1)));
    re[i] = (values[idx] - mean) * win;
  }
  computeRadix2Fft(re, im);

  const sampleRate = (1 / transientResult.dtSec) * (samples.length / n);
  const bins: { freq: number; mag: number }[] = [];
  let peakFreq = 0;
  let peakMag = 0;
  for (let k = 1; k < n / 2; k++) {
    const mag = (2 * Math.hypot(re[k], im[k])) / (n * 0.5);
    const freq = (k * sampleRate) / n;
    bins.push({ freq, mag });
    if (mag > peakMag) {
      peakMag = mag;
      peakFreq = freq;
    }
  }
  return { bins: bins.slice(0, 48), peakFreq, peakMag };
}

export function SimulationConsole({
  dark,
  graph,
  dcResult,
  transientResult,
  onInjectPsuVoltage,
  psuVoltage,
  onPsuVoltageChange,
}: SimulationConsoleProps) {
  const [tab, setTab] = useState<ConsoleTab>('summary');
  const [dmmNodeA, setDmmNodeA] = useState<number>(1);
  const [dmmNodeB, setDmmNodeB] = useState<number>(0);
  const [selectedProbeNode, setSelectedProbeNode] = useState<number | null>(null);

  const nonZeroNodes = graph.nodeIds.filter((id) => id !== 0);
  const fallbackNode = nonZeroNodes.length > 0 ? nonZeroNodes[nonZeroNodes.length - 1] : 1;
  const activePlotNode =
    selectedProbeNode !== null && nonZeroNodes.includes(selectedProbeNode)
      ? selectedProbeNode
      : fallbackNode;

  // Real FFT computed over the simulated transient waveform using Phase 1's computeRadix2Fft
  const fftPreview =
    tab === 'instruments' ? computeNodeFft(transientResult, activePlotNode) : null;

  const panelBg = dark
    ? 'bg-[#061022] border-white/10 text-slate-100'
    : 'bg-slate-50 border-slate-200 text-[#081938]';

  const dmmVoltage =
    dcResult?.ok
      ? (dcResult.nodeVoltages[dmmNodeA] ?? 0) - (dcResult.nodeVoltages[dmmNodeB] ?? 0)
      : null;

  return (
    <div className={`border-t ${panelBg} shrink-0`}>
      {/* Console Tab Header */}
      <div className={`flex flex-wrap items-center justify-between gap-2 border-b px-3 sm:px-4 py-1.5 ${dark ? 'border-white/10 bg-[#081326]' : 'border-slate-200 bg-white'}`}>
        <div className="flex flex-wrap items-center gap-1" role="tablist">
          {(
            [
              { id: 'summary', label: 'Summary & Console' },
              { id: 'nodes', label: 'Node Voltages' },
              { id: 'branches', label: 'Branches & Power' },
              { id: 'waveforms', label: 'Transient Waveforms' },
              { id: 'instruments', label: 'Instrument Bridge' },
            ] as { id: ConsoleTab; label: string }[]
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                tab === t.id
                  ? 'bg-[#1D4ED8] text-white'
                  : dark
                  ? 'text-slate-400 hover:bg-white/5 hover:text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 font-mono text-[10.5px]">
          {dcResult?.ok ? (
            <span className="inline-flex items-center gap-1 text-emerald-500 font-semibold">
              <CheckCircle2 className="h-3.5 w-3.5" />
              SOLVED ({dcResult.matrixSize}×{dcResult.matrixSize} MNA)
            </span>
          ) : dcResult ? (
            <span className="inline-flex items-center gap-1 text-rose-500 font-semibold">
              <AlertCircle className="h-3.5 w-3.5" />
              {dcResult.status.toUpperCase()}
            </span>
          ) : null}
        </div>
      </div>

      {/* Body */}
      <div className="p-3 sm:p-4 max-h-56 overflow-y-auto text-xs">
        {tab === 'summary' && (
          <div className="space-y-3">
            {dcResult?.ok && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <StatBox dark={dark} label="Source Power" value={`${(dcResult.totalSourcePowerW * 1000).toFixed(2)} mW`} />
                <StatBox dark={dark} label="Dissipated" value={`${(dcResult.totalDissipatedPowerW * 1000).toFixed(2)} mW`} />
                <StatBox dark={dark} label="Max KCL Error" value={`${dcResult.kclMaxErrorA.toExponential(1)} A`} />
                <StatBox dark={dark} label="Iterations" value={`${dcResult.iterations} (${dcResult.matrixSize} eqs)`} />
              </div>
            )}

            {(dcResult?.diagnostics ?? graph.diagnostics).length === 0 ? (
              <p className="text-emerald-500 font-medium">
                No topology errors or warnings detected. Circuit is ready for analysis.
              </p>
            ) : (
              <div className="space-y-1.5">
                {(dcResult?.diagnostics ?? graph.diagnostics).map((d, i) => (
                  <div
                    key={`${d.code}-${i}`}
                    className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-[11.5px] ${
                      d.severity === 'error'
                        ? dark
                          ? 'border-rose-500/40 bg-rose-950/35 text-rose-200'
                          : 'border-rose-200 bg-rose-50 text-rose-900'
                        : dark
                        ? 'border-amber-400/35 bg-amber-950/25 text-amber-200'
                        : 'border-amber-200 bg-amber-50 text-amber-900'
                    }`}
                  >
                    {d.severity === 'error' ? (
                      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    ) : (
                      <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <div className="font-semibold">{d.message}</div>
                      {d.suggestion && <div className="opacity-80 mt-0.5">{d.suggestion}</div>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'nodes' && (
          dcResult?.ok ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2">
              {Object.entries(dcResult.nodeVoltages).map(([id, v]) => (
                <div
                  key={id}
                  className={`rounded-lg border px-3 py-2 font-mono ${
                    dark ? 'border-white/10 bg-[#0A1830]' : 'border-slate-200 bg-white'
                  }`}
                >
                  <div className="text-[10px] opacity-65">
                    {Number(id) === 0 ? 'GND (0)' : `Node N${id}`}
                  </div>
                  <div className="text-sm font-bold text-[#38BDF8]">{v.toFixed(4)} V</div>
                </div>
              ))}
            </div>
          ) : (
            <p className="opacity-70">Run a valid DC simulation to inspect node voltages.</p>
          )
        )}

        {tab === 'branches' && (
          dcResult?.ok ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left font-mono text-[11px] border-collapse">
                <thead>
                  <tr className={`border-b ${dark ? 'border-white/10 text-slate-400' : 'border-slate-200 text-slate-500'}`}>
                    <th className="py-1.5 pr-3">Part</th>
                    <th className="py-1.5 pr-3">Voltage Drop</th>
                    <th className="py-1.5 pr-3">Current</th>
                    <th className="py-1.5 pr-3">Power</th>
                    <th className="py-1.5">State</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.values(dcResult.branchResults).map((br) => (
                    <tr key={br.componentId} className={`border-b ${dark ? 'border-white/5' : 'border-slate-100'}`}>
                      <td className="py-1.5 pr-3 font-bold">{br.label}</td>
                      <td className="py-1.5 pr-3">{br.voltageDropV.toFixed(4)} V</td>
                      <td className="py-1.5 pr-3 text-emerald-500">{(br.currentA * 1000).toFixed(3)} mA</td>
                      <td className="py-1.5 pr-3 text-amber-500">{(br.powerW * 1000).toFixed(3)} mW</td>
                      <td className="py-1.5 opacity-75">{br.stateLabel ?? '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="opacity-70">Run a valid DC simulation to view branch currents and power.</p>
          )
        )}

        {tab === 'waveforms' && (
          transientResult?.ok && transientResult.samples.length > 0 ? (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Activity className="h-3.5 w-3.5 text-[#38BDF8]" />
                  <span className="font-semibold">Probing Node:</span>
                  <select
                    value={activePlotNode}
                    onChange={(e) => setSelectedProbeNode(Number(e.target.value))}
                    className={`rounded border px-2 py-0.5 font-mono text-[11px] ${
                      dark ? 'bg-[#081326] border-white/15 text-white' : 'bg-white border-slate-300'
                    }`}
                  >
                    {nonZeroNodes.map((id) => (
                      <option key={id} value={id}>
                        N{id}
                      </option>
                    ))}
                  </select>
                </div>
                <span className="font-mono text-[10.5px] opacity-75">
                  Backward Euler · {(transientResult.durationSec * 1000).toFixed(2)} ms · {transientResult.samples.length} pts
                </span>
              </div>
              <TransientMiniPlot samples={transientResult.samples} nodeId={activePlotNode} />
            </div>
          ) : (
            <p className="opacity-70">
              Switch simulation mode to <strong>Transient</strong> and click <strong>Run Simulation</strong> to view RC/RL/AC waveforms.
            </p>
          )
        )}

        {tab === 'instruments' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* DMM Bridge */}
            <div className={`rounded-xl border p-3 space-y-2 ${dark ? 'border-white/10 bg-[#0A1830]' : 'border-slate-200 bg-white'}`}>
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#38BDF8]">
                <Gauge className="h-3.5 w-3.5" />
                <span>DMM Two-Node Probe</span>
              </div>
              <div className="flex items-center gap-1.5 text-[11px]">
                <select
                  aria-label="DMM positive node"
                  value={dmmNodeA}
                  onChange={(e) => setDmmNodeA(Number(e.target.value))}
                  className={`flex-1 rounded border px-1.5 py-1 font-mono ${dark ? 'bg-[#040D1E] border-white/15' : 'bg-slate-50 border-slate-300'}`}
                >
                  {graph.nodeIds.map((id) => (
                    <option key={id} value={id}>{id === 0 ? 'GND' : `N${id}`}</option>
                  ))}
                </select>
                <span>−</span>
                <select
                  aria-label="DMM negative node"
                  value={dmmNodeB}
                  onChange={(e) => setDmmNodeB(Number(e.target.value))}
                  className={`flex-1 rounded border px-1.5 py-1 font-mono ${dark ? 'bg-[#040D1E] border-white/15' : 'bg-slate-50 border-slate-300'}`}
                >
                  {graph.nodeIds.map((id) => (
                    <option key={id} value={id}>{id === 0 ? 'GND' : `N${id}`}</option>
                  ))}
                </select>
              </div>
              <div className="font-mono text-xl font-bold text-[#38BDF8]">
                {dmmVoltage !== null ? `${dmmVoltage.toFixed(4)} V` : '—'}
              </div>
            </div>

            {/* DC PSU Inject */}
            <div className={`rounded-xl border p-3 space-y-2 ${dark ? 'border-white/10 bg-[#0A1830]' : 'border-slate-200 bg-white'}`}>
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-400">
                <Zap className="h-3.5 w-3.5" />
                <span>DC Power Supply Inject</span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min={0}
                  max={30}
                  step={0.5}
                  value={psuVoltage}
                  onChange={(e) => onPsuVoltageChange(Number(e.target.value))}
                  className="flex-1 accent-amber-400"
                />
                <span className="font-mono text-xs font-bold">{psuVoltage.toFixed(1)} V</span>
              </div>
              <button
                type="button"
                onClick={() => onInjectPsuVoltage(psuVoltage)}
                className="w-full rounded-lg bg-amber-500 px-3 py-1.5 text-[11px] font-bold text-[#061022] hover:bg-amber-400 cursor-pointer"
              >
                Apply to DC Source(s)
              </button>
            </div>

            {/* Spectrum FFT Bridge */}
            <div className={`rounded-xl border p-3 space-y-2 ${dark ? 'border-white/10 bg-[#0A1830]' : 'border-slate-200 bg-white'}`}>
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                <Radio className="h-3.5 w-3.5" />
                <span>FFT Spectrum (Node N{activePlotNode})</span>
              </div>
              {fftPreview ? (
                <>
                  <div className="font-mono text-[11px] opacity-85">
                    Peak: <strong className="text-amber-400">{formatFrequency(fftPreview.peakFreq)}</strong> ({fftPreview.peakMag.toFixed(2)} V)
                  </div>
                  <svg viewBox="0 0 200 44" className="w-full h-11 rounded bg-[#020813] border border-[#2A4A72]">
                    {fftPreview.bins.map((b, i) => {
                      const h = fftPreview.peakMag > 0 ? (b.mag / fftPreview.peakMag) * 36 : 0;
                      return (
                        <rect
                          key={i}
                          x={i * (200 / fftPreview.bins.length)}
                          y={42 - h}
                          width={3}
                          height={Math.max(1, h)}
                          fill="#FBBF24"
                        />
                      );
                    })}
                  </svg>
                </>
              ) : (
                <p className="text-[11px] opacity-70">
                  Run Transient Analysis to compute the live Radix-2 FFT of Node N{activePlotNode}.
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function StatBox({ dark, label, value }: { dark: boolean; label: string; value: string }) {
  return (
    <div className={`rounded-lg border px-3 py-2 ${dark ? 'border-white/10 bg-[#0A1830]' : 'border-slate-200 bg-white'}`}>
      <div className="text-[9.5px] font-semibold uppercase tracking-wider opacity-65">{label}</div>
      <div className="font-mono text-sm font-bold text-[#38BDF8]">{value}</div>
    </div>
  );
}

function TransientMiniPlot({
  samples,
  nodeId,
}: {
  samples: TransientSolveResult['samples'];
  nodeId: number;
}) {
  const w = 680;
  const h = 115;
  const padL = 44;
  const padR = 14;
  const padT = 10;
  const padB = 22;
  const innerW = w - padL - padR;
  const innerH = h - padT - padB;

  const ys = samples.map((s) => s.nodeVoltages[nodeId] ?? 0);
  const rawMin = Math.min(0, ...ys);
  const rawMax = Math.max(1, ...ys);
  const span = Math.max(0.5, rawMax - rawMin);
  const tMax = samples[samples.length - 1]?.t ?? 1;

  const pts = samples
    .map((s, i) => {
      const x = padL + (s.t / tMax) * innerW;
      const y = padT + innerH - ((ys[i] - rawMin) / span) * innerH;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-32 rounded-lg border border-[#2A4A72] bg-[#020813]">
      <rect x={padL} y={padT} width={innerW} height={innerH} fill="#041021" stroke="rgba(74,126,184,0.3)" />
      {[0, 0.5, 1].map((frac) => {
        const y = padT + frac * innerH;
        const val = rawMax - frac * span;
        return (
          <g key={frac}>
            <line x1={padL} x2={padL + innerW} y1={y} y2={y} stroke="rgba(74,126,184,0.18)" />
            <text x={padL - 5} y={y + 3} fontSize="8.5" fill="#94A3B8" textAnchor="end" fontFamily="monospace">
              {val.toFixed(1)}V
            </text>
          </g>
        );
      })}
      <text x={padL} y={h - 6} fontSize="8.5" fill="#94A3B8" fontFamily="monospace">0 ms</text>
      <text x={padL + innerW} y={h - 6} fontSize="8.5" fill="#94A3B8" textAnchor="end" fontFamily="monospace">
        {(tMax * 1000).toFixed(2)} ms
      </text>
      <polyline points={pts} fill="none" stroke="#38BDF8" strokeWidth="2.2" strokeLinejoin="round" />
    </svg>
  );
}
