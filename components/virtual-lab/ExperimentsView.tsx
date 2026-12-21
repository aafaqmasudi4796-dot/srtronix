'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Clock, FlaskConical } from 'lucide-react';
import { LAB_EXPERIMENTS, type LabExperiment } from '@/lib/virtual-lab/navigation';

const CATEGORIES: ('All' | LabExperiment['category'])[] = [
  'All',
  'Time-Domain Analysis',
  'Signal Generation',
  'Frequency & Harmonics',
];

export function ExperimentsView() {
  const [selectedCategory, setSelectedCategory] = useState<'All' | LabExperiment['category']>('All');

  const filtered =
    selectedCategory === 'All'
      ? LAB_EXPERIMENTS
      : LAB_EXPERIMENTS.filter((exp) => exp.category === selectedCategory);

  return (
    <div className="bg-white min-h-[calc(100vh-3.5rem)]">
      {/* Clean Page Header */}
      <div className="border-b border-slate-200 bg-slate-50/70">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1D4ED8] mb-2">
            <FlaskConical className="h-3.5 w-3.5" />
            <span>Guided Laboratory Procedures</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#081938]">
            Experiments
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-slate-600">
            Step-by-step simulated exercises grouped by measurement domain. Each experiment loads its target parameters straight into the Virtual Lab workbench.
          </p>

          {/* Category Filters */}
          <div
            role="tablist"
            aria-label="Experiment categories"
            className="mt-6 flex flex-wrap gap-2"
          >
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(category)}
                  className={`rounded-md border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'border-[#081938] bg-[#081938] text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-[#1D4ED8] hover:text-[#1D4ED8]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Experiment Rows */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg bg-white">
          {filtered.map((exp) => (
            <article
              key={exp.id}
              className="grid grid-cols-1 lg:grid-cols-12 gap-5 p-5 sm:p-6 hover:bg-slate-50/60 transition-colors"
            >
              <div className="lg:col-span-7 space-y-2.5">
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium">
                  <span className="rounded bg-blue-50 border border-blue-200/70 px-2 py-0.5 text-[#1D4ED8]">
                    {exp.category}
                  </span>
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-700">
                    {exp.difficulty}
                  </span>
                  <span className="inline-flex items-center gap-1 text-slate-500">
                    <Clock className="h-3 w-3" />
                    {exp.duration}
                  </span>
                </div>

                <h2 className="text-lg font-bold text-[#081938]">{exp.title}</h2>
                <p className="text-sm text-slate-600 leading-relaxed">{exp.objective}</p>

                <ol className="pt-1 space-y-1 text-xs sm:text-[13px] text-slate-700 list-decimal list-inside">
                  {exp.steps.map((step, i) => (
                    <li key={`${exp.id}-step-${i}`}>{step}</li>
                  ))}
                </ol>
              </div>

              <div className="lg:col-span-5 flex flex-col justify-between gap-4 lg:items-end lg:text-right border-t lg:border-t-0 lg:border-l border-slate-100 pt-4 lg:pt-0 lg:pl-6">
                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Instrument Preset
                  </div>
                  <div className="mt-0.5 font-mono text-xs font-semibold text-[#081938]">
                    {exp.instrumentLabel}
                  </div>
                </div>

                <Link
                  href={exp.launchHref}
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-[#1D4ED8] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#081938]"
                >
                  <span>Launch in Workbench</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
