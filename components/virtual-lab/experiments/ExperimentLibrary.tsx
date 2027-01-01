'use client';

import React, { useState, useSyncExternalStore } from 'react';
import { FlaskConical, Search } from 'lucide-react';
import { EXPERIMENT_CATALOG } from '@/lib/virtual-lab/experiments/experimentCatalog';
import {
  loadExperimentProgress,
  summarizeProgress,
} from '@/lib/virtual-lab/experiments/experimentProgress';
import type {
  ExperimentCategory,
  ExperimentDifficulty,
  ExperimentProgressStore,
} from '@/lib/virtual-lab/experiments/experimentTypes';
import { ExperimentCard } from './ExperimentCard';
import { ExperimentProgressDashboard } from './ExperimentProgressDashboard';

const CATEGORIES: ('All' | ExperimentCategory)[] = [
  'All',
  'DC Circuit Laws',
  'Transient Analysis',
  'Semiconductors',
  'Transistors',
  'AC & Frequency',
];

const DIFFICULTIES: ('All' | ExperimentDifficulty)[] = [
  'All',
  'Beginner',
  'Intermediate',
  'Advanced',
];

const EMPTY_STORE: ExperimentProgressStore = { studentName: '', entries: {} };
let cachedRaw: string | null = null;
let cachedParsed: ExperimentProgressStore = EMPTY_STORE;

function subscribeStorage(cb: () => void) {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('storage', cb);
  return () => window.removeEventListener('storage', cb);
}

function getProgressSnapshot(): ExperimentProgressStore {
  if (typeof window === 'undefined') return EMPTY_STORE;
  const raw = window.localStorage.getItem('srtronix_virtual_lab_exp_progress_v1');
  if (raw === cachedRaw) return cachedParsed;
  cachedRaw = raw;
  cachedParsed = loadExperimentProgress();
  return cachedParsed;
}

export function ExperimentLibrary() {
  const [category, setCategory] = useState<'All' | ExperimentCategory>('All');
  const [difficulty, setDifficulty] = useState<'All' | ExperimentDifficulty>('All');
  const [query, setQuery] = useState('');

  const store = useSyncExternalStore(subscribeStorage, getProgressSnapshot, () => EMPTY_STORE);
  const summary = summarizeProgress(store, EXPERIMENT_CATALOG.length);

  const q = query.trim().toLowerCase();
  const filtered = EXPERIMENT_CATALOG.filter((exp) => {
    if (category !== 'All' && exp.category !== category) return false;
    if (difficulty !== 'All' && exp.difficulty !== difficulty) return false;
    if (
      q &&
      !exp.title.toLowerCase().includes(q) &&
      !exp.number.toLowerCase().includes(q) &&
      !exp.theory.toLowerCase().includes(q)
    ) {
      return false;
    }
    return true;
  });

  return (
    <div className="bg-slate-50/60 min-h-[calc(100vh-3.5rem)]">
      {/* Header */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1D4ED8] mb-2">
              <FlaskConical className="h-3.5 w-3.5" />
              <span>SRTRONIX Interactive Electronics Laboratory</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#081938]">
              14 Structured Electronics Experiments
            </h1>
            <p className="mt-2 max-w-3xl text-sm sm:text-base text-slate-600">
              Complete theory, schematics, live MNA / Trapezoidal circuit simulations, instrument measurements, knowledge-check quizzes, and printable lab reports.
            </p>
          </div>

          <ExperimentProgressDashboard {...summary} />

          {/* Search & Filters */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 pt-2">
            <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Experiment categories">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={category === cat}
                  onClick={() => setCategory(cat)}
                  className={`rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    category === cat
                      ? 'border-[#081938] bg-[#081938] text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-[#1D4ED8] hover:text-[#1D4ED8]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <select
                aria-label="Filter by difficulty"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as 'All' | ExperimentDifficulty)}
                className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#081938]"
              >
                {DIFFICULTIES.map((d) => (
                  <option key={d} value={d}>
                    {d === 'All' ? 'All Levels' : d}
                  </option>
                ))}
              </select>

              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search labs…"
                  aria-label="Search experiments"
                  className="w-44 rounded-md border border-slate-200 bg-white py-1.5 pl-8 pr-2.5 text-xs text-[#081938] focus:border-[#1D4ED8] focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Cards Grid */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {filtered.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
            No experiments match your current filters.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((exp) => (
              <ExperimentCard
                key={exp.id}
                experiment={exp}
                progress={store.entries[exp.slug]}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
