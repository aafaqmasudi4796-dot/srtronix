'use client';

import React, { useEffect, useState } from 'react';
import { Award, CheckCircle2, Clock, Play, RotateCcw, XCircle } from 'lucide-react';
import {
  QUESTION_BANK,
  QUIZ_TOPICS,
  type BankQuestion,
  type QuizTopicId,
} from '@/lib/virtual-lab/quizzes/questionBank';

const STORAGE_KEY = 'srtronix_virtual_lab_quiz_history_v1';

interface QuizAttemptSummary {
  topic: string;
  score: number;
  total: number;
  pct: number;
  date: string;
}

export function QuizCenterClient() {
  const [topic, setTopic] = useState<QuizTopicId>('all');
  const [timedMode, setTimedMode] = useState(true);
  const [started, setStarted] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [timeLeftSec, setTimeLeftSec] = useState(300);
  const [history, setHistory] = useState<QuizAttemptSummary[]>([]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const t = window.setTimeout(() => setHistory(parsed), 0);
          return () => window.clearTimeout(t);
        }
      }
    } catch {
      // Ignore storage error
    }
  }, []);

  const activeQuestions =
    topic === 'all' ? QUESTION_BANK : QUESTION_BANK.filter((q) => q.topic === topic);

  const isCorrect = (q: BankQuestion): boolean => {
    const raw = (answers[q.id] ?? '').trim();
    if (!raw) return false;
    if (q.type === 'numerical' && typeof q.numericAnswer === 'number') {
      const v = Number(raw);
      if (!Number.isFinite(v)) return false;
      const tol = ((q.tolerancePct ?? 2) / 100) * Math.max(0.1, Math.abs(q.numericAnswer));
      return Math.abs(v - q.numericAnswer) <= tol;
    }
    return raw.toLowerCase() === q.correctAnswer.toLowerCase();
  };

  const finalizeQuiz = () => {
    const score = activeQuestions.reduce((acc, q) => acc + (isCorrect(q) ? 1 : 0), 0);
    setSubmitted(true);
    const entry: QuizAttemptSummary = {
      topic: QUIZ_TOPICS.find((t) => t.id === topic)?.label ?? topic,
      score,
      total: activeQuestions.length,
      pct: Math.round((score / Math.max(1, activeQuestions.length)) * 100),
      date: new Date().toLocaleDateString(),
    };
    const next = [entry, ...history].slice(0, 12);
    setHistory(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore
    }
  };

  // Optional countdown timer
  useEffect(() => {
    if (!started || submitted || !timedMode) return;
    const id = window.setInterval(() => {
      setTimeLeftSec((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [started, submitted, timedMode]);

  const startQuiz = () => {
    setAnswers({});
    setSubmitted(false);
    setTimeLeftSec(activeQuestions.length * 45);
    setStarted(true);
  };

  const mins = Math.floor(timeLeftSec / 60);
  const secs = String(timeLeftSec % 60).padStart(2, '0');
  const finalScore = submitted
    ? activeQuestions.reduce((acc, q) => acc + (isCorrect(q) ? 1 : 0), 0)
    : 0;

  return (
    <div className="bg-slate-50/60 min-h-[calc(100vh-3.5rem)] pb-16">
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
            <Award className="h-3.5 w-3.5" />
            <span>Assessment &amp; Question Bank</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#081938]">
            Timed Electronics Quiz Center
          </h1>
          <p className="max-w-2xl text-sm text-slate-600">
            Practice MCQ and numerical engineering problems organized by topic, with optional countdown timer, instant explanations, and local score history.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 space-y-6">
        {!started ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6 space-y-5">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-[#081938] block">
                  Select Topic
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {QUIZ_TOPICS.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTopic(t.id)}
                      className={`rounded-md border px-3 py-2 text-xs font-semibold cursor-pointer ${
                        topic === t.id
                          ? 'border-[#081938] bg-[#081938] text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-[#1D4ED8]'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex items-center gap-2.5 text-sm font-medium text-[#081938] cursor-pointer">
                <input
                  type="checkbox"
                  checked={timedMode}
                  onChange={(e) => setTimedMode(e.target.checked)}
                  className="h-4 w-4 accent-[#1D4ED8]"
                />
                <span>Enable Timer (45s per question)</span>
              </label>

              <button
                type="button"
                onClick={startQuiz}
                className="inline-flex items-center gap-2 rounded-md bg-[#1D4ED8] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#081938] cursor-pointer"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>Start Quiz ({activeQuestions.length} Questions)</span>
              </button>
            </div>

            <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#081938]">
                Recent Score History (Local)
              </h2>
              {history.length === 0 ? (
                <p className="text-xs text-slate-500">No attempts yet. Complete a quiz to track scores.</p>
              ) : (
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {history.map((h, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                    >
                      <div>
                        <div className="font-semibold text-[#081938]">{h.topic}</div>
                        <div className="text-[10.5px] text-slate-500">{h.date}</div>
                      </div>
                      <span className="font-mono font-bold text-[#1D4ED8]">
                        {h.score}/{h.total} ({h.pct}%)
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-6 py-4">
              <div className="text-sm font-bold text-[#081938]">
                {QUIZ_TOPICS.find((t) => t.id === topic)?.label} · {activeQuestions.length} Questions
              </div>
              <div className="flex items-center gap-3">
                {timedMode && !submitted && (
                  <span className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-xs font-bold ${timeLeftSec < 30 ? 'border-rose-300 bg-rose-50 text-rose-700' : 'border-slate-200 bg-slate-50 text-[#081938]'}`}>
                    <Clock className="h-3.5 w-3.5" />
                    {mins}:{secs}
                  </span>
                )}
                {submitted && (
                  <span className="rounded-md bg-emerald-50 border border-emerald-200 px-3 py-1 font-mono text-xs font-bold text-emerald-700">
                    Score: {finalScore}/{activeQuestions.length} ({Math.round((finalScore / activeQuestions.length) * 100)}%)
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => setStarted(false)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-[#081938] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Change Topic</span>
                </button>
              </div>
            </div>

            {activeQuestions.map((q, idx) => {
              const ok = submitted ? isCorrect(q) : null;
              return (
                <div key={q.id} className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
                  <div className="flex items-center justify-between gap-2 text-[10.5px] font-semibold">
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-700 uppercase">
                      {q.topic}
                    </span>
                    <span className="text-slate-500">{q.difficulty}</span>
                  </div>
                  <p className="text-sm font-semibold text-[#081938]">
                    {idx + 1}. {q.prompt}
                  </p>

                  {q.type === 'mcq' && q.options ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          disabled={submitted}
                          onClick={() => setAnswers((p) => ({ ...p, [q.id]: opt }))}
                          className={`rounded-md border px-3 py-2 text-left text-xs font-medium cursor-pointer disabled:cursor-default ${
                            answers[q.id] === opt
                              ? 'border-[#1D4ED8] bg-blue-50 text-[#1D4ED8] font-semibold'
                              : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        step="any"
                        disabled={submitted}
                        value={answers[q.id] ?? ''}
                        onChange={(e) => setAnswers((p) => ({ ...p, [q.id]: e.target.value }))}
                        placeholder="Enter number…"
                        className="w-48 rounded-md border border-slate-300 px-3 py-1.5 font-mono text-sm text-[#081938]"
                      />
                      {q.unit && <span className="font-mono text-xs font-semibold text-slate-600">{q.unit}</span>}
                    </div>
                  )}

                  {submitted && (
                    <div className={`flex items-start gap-2 rounded-md border px-3 py-2 text-xs ${ok ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-rose-200 bg-rose-50 text-rose-800'}`}>
                      {ok ? <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" /> : <XCircle className="h-4 w-4 shrink-0 mt-0.5" />}
                      <div>
                        <strong>{ok ? 'Correct!' : `Answer: ${q.correctAnswer}${q.unit ? ` ${q.unit}` : ''}`}</strong>{' '}
                        {q.explanation}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {!submitted ? (
              <button
                type="button"
                onClick={finalizeQuiz}
                className="rounded-md bg-[#1D4ED8] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#081938] cursor-pointer"
              >
                Submit Assessment
              </button>
            ) : (
              <button
                type="button"
                onClick={startQuiz}
                className="rounded-md bg-[#081938] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#1D4ED8] cursor-pointer"
              >
                Retake Quiz
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
