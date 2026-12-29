export interface AcademyProgressStore {
  completedLessons: Record<string, string>; // key: "courseSlug/lessonSlug" -> ISO timestamp
  lastLesson?: { courseSlug: string; lessonSlug: string; title: string };
}

const STORAGE_KEY = 'srtronix_virtual_lab_academy_v1';

const EMPTY: AcademyProgressStore = { completedLessons: {} };

export function lessonKey(courseSlug: string, lessonSlug: string): string {
  return `${courseSlug}/${lessonSlug}`;
}

export function loadAcademyProgress(): AcademyProgressStore {
  if (typeof window === 'undefined') return EMPTY;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw) as Partial<AcademyProgressStore>;
    return {
      completedLessons:
        parsed.completedLessons && typeof parsed.completedLessons === 'object'
          ? parsed.completedLessons
          : {},
      lastLesson: parsed.lastLesson,
    };
  } catch {
    return EMPTY;
  }
}

function saveStore(store: AcademyProgressStore) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore quota errors
  }
}

export function toggleLessonCompleted(
  courseSlug: string,
  lessonSlug: string,
  title: string
): AcademyProgressStore {
  const store = loadAcademyProgress();
  const key = lessonKey(courseSlug, lessonSlug);
  if (store.completedLessons[key]) {
    delete store.completedLessons[key];
  } else {
    store.completedLessons[key] = new Date().toISOString();
  }
  store.lastLesson = { courseSlug, lessonSlug, title };
  saveStore(store);
  return store;
}

export function recordLessonVisited(
  courseSlug: string,
  lessonSlug: string,
  title: string
): AcademyProgressStore {
  const store = loadAcademyProgress();
  store.lastLesson = { courseSlug, lessonSlug, title };
  saveStore(store);
  return store;
}
