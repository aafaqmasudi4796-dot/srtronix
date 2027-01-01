'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ExternalLink,
  Clock,
} from 'lucide-react';
import {
  lessonKey,
  loadAcademyProgress,
  recordLessonVisited,
  toggleLessonCompleted,
} from '@/lib/virtual-lab/academy/academyProgress';
import type { AcademyCourse, AcademyLesson } from '@/lib/virtual-lab/academy/academyTypes';
import { LessonDiagram } from './LessonDiagram';

interface LessonViewerProps {
  course: AcademyCourse;
  chapterTitle: string;
  lesson: AcademyLesson;
}

export function LessonViewer({ course, chapterTitle, lesson }: LessonViewerProps) {
  const [completed, setCompleted] = useState(false);
  const [selectedOpt, setSelectedOpt] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    const store = recordLessonVisited(course.slug, lesson.slug, lesson.title);
    const done = Boolean(store.completedLessons[lessonKey(course.slug, lesson.slug)]);
    const t = window.setTimeout(() => setCompleted(done), 0);
    return () => window.clearTimeout(t);
  }, [course.slug, lesson.slug, lesson.title]);

  const handleToggleDone = () => {
    const updated = toggleLessonCompleted(course.slug, lesson.slug, lesson.title);
    setCompleted(Boolean(updated.completedLessons[lessonKey(course.slug, lesson.slug)]));
  };

  const isRight = selectedOpt === lesson.check.answer;

  // Locate next lesson if present
  const allLessons = course.chapters.flatMap((ch) => ch.lessons);
  const idx = allLessons.findIndex((l) => l.slug === lesson.slug);
  const nextLesson = idx >= 0 && idx < allLessons.length - 1 ? allLessons[idx + 1] : null;

  return (
    <div className="bg-slate-50/50 min-h-[calc(100vh-3.5rem)] pb-16">
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Link
              href={`/virtual-lab/academy/${course.slug}`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] hover:text-[#081938]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{course.code}: {course.title}</span>
            </Link>

            <button
              type="button"
              onClick={handleToggleDone}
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

          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="font-semibold text-[#1D4ED8]">{chapterTitle}</span>
            <span>·</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3" /> {lesson.durationMin} min
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#081938]">
            {lesson.title}
          </h1>
          <p className="text-sm sm:text-base text-slate-600">{lesson.introduction}</p>
        </div>
      </div>

      <article className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 pt-8 space-y-6">
        {/* Explanation & Theory */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
          <h2 className="text-base font-bold text-[#081938]">Detailed Explanation &amp; Theory</h2>
          <p className="text-sm text-slate-700 leading-relaxed">{lesson.explanation}</p>
          <p className="text-sm text-slate-700 leading-relaxed">{lesson.theory}</p>

          <LessonDiagram type={lesson.diagramType} />

          <div className="flex flex-wrap gap-2">
            {lesson.formulas.map((f) => (
              <code
                key={f}
                className="rounded-md border border-blue-200 bg-blue-50/70 px-3 py-1.5 font-mono text-xs font-semibold text-[#081938]"
              >
                {f}
              </code>
            ))}
          </div>
        </section>

        {/* Definitions */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#1D4ED8]">Key Definitions</h2>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {lesson.definitions.map((d) => (
              <div key={d.term} className="rounded-lg border border-slate-200 bg-slate-50/70 p-3">
                <dt className="font-bold text-[#081938]">{d.term}</dt>
                <dd className="mt-1 text-slate-600">{d.meaning}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Worked Numerical Example */}
        <section className="rounded-xl border border-blue-200 bg-blue-50/50 p-5 sm:p-6 space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#1D4ED8]">
            Worked Numerical Example
          </h2>
          <p className="text-sm font-semibold text-[#081938]">{lesson.workedExample.problem}</p>
          <ol className="list-decimal list-inside space-y-1 text-xs sm:text-sm text-slate-700 font-mono">
            {lesson.workedExample.steps.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ol>
          <div className="rounded-md bg-white border border-blue-200 px-3 py-2 text-xs font-bold text-[#081938]">
            Answer: {lesson.workedExample.answer}
          </div>
        </section>

        {/* Interactive Lab Link */}
        <section className="rounded-xl bg-[#081938] text-white p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-wider text-sky-300">
              Hands-On Simulation Activity
            </div>
            <div className="text-base font-bold mt-0.5">{lesson.interactiveLabel}</div>
          </div>
          <Link
            href={lesson.interactiveHref}
            className="inline-flex items-center gap-2 rounded-md bg-[#4A7EB8] px-4 py-2 text-xs font-bold text-white hover:bg-[#38BDF8] hover:text-[#040D1E] transition-colors"
          >
            <span>Open Simulation</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </section>

        {/* Applications & Mistakes */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#081938]">
              Practical Applications
            </h2>
            <ul className="list-disc list-inside text-xs sm:text-sm text-slate-700 space-y-1">
              {lesson.applications.map((a, i) => (
                <li key={i}>{a}</li>
              ))}
            </ul>
          </section>

          <section className="rounded-xl border border-amber-200 bg-amber-50/60 p-5 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-800">
              <AlertTriangle className="h-3.5 w-3.5" />
              <span>Common Mistakes</span>
            </div>
            <ul className="list-disc list-inside text-xs sm:text-sm text-amber-950 space-y-1">
              {lesson.commonMistakes.map((m, i) => (
                <li key={i}>{m}</li>
              ))}
            </ul>
          </section>
        </div>

        {/* Summary */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-1.5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">Summary</h2>
          <p className="text-sm text-slate-700">{lesson.summary}</p>
        </section>

        {/* Knowledge Check */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
          <h2 className="text-sm font-bold text-[#081938]">Quick Knowledge Check</h2>
          <p className="text-sm text-slate-700 font-medium">{lesson.check.question}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {lesson.check.options.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  setSelectedOpt(opt);
                  setChecked(true);
                  if (opt === lesson.check.answer && !loadAcademyProgress().completedLessons[lessonKey(course.slug, lesson.slug)]) {
                    toggleLessonCompleted(course.slug, lesson.slug, lesson.title);
                    setCompleted(true);
                  }
                }}
                className={`rounded-md border px-3 py-2 text-left text-xs font-medium cursor-pointer transition-colors ${
                  selectedOpt === opt
                    ? 'border-[#1D4ED8] bg-blue-50 text-[#1D4ED8] font-semibold'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
          {checked && (
            <div
              className={`flex items-start gap-2 rounded-md border p-3 text-xs ${
                isRight
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'border-rose-200 bg-rose-50 text-rose-800'
              }`}
            >
              {isRight ? <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" /> : <XCircle className="h-4 w-4 shrink-0 mt-0.5" />}
              <div>
                <strong>{isRight ? 'Correct!' : `Answer: ${lesson.check.answer}`}</strong>{' '}
                {lesson.check.explanation}
              </div>
            </div>
          )}
        </section>

        {/* Footer Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <Link
            href={`/virtual-lab/academy/${course.slug}`}
            className="text-xs font-semibold text-slate-600 hover:text-[#081938]"
          >
            ← Back to Course Syllabus
          </Link>
          {nextLesson && (
            <Link
              href={`/virtual-lab/academy/${course.slug}/${nextLesson.slug}`}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#1D4ED8] px-4 py-2 text-xs font-bold text-white hover:bg-[#081938]"
            >
              <span>Next Lesson: {nextLesson.title}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </article>
    </div>
  );
}
