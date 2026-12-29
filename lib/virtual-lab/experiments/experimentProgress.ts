import type { ExperimentProgressEntry, ExperimentProgressStore } from './experimentTypes';

const STORAGE_KEY = 'srtronix_virtual_lab_exp_progress_v1';

const EMPTY_STORE: ExperimentProgressStore = {
  studentName: '',
  entries: {},
};

export function loadExperimentProgress(): ExperimentProgressStore {
  if (typeof window === 'undefined') return EMPTY_STORE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_STORE;
    const parsed = JSON.parse(raw) as Partial<ExperimentProgressStore>;
    return {
      studentName: typeof parsed.studentName === 'string' ? parsed.studentName : '',
      lastVisitedSlug: typeof parsed.lastVisitedSlug === 'string' ? parsed.lastVisitedSlug : undefined,
      entries: parsed.entries && typeof parsed.entries === 'object' ? parsed.entries : {},
    };
  } catch {
    return EMPTY_STORE;
  }
}

function saveStore(store: ExperimentProgressStore) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function markExperimentVisited(slug: string): ExperimentProgressStore {
  const store = loadExperimentProgress();
  const now = new Date().toISOString();
  const prev = store.entries[slug];
  store.lastVisitedSlug = slug;
  store.entries[slug] = {
    slug,
    startedAt: prev?.startedAt ?? now,
    completedAt: prev?.completedAt,
    quizScore: prev?.quizScore,
    quizTotal: prev?.quizTotal,
    observations: prev?.observations,
    lastVisitedAt: now,
  };
  saveStore(store);
  return store;
}

export function markExperimentCompleted(slug: string, completed = true): ExperimentProgressStore {
  const store = loadExperimentProgress();
  const now = new Date().toISOString();
  const prev = store.entries[slug];
  store.entries[slug] = {
    slug,
    startedAt: prev?.startedAt ?? now,
    completedAt: completed ? now : undefined,
    quizScore: prev?.quizScore,
    quizTotal: prev?.quizTotal,
    observations: prev?.observations,
    lastVisitedAt: now,
  };
  saveStore(store);
  return store;
}

export function saveExperimentQuizScore(
  slug: string,
  score: number,
  total: number
): ExperimentProgressStore {
  const store = loadExperimentProgress();
  const now = new Date().toISOString();
  const prev = store.entries[slug];
  store.entries[slug] = {
    slug,
    startedAt: prev?.startedAt ?? now,
    completedAt: prev?.completedAt,
    quizScore: score,
    quizTotal: total,
    observations: prev?.observations,
    lastVisitedAt: now,
  };
  saveStore(store);
  return store;
}

export function saveExperimentObservations(
  slug: string,
  observations: string
): ExperimentProgressStore {
  const store = loadExperimentProgress();
  const now = new Date().toISOString();
  const prev = store.entries[slug];
  store.entries[slug] = {
    slug,
    startedAt: prev?.startedAt ?? now,
    completedAt: prev?.completedAt,
    quizScore: prev?.quizScore,
    quizTotal: prev?.quizTotal,
    observations,
    lastVisitedAt: now,
  };
  saveStore(store);
  return store;
}

export function saveStudentName(name: string): ExperimentProgressStore {
  const store = loadExperimentProgress();
  store.studentName = name;
  saveStore(store);
  return store;
}

export function summarizeProgress(
  store: ExperimentProgressStore,
  totalExperiments: number
) {
  const entries = Object.values(store.entries) as ExperimentProgressEntry[];
  const startedCount = entries.length;
  const completedCount = entries.filter((e) => Boolean(e.completedAt)).length;
  const quizEntries = entries.filter(
    (e) => typeof e.quizScore === 'number' && typeof e.quizTotal === 'number' && e.quizTotal > 0
  );
  const avgQuizPct =
    quizEntries.length > 0
      ? Math.round(
          (quizEntries.reduce((acc, e) => acc + (e.quizScore! / e.quizTotal!) * 100, 0) /
            quizEntries.length)
        )
      : null;

  return {
    startedCount,
    completedCount,
    totalExperiments,
    completionPct:
      totalExperiments > 0 ? Math.round((completedCount / totalExperiments) * 100) : 0,
    avgQuizPct,
    quizCount: quizEntries.length,
    lastVisitedSlug: store.lastVisitedSlug,
  };
}
