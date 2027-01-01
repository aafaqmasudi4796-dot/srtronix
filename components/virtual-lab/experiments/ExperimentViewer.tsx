'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  BookOpen,
  Wrench,
  CheckCircle2,
  Download,
  Printer,
  Clock,
  AlertTriangle,
  Lightbulb,
  FileText,
} from 'lucide-react';
import { products } from '@/data/products';
import { solveMnaCircuit } from '@/lib/virtual-lab/circuits/mnaSolver';
import { runTransientSimulation } from '@/lib/virtual-lab/circuits/transientSolver';
import { buildCircuitGraph } from '@/lib/virtual-lab/circuits/circuitGraph';
import { EXTRA_EXPERIMENT_CIRCUITS } from '@/lib/virtual-lab/experiments/experimentCircuits';
import type { CircuitComponentInstance, WireConnection } from '@/lib/virtual-lab/circuits/types';
import {
  loadExperimentProgress,
  markExperimentCompleted,
  markExperimentVisited,
  saveExperimentObservations,
  saveExperimentQuizScore,
  saveStudentName,
} from '@/lib/virtual-lab/experiments/experimentProgress';
import { computeTheoryComparison } from '@/lib/virtual-lab/experiments/experimentValidation';
import {
  downloadExperimentMarkdownReport,
  openPrintableExperimentReport,
} from '@/lib/virtual-lab/experiments/experimentReport';
import type { LabExperimentDef } from '@/lib/virtual-lab/experiments/experimentTypes';
import { ExperimentSimulation } from './ExperimentSimulation';
import { ExperimentQuiz } from './ExperimentQuiz';

interface ExperimentViewerProps {
  experiment: LabExperimentDef;
}

function cloneComponents(list: CircuitComponentInstance[]): CircuitComponentInstance[] {
  return list.map((c) => ({ ...c, params: { ...c.params } }));
}

