'use client';

import React, { useState } from 'react';
import { CheckCircle2, XCircle, HelpCircle } from 'lucide-react';
import type { ExperimentQuizQuestion } from '@/lib/virtual-lab/experiments/experimentTypes';

interface ExperimentQuizProps {
  questions: ExperimentQuizQuestion[];
  previousScore?: number;
  previousTotal?: number;
  onSubmitScore: (score: number, total: number) => void;
}

export function ExperimentQuiz({
  questions,
  previousScore,
  previousTotal,
  onSubmitScore,
}: ExperimentQuizProps) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const isCorrect = (q: ExperimentQuizQuestion): boolean => {
    const raw = (answers[q.id] ?? '').trim();
    if (!raw) return false;
    if (q.type === 'numerical' && typeof q.numericAnswer === 'number') {
      const val = Number(raw);
      if (!Number.isFinite(val)) return false;
      const tol = ((q.tolerancePct ?? 2) / 100) * Math.max(0.1, Math.abs(q.numericAnswer));
      return Math.abs(val - q.numericAnswer) <= tol;
    }
    return raw.toLowerCase() === q.correctAnswer.toLowerCase();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const score = questions.reduce((acc, q) => acc + (isCorrect(q) ? 1 : 0), 0);
    setSubmitted(true);
    onSubmitScore(score, questions.length);
  };

  const scoreNow = submitted ? questions.reduce((acc, q) => acc + (isCorrect(q) ? 1 : 0), 0) : null;

  return (
    <form onSubmit={handleSubmit} className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <HelpCircle className="h-4 w-4 text-[#1D4ED8]" />
          <h3 className="text-base font-bold text-[#081938]">Knowledge Check Quiz</h3>
        </div>
        {typeof previousScore === 'number' && typeof previousTotal === 'number' && !submitted && (
          <span className="rounded bg-blue-50 border border-blue-200 px-2.5 py-0.5 font-mono text-xs font-semibold text-[#1D4ED8]">
            Previous Score: {previousScore}/{previousTotal}
          </span>
        )}
        {submitted && scoreNow !== null && (
          <span
            className={`rounded border px-2.5 py-0.5 font-mono text-xs font-bold ${
              scoreNow === questions.length
                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                : 'bg-amber-50 border-amber-200 text-amber-800'
            }`}
          >
            Score: {scoreNow}/{questions.length}
          </span>
        )}
      </div>

      <div className="space-y-4">
        {questions.map((q, idx) => {
          const ok = submitted ? isCorrect(q) : null;
          return (
            <div key={q.id} className="rounded-lg border border-slate-200 bg-slate-50/50 p-4 space-y-2.5">
              <p className="text-sm font-semibold text-[#081938]">
                {idx + 1}. {q.prompt}
              </p>

              {q.type === 'mcq' && q.options ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt) => {
                    const selected = answers[q.id] === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          setAnswers((p) => ({ ...p, [q.id]: opt }));
                          setSubmitted(false);
                        }}
                        className={`rounded-md border px-3 py-2 text-left text-xs font-medium transition-colors cursor-pointer ${
                          selected
                            ? 'border-[#1D4ED8] bg-blue-50 text-[#1D4ED8] font-semibold'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    step="any"
                    value={answers[q.id] ?? ''}
                    onChange={(e) => {
                      setAnswers((p) => ({ ...p, [q.id]: e.target.value }));
                      setSubmitted(false);
                    }}
                    placeholder="Enter numerical answer…"
                    className="w-48 rounded-md border border-slate-300 bg-white px-3 py-1.5 font-mono text-sm text-[#081938] focus:border-[#1D4ED8] focus:outline-none"
                  />
                  {q.unit && <span className="font-mono text-xs font-semibold text-slate-600">{q.unit}</span>}
                </div>
              )}

              {submitted && (
                <div
                  className={`flex items-start gap-2 rounded-md border px-3 py-2 text-xs ${
                    ok
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                      : 'border-rose-200 bg-rose-50 text-rose-800'
                  }`}
                >
                  {ok ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <strong>{ok ? 'Correct!' : `Answer: ${q.correctAnswer}${q.unit ? ` ${q.unit}` : ''}`}</strong>{' '}
                    <span>{q.explanation}</span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <button
        type="submit"
        className="inline-flex items-center justify-center rounded-md bg-[#1D4ED8] px-5 py-2 text-xs font-bold text-white hover:bg-[#081938] transition-colors cursor-pointer"
      >
        {submitted ? 'Re-Check Answers' : 'Check Answers'}
      </button>
    </form>
  );
}
