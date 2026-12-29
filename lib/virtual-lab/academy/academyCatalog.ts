import { ACADEMY_COURSES_PART1 } from './coursesPart1';
import { ACADEMY_COURSES_PART2 } from './coursesPart2';
import {
  ACADEMY_CATEGORIES,
  type AcademyCategoryId,
  type AcademyCourse,
  type AcademyLesson,
} from './academyTypes';

export { ACADEMY_CATEGORIES };

export const ACADEMY_COURSES: AcademyCourse[] = [
  ...ACADEMY_COURSES_PART1,
  ...ACADEMY_COURSES_PART2,
];

export function getCourseBySlug(slug: string): AcademyCourse | undefined {
  return ACADEMY_COURSES.find((c) => c.slug === slug);
}

export function getCoursesByCategory(cat: AcademyCategoryId): AcademyCourse[] {
  return ACADEMY_COURSES.filter((c) => c.category === cat);
}

export function getLessonBySlugs(
  courseSlug: string,
  lessonSlug: string
): { course: AcademyCourse; chapterTitle: string; lesson: AcademyLesson } | undefined {
  const course = getCourseBySlug(courseSlug);
  if (!course) return undefined;
  for (const ch of course.chapters) {
    const found = ch.lessons.find((l) => l.slug === lessonSlug);
    if (found) return { course, chapterTitle: ch.title, lesson: found };
  }
  return undefined;
}

export function countAllLessons(): number {
  return ACADEMY_COURSES.reduce(
    (sum, c) => sum + c.chapters.reduce((cs, ch) => cs + ch.lessons.length, 0),
    0
  );
}

export function getAllLessonParams(): { courseSlug: string; lessonSlug: string }[] {
  const params: { courseSlug: string; lessonSlug: string }[] = [];
  for (const c of ACADEMY_COURSES) {
    for (const ch of c.chapters) {
      for (const l of ch.lessons) {
        params.push({ courseSlug: c.slug, lessonSlug: l.slug });
      }
    }
  }
  return params;
}
