'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, Compass } from 'lucide-react';
import { LAB_GUIDES } from '@/lib/virtual-lab/navigation';
import { InteractiveLearning } from './InteractiveLearning';

export function LearningView() {
  return (
    <div className="bg-white min-h-[calc(100vh-3.5rem)]">
      {/* Page Header */}
      <div className="border-b border-slate-200 bg-slate-50/70">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1D4ED8] mb-2">
            <BookOpen className="h-3.5 w-3.5" />
            <span>Documentation &amp; Training</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#081938]">
            Learning Center
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-slate-600">
            Tutorials, practical bench guides, and interactive electronics fundamentals designed to pair directly with the Virtual Lab simulators.
          </p>
        </div>
      </div>

      {/* Tutorials & Practical Guides */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-center gap-2 mb-5">
          <Compass className="h-4 w-4 text-[#1D4ED8]" />
          <h2 className="text-lg font-bold text-[#081938]">
            Tutorials &amp; Practical Guides
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {LAB_GUIDES.map((guide) => (
            <article
              key={guide.id}
              className="flex flex-col rounded-lg border border-slate-200 bg-white p-5 hover:border-[#1D4ED8]/60 transition-colors"
            >
              <span className="inline-flex w-fit rounded bg-slate-100 px-2 py-0.5 text-[10.5px] font-semibold uppercase tracking-wide text-[#081938]">
                {guide.type}
              </span>
              <h3 className="mt-3 text-base font-bold text-[#081938]">
                {guide.title}
              </h3>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                {guide.summary}
              </p>
              <ul className="mt-4 space-y-1.5 text-xs text-slate-700 list-disc list-inside border-t border-slate-100 pt-3">
                {guide.bullets.map((b, i) => (
                  <li key={`${guide.id}-b-${i}`}>{b}</li>
                ))}
              </ul>
              <Link
                href={guide.launchHref}
                className="mt-auto pt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] hover:text-[#081938]"
              >
                <span>{guide.launchLabel}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </article>
          ))}
        </div>
      </section>

      {/* Reuse Existing Interactive Fundamentals Module */}
      <InteractiveLearning />
    </div>
  );
}
