'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Clock } from 'lucide-react';
import type {
  ExperimentProgressEntry,
  LabExperimentDef,
} from '@/lib/virtual-lab/experiments/experimentTypes';

interface ExperimentCardProps {
  experiment: LabExperimentDef;
  progress?: ExperimentProgressEntry;
}

const DIFFICULTY_STYLES = {
  Beginner: 'bg-emerald-50 border-emerald-200 text-emerald-700',
  Intermediate: 'bg-blue-50 border-blue-200 text-[#1D4ED8]',
  Advanced: 'bg-slate-100 border-slate-300 text-[#081938]',
};

export function ExperimentCard({ experiment, progress }: ExperimentCardProps) {
  const isCompleted = Boolean(progress?.completedAt);
  const isStarted = Boolean(progress?.startedAt) && !isCompleted;

  return (
    <article className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 sm:p-6 transition-colors hover:border-[#1D4ED8]/60">
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5 text-[10.5px] font-semibold">
          <span className="rounded bg-[#081938] px-2 py-0.5 font-mono text-white">
            {experiment.number}
          </span>
          <span className={`rounded border px-2 py-0.5 ${DIFFICULTY_STYLES[experiment.difficulty]}`}>
            {experiment.difficulty}
          </span>
          <span className="inline-flex items-center gap-1 text-slate-500">
            <Clock className="h-3 w-3" />
            {experiment.durationMin}m
          </span>
        </div>

        {isCompleted ? (
          <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-2 py-0.5 text-[10.5px] font-semibold text-emerald-700">
            <CheckCircle2 className="h-3 w-3" />
            Done
          </span>
        ) : isStarted ? (
          <span className="rounded bg-amber-50 px-2 py-0.5 text-[10.5px] font-semibold text-amber-700">
            In Progress
          </span>
        ) : null}
      </div>

      <h3 className="mt-3 text-base font-bold text-[#081938] leading-snug">
        {experiment.title}
      </h3>
      <p className="mt-1.5 text-xs sm:text-[13px] text-slate-600 line-clamp-2 leading-relaxed">
        {experiment.introduction}
      </p>

      <div className="mt-3 flex flex-wrap gap-1.5">
        <span className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10.5px] font-medium text-slate-700">
          {experiment.category}
        </span>
        <span className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[10.5px] uppercase text-slate-600">
          {experiment.simMode === 'dc' ? 'DC MNA' : 'Transient'}
        </span>
        {typeof progress?.quizScore === 'number' && typeof progress?.quizTotal === 'number' && (
          <span className="rounded border border-blue-200 bg-blue-50 px-2 py-0.5 font-mono text-[10.5px] font-semibold text-[#1D4ED8]">
            Quiz {progress.quizScore}/{progress.quizTotal}
          </span>
        )}
      </div>

      <div className="mt-auto pt-4">
        <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-4">
          <span className="text-[11px] font-mono text-slate-500 truncate">
            {experiment.instruments.join(' · ')}
          </span>
          <Link
            href={`/virtual-lab/experiments/${experiment.slug}`}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-[#081938] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
          >
            <span>{isCompleted ? 'Review' : 'Open Lab'}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
