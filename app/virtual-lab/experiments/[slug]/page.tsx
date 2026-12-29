import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import {
  EXPERIMENT_CATALOG,
  getExperimentBySlug,
} from '@/lib/virtual-lab/experiments/experimentCatalog';
import { ExperimentViewer } from '@/components/virtual-lab/experiments/ExperimentViewer';
import { BreadcrumbJsonLd } from '@/components/seo/JsonLd';
import { SITE_URL } from '@/lib/site';

export function generateStaticParams() {
  return EXPERIMENT_CATALOG.map((exp) => ({ slug: exp.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const exp = getExperimentBySlug(slug);
  if (!exp) return { title: 'Experiment Not Found | SRTRONIX Virtual Lab' };

  return {
    title: `${exp.number}: ${exp.title} | SRTRONIX Virtual Lab`,
    description: exp.introduction,
    alternates: { canonical: `/virtual-lab/experiments/${exp.slug}` },
    openGraph: {
      title: `${exp.number}: ${exp.title} | SRTRONIX Virtual Lab`,
      description: exp.introduction,
      url: `${SITE_URL}/virtual-lab/experiments/${exp.slug}`,
      type: 'article',
    },
  };
}

export default async function ExperimentDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const exp = getExperimentBySlug(slug);
  if (!exp) notFound();

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', path: '/' },
          { name: 'Virtual Lab', path: '/virtual-lab' },
          { name: 'Experiments', path: '/virtual-lab/experiments' },
          { name: exp.title, path: `/virtual-lab/experiments/${exp.slug}` },
        ]}
      />
      <ExperimentViewer experiment={exp} />
    </>
  );
}
