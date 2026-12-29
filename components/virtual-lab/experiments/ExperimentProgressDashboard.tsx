'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Award, CheckCircle2, PlayCircle, TrendingUp } from 'lucide-react';
import { getExperimentBySlug } from '@/lib/virtual-lab/experiments/experimentCatalog';

interface ProgressSummaryProps {
  startedCount: number;
  completedCount: number;
  totalExperiments: number;
  completionPct: number;
  avgQuizPct: number | null;
  quizCount: number;
  lastVisitedSlug?: string;
}

export function ExperimentProgressDashboard({
  startedCount,
  completedCount,
  totalExperiments,
  completionPct,
  avgQuizPct,
  quizCount,
  lastVisitedSlug,
}: ProgressSummaryProps) {
  const lastExp = lastVisitedSlug ? getExperimentBySlug(lastVisitedSlug) : undefined;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#081938]">
            Laboratory Progress
          </h2>
          <p className="text-xs text-slate-500">
            Stored locally in your browser — no account required.
          </p>
        </div>

        {lastExp && (
          <Link
            href={`/virtual-lab/experiments/${lastExp.slug}`}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#1D4ED8]/30 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-[#1D4ED8] hover:bg-blue-100 transition-colors"
          >
            <span>Resume {lastExp.number}: {lastExp.title}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-3">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            <PlayCircle className="h-3.5 w-3.5 text-[#1D4ED8]" />
            <span>Started</span>
          </div>
          <div className="mt-1 font-mono text-2xl font-bold text-[#081938]">
            {startedCount}
            <span className="text-sm font-normal text-slate-400"> / {totalExperiments}</span>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-3">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            <span>Completed</span>
          </div>
          <div className="mt-1 font-mono text-2xl font-bold text-[#081938]">
            {completedCount}
            <span className="text-sm font-normal text-slate-400"> / {totalExperiments}</span>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-3">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            <TrendingUp className="h-3.5 w-3.5 text-[#1D4ED8]" />
            <span>Completion</span>
          </div>
          <div className="mt-1 font-mono text-2xl font-bold text-[#081938]">
            {completionPct}%
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-3">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            <Award className="h-3.5 w-3.5 text-amber-600" />
            <span>Avg Quiz Score</span>
          </div>
          <div className="mt-1 font-mono text-2xl font-bold text-[#081938]">
            {avgQuizPct !== null ? `${avgQuizPct}%` : '—'}
            {quizCount > 0 && (
              <span className="ml-1 text-[11px] font-normal text-slate-400">({quizCount} taken)</span>
            )}
          </div>
        </div>
      </div>

      {/* Slim Completion Progress Bar */}
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full bg-[#1D4ED8] transition-all duration-300"
          style={{ width: `${completionPct}%` }}
        />
      </div>
    </div>
  );
}
