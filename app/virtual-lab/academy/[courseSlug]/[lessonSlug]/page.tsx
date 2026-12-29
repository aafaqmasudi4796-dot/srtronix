import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import {
  getAllLessonParams,
  getLessonBySlugs,
} from '@/lib/virtual-lab/academy/academyCatalog';
import { LessonViewer } from '@/components/virtual-lab/academy/LessonViewer';
import { BreadcrumbJsonLd } from '@/components/seo/JsonLd';

export function generateStaticParams() {
  return getAllLessonParams();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ courseSlug: string; lessonSlug: string }>;
}): Promise<Metadata> {
  const { courseSlug, lessonSlug } = await params;
  const found = getLessonBySlugs(courseSlug, lessonSlug);
  if (!found) return { title: 'Lesson Not Found | SRTRONIX Academy' };
  return {
    title: `${found.lesson.title} | ${found.course.code} | SRTRONIX Academy`,
    description: found.lesson.introduction,
    alternates: { canonical: `/virtual-lab/academy/${courseSlug}/${lessonSlug}` },
  };
}

export default async function LessonPage({
  params,
}: {
  params: Promise<{ courseSlug: string; lessonSlug: string }>;
}) {
  const { courseSlug, lessonSlug } = await params;
  const found = getLessonBySlugs(courseSlug, lessonSlug);
  if (!found) notFound();

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', path: '/' },
          { name: 'Virtual Lab', path: '/virtual-lab' },
          { name: 'Academy', path: '/virtual-lab/academy' },
          { name: found.course.title, path: `/virtual-lab/academy/${courseSlug}` },
          { name: found.lesson.title, path: `/virtual-lab/academy/${courseSlug}/${lessonSlug}` },
        ]}
      />
      <LessonViewer
        course={found.course}
        chapterTitle={found.chapterTitle}
        lesson={found.lesson}
      />
    </>
  );
}
