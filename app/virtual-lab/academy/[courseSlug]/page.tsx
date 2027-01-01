import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowLeft, ArrowRight, Clock, FlaskConical } from 'lucide-react';
import {
  ACADEMY_CATEGORIES,
  ACADEMY_COURSES,
  getCourseBySlug,
} from '@/lib/virtual-lab/academy/academyCatalog';
import { getExperimentBySlug } from '@/lib/virtual-lab/experiments/experimentCatalog';
import { BreadcrumbJsonLd } from '@/components/seo/JsonLd';

export function generateStaticParams() {
  return ACADEMY_COURSES.map((c) => ({ courseSlug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ courseSlug: string }>;
}): Promise<Metadata> {
  const { courseSlug } = await params;
  const course = getCourseBySlug(courseSlug);
  if (!course) return { title: 'Course Not Found | SRTRONIX Academy' };
  return {
    title: `${course.code}: ${course.title} | SRTRONIX Academy`,
    description: course.description,
    alternates: { canonical: `/virtual-lab/academy/${course.slug}` },
  };
}

export default async function CoursePage({
  params,
}: {
  params: Promise<{ courseSlug: string }>;
}) {
  const { courseSlug } = await params;
  const course = getCourseBySlug(courseSlug);
  if (!course) notFound();

  const cat = ACADEMY_CATEGORIES.find((c) => c.id === course.category);

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', path: '/' },
          { name: 'Virtual Lab', path: '/virtual-lab' },
          { name: 'Academy', path: '/virtual-lab/academy' },
          { name: course.title, path: `/virtual-lab/academy/${course.slug}` },
        ]}
      />
      <div className="bg-slate-50/50 min-h-[calc(100vh-3.5rem)] pb-16">
        <div className="border-b border-slate-200 bg-white">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-4">
            <Link
              href="/virtual-lab/academy"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] hover:text-[#081938]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>All Courses</span>
            </Link>
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className="rounded bg-[#081938] px-2.5 py-0.5 font-mono text-white">{course.code}</span>
              <span className="rounded bg-blue-50 border border-blue-200 px-2.5 py-0.5 text-[#1D4ED8]">{course.difficulty}</span>
              <span className="text-slate-500">{cat?.name}</span>
              <span className="inline-flex items-center gap-1 text-slate-500">
                <Clock className="h-3.5 w-3.5" /> {course.durationMin} min
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#081938]">{course.title}</h1>
            <p className="text-sm sm:text-base text-slate-600 max-w-3xl">{course.description}</p>
          </div>
        </div>

        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">Learning Objectives</h2>
              <ul className="list-disc list-inside text-sm text-slate-700 space-y-1">
                {course.objectives.map((o, i) => (
                  <li key={i}>{o}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">Prerequisites</h2>
              <ul className="list-disc list-inside text-sm text-slate-700 space-y-1">
                {course.prerequisites.map((p, i) => (
                  <li key={i}>{p}</li>
                ))}
              </ul>
            </div>
          </div>

          <section className="space-y-4">
            <h2 className="text-lg font-bold text-[#081938]">Course Syllabus</h2>
            {course.chapters.map((ch) => (
              <div key={ch.title} className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                <div className="border-b border-slate-200 bg-slate-50 px-5 py-3 text-sm font-bold text-[#081938]">
                  {ch.title}
                </div>
                <div className="divide-y divide-slate-100">
                  {ch.lessons.map((l) => (
                    <Link
                      key={l.slug}
                      href={`/virtual-lab/academy/${course.slug}/${l.slug}`}
                      className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-blue-50/40 transition-colors"
                    >
                      <div>
                        <div className="text-sm font-semibold text-[#081938]">{l.title}</div>
                        <div className="text-xs text-slate-500 mt-0.5">{l.introduction}</div>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#1D4ED8]">
                        <span>{l.durationMin}m</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </section>

          {course.relatedExperimentSlugs.length > 0 && (
            <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
                <FlaskConical className="h-3.5 w-3.5" />
                <span>Related Hands-On Experiments</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {course.relatedExperimentSlugs.map((slug) => {
                  const exp = getExperimentBySlug(slug);
                  if (!exp) return null;
                  return (
                    <Link
                      key={slug}
                      href={`/virtual-lab/experiments/${slug}`}
                      className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#081938] hover:border-[#1D4ED8] hover:text-[#1D4ED8]"
                    >
                      {exp.number}: {exp.title} →
                    </Link>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </div>
    </>
  );
}
