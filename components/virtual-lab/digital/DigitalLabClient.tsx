'use client';

import React, { useState } from 'react';
import { Binary, CheckCircle2, Zap } from 'lucide-react';
import {
  BOOLEAN_SIMPLIFICATIONS,
  LOGIC_GATES,
  buildTruthTable,
  evalDemux1to2,
  evalFullAdder,
  evalGate,
  evalHalfAdder,
  evalMux2to1,
  evalSrLatch,
  type Bit,
  type GateType,
} from '@/lib/virtual-lab/digital/logicEngine';

type DigitalTab = 'gates' | 'simplification' | 'combinational' | 'flipflops';

function ToggleBit({ label, value, onToggle }: { label: string; value: Bit; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={value === 1}
      className={`flex items-center gap-2 rounded-lg border px-3.5 py-2 font-mono text-sm font-bold transition-colors cursor-pointer ${
        value === 1
          ? 'border-emerald-400 bg-emerald-500/20 text-emerald-300'
          : 'border-white/15 bg-[#0A1830] text-slate-400 hover:text-white'
      }`}
    >
      <span>{label}:</span>
      <span className={value === 1 ? 'text-emerald-300' : 'text-slate-300'}>{value}</span>
    </button>
  );
}

export function DigitalLabClient() {
  const [tab, setTab] = useState<DigitalTab>('gates');
  const [gate, setGate] = useState<GateType>('AND');
  const [inA, setInA] = useState<Bit>(1);
  const [inB, setInB] = useState<Bit>(0);
  const [inCin, setInCin] = useState<Bit>(0);
  const [sel, setSel] = useState<Bit>(0);

  // SR Latch
  const [srS, setSrS] = useState<Bit>(0);
  const [srR, setSrR] = useState<Bit>(0);
  const [srQ, setSrQ] = useState<Bit>(0);

  // D Flip-Flop
  const [dffD, setDffD] = useState<Bit>(1);
  const [dffQ, setDffQ] = useState<Bit>(0);
  const [dffHistory, setDffHistory] = useState<Bit[]>([0]);

  const activeMeta = LOGIC_GATES.find((g) => g.type === gate)!;
  const gateOut = evalGate(gate, inA, inB);
  const truth = buildTruthTable(gate);

  const half = evalHalfAdder(inA, inB);
  const full = evalFullAdder(inA, inB, inCin);
  const muxY = evalMux2to1(inA, inB, sel);
  const demux = evalDemux1to2(inA, sel);
  const srState = evalSrLatch(srQ, srS, srR);

  return (
    <div className="bg-slate-50/60 min-h-[calc(100vh-3.5rem)] pb-16">
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
            <Binary className="h-3.5 w-3.5" />
            <span>Interactive Digital Electronics Lab</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#081938]">
            Digital Logic Gates, Adders, MUX &amp; Flip-Flops
          </h1>
          <p className="max-w-2xl text-sm text-slate-600">
            Toggle binary inputs to inspect live truth tables, De Morgan simplifications, combinational arithmetic, and clocked memory elements.
          </p>

          <div className="flex flex-wrap gap-1.5" role="tablist">
            {(
              [
                { id: 'gates', label: '7 Logic Gates' },
                { id: 'simplification', label: 'Boolean Simplification' },
                { id: 'combinational', label: 'Adders / MUX / DEMUX' },
                { id: 'flipflops', label: 'SR Latch & D Flip-Flop' },
              ] as { id: DigitalTab; label: string }[]
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className={`rounded-md border px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                  tab === t.id
                    ? 'border-[#081938] bg-[#081938] text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-[#1D4ED8]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 space-y-6">
        {tab === 'gates' && (
          <div className="rounded-2xl border border-[#1E3A5F] bg-[#061022] text-white p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap gap-1.5">
              {LOGIC_GATES.map((g) => (
                <button
                  key={g.type}
                  type="button"
                  onClick={() => setGate(g.type)}
                  className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-bold cursor-pointer ${
                    gate === g.type
                      ? 'border-[#38BDF8] bg-[#38BDF8]/20 text-white'
                      : 'border-white/15 bg-[#0A1830] text-slate-400 hover:text-white'
                  }`}
                >
                  {g.type}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
              <div className="lg:col-span-7 rounded-xl border border-white/10 bg-[#020A17] p-5 space-y-4">
                <div>
                  <div className="text-lg font-bold">{activeMeta.label}</div>
                  <div className="font-mono text-xs text-sky-300 mt-0.5">{activeMeta.expression}</div>
                  <p className="text-xs text-slate-400 mt-1">{activeMeta.description}</p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <ToggleBit label="A" value={inA} onToggle={() => setInA(inA ? 0 : 1)} />
                  {activeMeta.inputs === 2 && (
                    <ToggleBit label="B" value={inB} onToggle={() => setInB(inB ? 0 : 1)} />
                  )}
                  <span className="font-mono text-slate-500">→</span>
                  <div
                    className={`rounded-lg border-2 px-5 py-2 font-mono text-lg font-bold ${
                      gateOut === 1
                        ? 'border-emerald-400 bg-emerald-500/20 text-emerald-300'
                        : 'border-slate-600 bg-slate-900 text-slate-400'
                    }`}
                  >
                    Y = {gateOut}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5">
                <table className="w-full text-center font-mono text-xs border border-white/10 rounded-lg overflow-hidden">
                  <thead className="bg-[#0A1830] text-sky-300">
                    <tr>
                      <th className="py-2">A</th>
                      {activeMeta.inputs === 2 && <th className="py-2">B</th>}
                      <th className="py-2">Y</th>
                    </tr>
                  </thead>
                  <tbody>
                    {truth.map((r, i) => {
                      const active = r.a === inA && (activeMeta.inputs === 1 || r.b === inB);
                      return (
                        <tr
                          key={i}
                          className={`border-t border-white/10 ${
                            active ? 'bg-[#38BDF8]/20 text-white font-bold' : 'text-slate-300'
                          }`}
                        >
                          <td className="py-1.5">{r.a}</td>
                          {activeMeta.inputs === 2 && <td className="py-1.5">{r.b}</td>}
                          <td className={`py-1.5 ${r.y === 1 ? 'text-emerald-300' : 'text-slate-400'}`}>{r.y}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {tab === 'simplification' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {BOOLEAN_SIMPLIFICATIONS.map((ex) => {
              const allMatch = ([0, 1] as Bit[]).every((a) =>
                ([0, 1] as Bit[]).every((b) => ex.evalLhs(a, b) === ex.evalRhs(a, b))
              );
              return (
                <div key={ex.id} className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sm font-bold text-[#081938]">{ex.lawName}</h2>
                    {allMatch && (
                      <span className="inline-flex items-center gap-1 rounded bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10.5px] font-semibold text-emerald-700">
                        <CheckCircle2 className="h-3 w-3" /> Verified Equivalent
                      </span>
                    )}
                  </div>
                  <div className="rounded-lg bg-slate-900 text-sky-200 font-mono text-sm px-4 py-2.5 text-center">
                    {ex.lhsLabel} &nbsp;≡&nbsp; <strong className="text-emerald-300">{ex.rhsLabel}</strong>
                  </div>
                  <p className="text-xs text-slate-600">{ex.explanation}</p>
                </div>
              );
            })}
          </div>
        )}

        {tab === 'combinational' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
              <span className="text-xs font-bold uppercase text-[#081938] mr-2">Shared Inputs:</span>
              <div className="flex flex-wrap gap-2 bg-[#061022] p-2 rounded-lg">
                <ToggleBit label="A / D0" value={inA} onToggle={() => setInA(inA ? 0 : 1)} />
                <ToggleBit label="B / D1" value={inB} onToggle={() => setInB(inB ? 0 : 1)} />
                <ToggleBit label="Cin" value={inCin} onToggle={() => setInCin(inCin ? 0 : 1)} />
                <ToggleBit label="SEL" value={sel} onToggle={() => setSel(sel ? 0 : 1)} />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-2">
                <h2 className="text-sm font-bold text-[#081938]">Half Adder (A + B)</h2>
                <p className="font-mono text-xs text-slate-500">Sum = A ⊕ B · Carry = A · B</p>
                <div className="pt-2 flex gap-4 font-mono text-lg font-bold">
                  <span className="text-[#1D4ED8]">Sum = {half.sum}</span>
                  <span className="text-emerald-700">Carry = {half.carry}</span>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-2">
                <h2 className="text-sm font-bold text-[#081938]">Full Adder (A + B + Cin)</h2>
                <p className="font-mono text-xs text-slate-500">Sum = A ⊕ B ⊕ Cin · Cout = AB + Cin(A ⊕ B)</p>
                <div className="pt-2 flex gap-4 font-mono text-lg font-bold">
                  <span className="text-[#1D4ED8]">Sum = {full.sum}</span>
                  <span className="text-emerald-700">Cout = {full.cout}</span>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-2">
                <h2 className="text-sm font-bold text-[#081938]">2:1 Multiplexer (MUX)</h2>
                <p className="font-mono text-xs text-slate-500">Routes D0 when SEL=0, D1 when SEL=1</p>
                <div className="pt-2 font-mono text-lg font-bold text-[#081938]">
                  Y = <span className="text-[#1D4ED8]">{muxY}</span>{' '}
                  <span className="text-xs text-slate-500">(selected D{sel})</span>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-2">
                <h2 className="text-sm font-bold text-[#081938]">1:2 Demultiplexer (DEMUX)</h2>
                <p className="font-mono text-xs text-slate-500">Routes Din (= A) to Y0 or Y1 using SEL</p>
                <div className="pt-2 flex gap-4 font-mono text-lg font-bold">
                  <span className="text-[#1D4ED8]">Y0 = {demux.y0}</span>
                  <span className="text-emerald-700">Y1 = {demux.y1}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === 'flipflops' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* SR Latch */}
            <div className="rounded-2xl border border-[#1E3A5F] bg-[#061022] text-white p-6 space-y-4">
              <div>
                <h2 className="text-base font-bold">Active-High SR Latch (NOR)</h2>
                <p className="text-xs text-slate-400">Set/Reset memory cell; S=1, R=1 is forbidden (invalid).</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <ToggleBit
                  label="S"
                  value={srS}
                  onToggle={() => {
                    const nextS: Bit = srS ? 0 : 1;
                    setSrS(nextS);
                    const res = evalSrLatch(srQ, nextS, srR);
                    if (res.stateLabel !== 'INVALID') setSrQ(res.q);
                  }}
                />
                <ToggleBit
                  label="R"
                  value={srR}
                  onToggle={() => {
                    const nextR: Bit = srR ? 0 : 1;
                    setSrR(nextR);
                    const res = evalSrLatch(srQ, srS, nextR);
                    if (res.stateLabel !== 'INVALID') setSrQ(res.q);
                  }}
                />
              </div>
              <div className="flex items-center gap-4 font-mono text-base font-bold pt-2 border-t border-white/10">
                <span className="text-emerald-300">Q = {srState.q}</span>
                <span className="text-sky-300">Q̄ = {srState.qBar}</span>
                <span className={`ml-auto rounded px-2 py-0.5 text-xs ${srState.stateLabel === 'INVALID' ? 'bg-rose-500/25 text-rose-300' : 'bg-white/10 text-sky-200'}`}>
                  {srState.stateLabel}
                </span>
              </div>
            </div>

            {/* Edge-Triggered D Flip-Flop */}
            <div className="rounded-2xl border border-[#1E3A5F] bg-[#061022] text-white p-6 space-y-4">
              <div>
                <h2 className="text-base font-bold">Rising-Edge D Flip-Flop</h2>
                <p className="text-xs text-slate-400">Captures data input D cleanly on each CLK rising edge (0 → 1).</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <ToggleBit label="D" value={dffD} onToggle={() => setDffD(dffD ? 0 : 1)} />
                <button
                  type="button"
                  onClick={() => {
                    setDffQ(dffD);
                    setDffHistory((h) => [...h.slice(-11), dffD]);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#4A7EB8] px-4 py-2 text-xs font-bold text-white hover:bg-[#38BDF8] hover:text-[#040D1E] cursor-pointer"
                >
                  <Zap className="h-3.5 w-3.5" />
                  <span>Pulse CLK ↑</span>
                </button>
              </div>
              <div className="flex items-center gap-4 font-mono text-base font-bold pt-2 border-t border-white/10">
                <span className="text-emerald-300">Q = {dffQ}</span>
                <span className="text-sky-300">Q̄ = {dffQ ? 0 : 1}</span>
              </div>
              <div className="space-y-1">
                <div className="text-[10px] font-mono uppercase text-slate-400">Recent Q History (Clock Cycles)</div>
                <div className="flex gap-1">
                  {dffHistory.map((bit, i) => (
                    <span
                      key={i}
                      className={`h-7 flex-1 rounded flex items-center justify-center font-mono text-xs font-bold ${
                        bit === 1 ? 'bg-emerald-500/30 text-emerald-200 border border-emerald-400/50' : 'bg-slate-800 text-slate-400 border border-white/10'
                      }`}
                    >
                      {bit}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
