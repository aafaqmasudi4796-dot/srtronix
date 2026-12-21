'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, FolderKanban } from 'lucide-react';
import { LAB_PROJECTS } from '@/lib/virtual-lab/navigation';
import { formatFrequency, formatVoltage } from '@/lib/virtual-lab/signalEngine';

export function ProjectsView() {
  return (
    <div className="bg-white min-h-[calc(100vh-3.5rem)]">
      <div className="border-b border-slate-200 bg-slate-50/70">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1D4ED8] mb-2">
            <FolderKanban className="h-3.5 w-3.5" />
            <span>Applied Engineering Tasks</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#081938]">
            Practical Projects
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-slate-600">
            Open-ended simulation challenges designed to build intuition with SRTRONIX measurement workflows before stepping up to physical bench hardware.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {LAB_PROJECTS.map((project) => (
            <article
              key={project.id}
              className="flex flex-col rounded-lg border border-slate-200 bg-white p-5 hover:border-[#1D4ED8]/60 transition-colors"
            >
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 border-b border-slate-100 pb-3">
                <span className="uppercase font-semibold text-[#1D4ED8]">
                  {project.targetInstrument}
                </span>
                <span>
                  {project.waveform.toUpperCase()} · {formatFrequency(project.frequencyHz)} ·{' '}
                  {formatVoltage(project.amplitudeVp)}
                </span>
              </div>

              <h2 className="mt-4 text-lg font-bold text-[#081938]">
                {project.title}
              </h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                {project.summary}
              </p>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {project.concepts.map((concept) => (
                  <span
                    key={concept}
                    className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                  >
                    {concept}
                  </span>
                ))}
              </div>

              <div className="mt-auto pt-6">
                <Link
                  href={project.launchHref}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-[#081938] bg-[#081938] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8] hover:border-[#1D4ED8]"
                >
                  <span>{project.instrumentLabel}</span>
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
