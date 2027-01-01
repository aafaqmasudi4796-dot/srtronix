'use client';

import React, { useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, CheckCircle2, Clock, Search } from 'lucide-react';
import {
  ACADEMY_CATEGORIES,
  ACADEMY_COURSES,
  countAllLessons,
} from '@/lib/virtual-lab/academy/academyCatalog';
import {
  lessonKey,
  loadAcademyProgress,
  type AcademyProgressStore,
} from '@/lib/virtual-lab/academy/academyProgress';
import type { AcademyCategoryId, AcademyDifficulty } from '@/lib/virtual-lab/academy/academyTypes';

const EMPTY_STORE: AcademyProgressStore = { completedLessons: {} };
let cachedRaw: string | null = null;
let cachedParsed: AcademyProgressStore = EMPTY_STORE;

function subscribe(cb: () => void) {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('storage', cb);
  return () => window.removeEventListener('storage', cb);
}

function getSnapshot(): AcademyProgressStore {
  if (typeof window === 'undefined') return EMPTY_STORE;
  const raw = window.localStorage.getItem('srtronix_virtual_lab_academy_v1');
  if (raw === cachedRaw) return cachedParsed;
  cachedRaw = raw;
  cachedParsed = loadAcademyProgress();
  return cachedParsed;
}

export function AcademyCatalog() {
  const [selectedCat, setSelectedCat] = useState<'all' | AcademyCategoryId>('all');
  const [difficulty, setDifficulty] = useState<'All' | AcademyDifficulty>('All');
  const [query, setQuery] = useState('');

  const store = useSyncExternalStore(subscribe, getSnapshot, () => EMPTY_STORE);
  const totalLessons = countAllLessons();
  const completedCount = Object.keys(store.completedLessons).length;
  const pct = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  const q = query.trim().toLowerCase();
  const filtered = ACADEMY_COURSES.filter((c) => {
    if (selectedCat !== 'all' && c.category !== selectedCat) return false;
    if (difficulty !== 'All' && c.difficulty !== difficulty) return false;
    if (
      q &&
      !c.title.toLowerCase().includes(q) &&
      !c.code.toLowerCase().includes(q) &&
      !c.description.toLowerCase().includes(q)
    ) {
      return false;
    }
    return true;
  });

  return (
    <div className="bg-slate-50/60 min-h-[calc(100vh-3.5rem)] pb-16">
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1D4ED8] mb-2">
                <BookOpen className="h-3.5 w-3.5" />
                <span>SRTRONIX Electronics Learning Academy</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#081938]">
                10 Engineering Tracks · 30 Structured Courses
              </h1>
              <p className="mt-2 max-w-2xl text-sm sm:text-base text-slate-600">
                Progressive diploma &amp; undergraduate lessons paired directly with worked examples, diagrams, live simulations, and knowledge checks.
              </p>
            </div>

            <div className="w-full sm:w-64 rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
              <div className="flex justify-between text-xs font-semibold text-[#081938]">
                <span>Academy Progress</span>
                <span className="font-mono text-[#1D4ED8]">{pct}%</span>
              </div>
              <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                <div className="h-full bg-[#1D4ED8]" style={{ width: `${pct}%` }} />
              </div>
              <div className="text-[11px] text-slate-500">
                {completedCount} of {totalLessons} lessons completed (local storage)
              </div>
              {store.lastLesson && (
                <Link
                  href={`/virtual-lab/academy/${store.lastLesson.courseSlug}/${store.lastLesson.lessonSlug}`}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1D4ED8] hover:underline"
                >
                  <span>Resume: {store.lastLesson.title}</span>
                  <ArrowRight className="h-3 w-3" />
                </Link>
              )}
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedCat('all')}
                className={`rounded-md border px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                  selectedCat === 'all'
                    ? 'border-[#081938] bg-[#081938] text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-[#1D4ED8]'
                }`}
              >
                All Tracks (10)
              </button>
              {ACADEMY_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCat(cat.id)}
                  className={`rounded-md border px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                    selectedCat === cat.id
                      ? 'border-[#081938] bg-[#081938] text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-[#1D4ED8]'
                  }`}
                >
                  {cat.shortName}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <select
                aria-label="Filter courses by difficulty"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as 'All' | AcademyDifficulty)}
                className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#081938]"
              >
                <option value="All">All Levels</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search courses…"
                  className="w-40 rounded-md border border-slate-200 bg-white py-1.5 pl-8 pr-2 text-xs text-[#081938] focus:border-[#1D4ED8] focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((course) => {
            const cat = ACADEMY_CATEGORIES.find((c) => c.id === course.category);
            const lessonTotal = course.chapters.reduce((s, ch) => s + ch.lessons.length, 0);
            const doneHere = course.chapters.reduce(
              (s, ch) =>
                s +
                ch.lessons.filter((l) =>
                  Boolean(store.completedLessons[lessonKey(course.slug, l.slug)])
                ).length,
              0
            );

            return (
              <article
                key={course.slug}
                className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 sm:p-6 hover:border-[#1D4ED8]/60 transition-colors"
              >
                <div className="flex items-center justify-between gap-2 text-[10.5px] font-semibold">
                  <div className="flex items-center gap-1.5">
                    <span className="rounded bg-[#081938] px-2 py-0.5 font-mono text-white">
                      {course.code}
                    </span>
                    <span className="rounded bg-blue-50 border border-blue-200 px-2 py-0.5 text-[#1D4ED8]">
                      {course.difficulty}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-slate-500">
                    <Clock className="h-3 w-3" />
                    {course.durationMin}m
                  </span>
                </div>

                <div className="mt-2.5 text-[10.5px] font-semibold uppercase tracking-wide text-slate-500">
                  {cat?.name}
                </div>
                <h2 className="mt-1 text-base font-bold text-[#081938] leading-snug">
                  {course.title}
                </h2>
                <p className="mt-1.5 text-xs sm:text-[13px] text-slate-600 line-clamp-2 leading-relaxed">
                  {course.description}
                </p>

                <div className="mt-auto pt-4">
                  <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-500">
                      {doneHere === lessonTotal && lessonTotal > 0 ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                      ) : null}
                      {doneHere}/{lessonTotal} lessons
                    </span>
                    <Link
                      href={`/virtual-lab/academy/${course.slug}`}
                      className="inline-flex items-center gap-1 rounded-md bg-[#081938] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1D4ED8] transition-colors"
                    >
                      <span>Start Course</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