export function ExperimentViewer({ experiment }: ExperimentViewerProps) {
  const isRectifierLab = experiment.slug === 'rectifier-circuits';
  const [rectifierMode, setRectifierMode] = useState<'half' | 'full'>('half');

  const baseWires: WireConnection[] =
    isRectifierLab && rectifierMode === 'full'
      ? EXTRA_EXPERIMENT_CIRCUITS.fullWaveBridge.wires
      : experiment.wires;

  const [components, setComponents] = useState<CircuitComponentInstance[]>(() =>
    cloneComponents(experiment.components)
  );
  const [learningMode, setLearningMode] = useState(true);
  const [studentName, setStudentName] = useState('');
  const [observations, setObservations] = useState('');
  const [completed, setCompleted] = useState(false);
  const [quizScore, setQuizScore] = useState<number | undefined>();
  const [quizTotal, setQuizTotal] = useState<number | undefined>();

  const handleSwitchRectifier = (mode: 'half' | 'full') => {
    setRectifierMode(mode);
    setComponents(
      cloneComponents(
        mode === 'full' ? EXTRA_EXPERIMENT_CIRCUITS.fullWaveBridge.components : experiment.components
      )
    );
  };

  useEffect(() => {
    const store = markExperimentVisited(experiment.slug);
    const entry = store.entries[experiment.slug];
    const timer = window.setTimeout(() => {
      setStudentName(store.studentName);
      setObservations(entry?.observations ?? '');
      setCompleted(Boolean(entry?.completedAt));
      setQuizScore(entry?.quizScore);
      setQuizTotal(entry?.quizTotal);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [experiment.slug]);

  const dcResult = solveMnaCircuit(components, baseWires);
  const transientResult =
    experiment.simMode === 'transient'
      ? runTransientSimulation(components, baseWires, {
          durationSec: experiment.transientDurationSec ?? 0.05,
          stepSec: experiment.transientStepSec ?? 0.0002,
          method: experiment.transientMethod ?? 'trapezoidal',
        })
      : null;

  // Live rectifier metrics computed directly from real transient waveform samples
  const rectifierMetrics = (() => {
    if (!isRectifierLab || !transientResult?.ok || transientResult.samples.length === 0) return null;
    const g = buildCircuitGraph(components, baseWires);
    const outNode = g.terminalToNode.get('p1:tip');
    if (outNode === undefined) return null;
    const outs = transientResult.samples.map((s) => s.nodeVoltages[outNode] ?? 0);
    const peak = Math.max(...outs);
    const avg = outs.reduce((a, b) => a + b, 0) / outs.length;
    const rms = Math.sqrt(outs.reduce((a, b) => a + b * b, 0) / outs.length);
    const ripple = avg > 0.01 ? Math.sqrt(Math.max(0, (rms / avg) ** 2 - 1)) : 0;
    const vacFreq = Number(components.find((c) => c.id === 'vac1')?.params.frequencyHz ?? 50);
    return {
      peak,
      avg,
      rms,
      ripple,
      rippleFreqHz: rectifierMode === 'full' ? vacFreq * 2 : vacFreq,
    };
  })();

  const comparisonRows = computeTheoryComparison(
    experiment,
    components,
    dcResult,
    transientResult
  );

  const recommendedProducts = experiment.recommendedProductIds
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const reportPayload = {
    experiment,
    studentName,
    components,
    dcResult,
    comparisonRows,
    observations,
    quizScore,
    quizTotal,
  };

  return (
    <div className="bg-slate-50/50 min-h-[calc(100vh-3.5rem)] pb-16">
      {/* Top Bar */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/virtual-lab/experiments"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] hover:text-[#081938]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>All 14 Experiments</span>
            </Link>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setLearningMode((l) => !l)}
                className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  learningMode
                    ? 'border-[#1D4ED8] bg-blue-50 text-[#1D4ED8]'
                    : 'border-slate-300 bg-white text-[#081938]'
                }`}
              >
                {learningMode ? <BookOpen className="h-3.5 w-3.5" /> : <Wrench className="h-3.5 w-3.5" />}
                <span>{learningMode ? 'Learning Mode' : 'Engineering Mode'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const next = !completed;
                  setCompleted(next);
                  markExperimentCompleted(experiment.slug, next);
                }}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  completed
                    ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                    : 'border border-slate-300 bg-white text-[#081938] hover:border-emerald-600 hover:text-emerald-700'
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>{completed ? 'Completed' : 'Mark Complete'}</span>
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className="rounded bg-[#081938] px-2.5 py-0.5 font-mono text-white">
                {experiment.number}
              </span>
              <span className="rounded bg-blue-50 border border-blue-200 px-2.5 py-0.5 text-[#1D4ED8]">
                {experiment.category}
              </span>
              <span className="rounded bg-slate-100 px-2.5 py-0.5 text-slate-700">
                {experiment.difficulty}
              </span>
              <span className="inline-flex items-center gap-1 text-slate-500">
                <Clock className="h-3.5 w-3.5" />
                {experiment.durationMin} min
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#081938]">
              {experiment.title}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 max-w-3xl">
              {experiment.introduction}
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 space-y-6">
        {/* Objectives & Required Components */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
              Learning Objectives
            </h2>
            <ul className="space-y-1.5 text-sm text-slate-700 list-disc list-inside">
              {experiment.objectives.map((o, i) => (
                <li key={i}>{o}</li>
              ))}
            </ul>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
              Required Components &amp; Instruments
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {experiment.requiredComponents.map((c) => (
                <span key={c} className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-[#081938]">
                  {c}
                </span>
              ))}
            </div>
            <div className="pt-2 space-y-1 text-xs text-slate-600">
              {experiment.componentSpecs.map((sp) => (
                <div key={sp.label}>
                  <strong className="text-[#081938]">{sp.label}:</strong> {sp.spec}
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Theory & Formulas */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
          <h2 className="text-base font-bold text-[#081938]">Theory &amp; Working Principle</h2>
          <p className="text-sm text-slate-700 leading-relaxed">{experiment.theory}</p>
          <div className="flex flex-wrap gap-2">
            {experiment.formulas.map((f) => (
              <code
                key={f}
                className="rounded-md border border-blue-200 bg-blue-50/70 px-3 py-1.5 font-mono text-xs font-semibold text-[#081938]"
              >
                {f}
              </code>
            ))}
          </div>
        </section>

        {/* Rectifier Topology Switcher (EXP-09 Half-Wave vs Full-Wave 4-Diode Bridge) */}
        {isRectifierLab && (
          <section className="rounded-xl border border-blue-200 bg-blue-50/60 p-4 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#081938]">
                  Rectifier Topology Selector
                </h2>
                <p className="text-xs text-slate-600">
                  Switch live between single-diode half-wave and 4-diode full-wave bridge rectification.
                </p>
              </div>
              <div className="flex gap-1.5 rounded-lg bg-white border border-slate-200 p-1">
                <button
                  type="button"
                  onClick={() => handleSwitchRectifier('half')}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                    rectifierMode === 'half' ? 'bg-[#081938] text-white' : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  Half-Wave (1 Diode)
                </button>
                <button
                  type="button"
                  onClick={() => handleSwitchRectifier('full')}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                    rectifierMode === 'full' ? 'bg-[#1D4ED8] text-white' : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  Full-Wave Bridge (4 Diodes)
                </button>
              </div>
            </div>
            {rectifierMetrics && (
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 font-mono text-xs">
                <div className="rounded border border-slate-200 bg-white px-3 py-2">
                  <div className="text-[10px] text-slate-500 uppercase font-sans">V_peak</div>
                  <div className="font-bold text-[#081938]">{rectifierMetrics.peak.toFixed(3)} V</div>
                </div>
                <div className="rounded border border-slate-200 bg-white px-3 py-2">
                  <div className="text-[10px] text-slate-500 uppercase font-sans">V_avg (DC)</div>
                  <div className="font-bold text-[#1D4ED8]">{rectifierMetrics.avg.toFixed(3)} V</div>
                </div>
                <div className="rounded border border-slate-200 bg-white px-3 py-2">
                  <div className="text-[10px] text-slate-500 uppercase font-sans">V_rms</div>
                  <div className="font-bold text-[#081938]">{rectifierMetrics.rms.toFixed(3)} V</div>
                </div>
                <div className="rounded border border-slate-200 bg-white px-3 py-2">
                  <div className="text-[10px] text-slate-500 uppercase font-sans">Ripple Factor</div>
                  <div className="font-bold text-amber-700">{rectifierMetrics.ripple.toFixed(3)}</div>
                </div>
                <div className="rounded border border-slate-200 bg-white px-3 py-2">
                  <div className="text-[10px] text-slate-500 uppercase font-sans">Ripple Freq</div>
                  <div className="font-bold text-emerald-700">{rectifierMetrics.rippleFreqHz} Hz</div>
                </div>
              </div>
            )}
          </section>
        )}

        {/* Interactive Circuit Simulation */}
        <ExperimentSimulation
          experiment={experiment}
          components={components}
          wires={baseWires}
          dcResult={dcResult}
          transientResult={transientResult}
          comparisonRows={comparisonRows}
          learningMode={learningMode}
          onParamChange={(compId, key, value) => {
            setComponents((prev) =>
              prev.map((c) =>
                c.id === compId ? { ...c, params: { ...c.params, [key]: value } } : c
              )
            );
          }}
          onReset={() =>
            setComponents(
              cloneComponents(
                isRectifierLab && rectifierMode === 'full'
                  ? EXTRA_EXPERIMENT_CIRCUITS.fullWaveBridge.components
                  : experiment.components
              )
            )
          }
        />

        {/* Procedure & Learning Hints */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-3">
            <h2 className="text-base font-bold text-[#081938]">Step-by-Step Procedure</h2>
            <ol className="list-decimal list-inside space-y-2 text-sm text-slate-700">
              {experiment.procedure.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          </section>

          <section className="lg:col-span-5 space-y-4">
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-5 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-800">
                <AlertTriangle className="h-3.5 w-3.5" />
                <span>Common Mistakes</span>
              </div>
              <ul className="space-y-1 text-xs text-amber-950 list-disc list-inside">
                {experiment.commonMistakes.map((m, i) => (
                  <li key={i}>{m}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-5 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
                <Lightbulb className="h-3.5 w-3.5" />
                <span>Engineering Hints</span>
              </div>
              <ul className="space-y-1 text-xs text-[#081938] list-disc list-inside">
                {experiment.hints.map((h, i) => (
                  <li key={i}>{h}</li>
                ))}
              </ul>
            </div>
          </section>
        </div>

        {/* Observations & Report Export */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold text-[#081938]">Observations &amp; Lab Report</h2>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => downloadExperimentMarkdownReport(reportPayload)}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#081938] hover:border-[#1D4ED8] hover:text-[#1D4ED8] cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export Markdown</span>
              </button>
              <button
                type="button"
                onClick={() => openPrintableExperimentReport(reportPayload)}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#081938] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>Print / Save PDF</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="space-y-1 block">
              <span className="text-xs font-semibold text-slate-600">Student Name</span>
              <input
                type="text"
                value={studentName}
                onChange={(e) => {
                  setStudentName(e.target.value);
                  saveStudentName(e.target.value);
                }}
                placeholder="Your name (for report)"
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-xs text-[#081938] focus:border-[#1D4ED8] focus:outline-none"
              />
            </label>
            <label className="sm:col-span-2 space-y-1 block">
              <span className="text-xs font-semibold text-slate-600">Recorded Observations</span>
              <textarea
                rows={3}
                value={observations}
                onChange={(e) => {
                  setObservations(e.target.value);
                  saveExperimentObservations(experiment.slug, e.target.value);
                }}
                placeholder="Note simulated measurements, comparisons, and findings…"
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-xs text-[#081938] focus:border-[#1D4ED8] focus:outline-none"
              />
            </label>
          </div>
        </section>

        {/* Knowledge Check Quiz */}
        <ExperimentQuiz
          questions={experiment.quiz}
          previousScore={quizScore}
          previousTotal={quizTotal}
          onSubmitScore={(score, total) => {
            setQuizScore(score);
            setQuizTotal(total);
            saveExperimentQuizScore(experiment.slug, score, total);
            const cur = loadExperimentProgress();
            if (cur.entries[experiment.slug]?.completedAt) setCompleted(true);
          }}
        />

        {/* Conclusion & Applications */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-3">
          <h2 className="text-base font-bold text-[#081938]">Conclusion &amp; Applications</h2>
          <p className="text-sm text-slate-700 leading-relaxed">{experiment.conclusion}</p>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {experiment.applications.map((a) => (
              <span key={a} className="rounded bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                {a}
              </span>
            ))}
          </div>
        </section>

        {/* Contextual Real SRTRONIX Hardware */}
        {recommendedProducts.length > 0 && (
          <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
              Recommended Real SRTRONIX Lab Hardware
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {recommendedProducts.map((p) => (
                <div key={p.id} className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 flex flex-col justify-between gap-3">
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                      {p.category}
                    </div>
                    <div className="text-sm font-bold text-[#081938] mt-0.5">{p.name}</div>
                    <p className="text-xs text-slate-600 mt-1 line-clamp-2">{p.shortDescription}</p>
                  </div>
                  <div className="flex gap-2">
                    <Link
                      href={`/contact?product=${encodeURIComponent(p.name)}#inquire`}
                      className="inline-flex flex-1 items-center justify-center gap-1 rounded-md bg-[#081938] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
                    >
                      <FileText className="h-3 w-3" />
                      <span>Quote</span>
                    </Link>
                    <Link
                      href={`/products/${p.slug}`}
                      className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#081938] hover:border-[#1D4ED8]"
                    >
                      Specs
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
