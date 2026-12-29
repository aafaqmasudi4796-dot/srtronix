import type { Metadata } from 'next';
import { AcademyCatalog } from '@/components/virtual-lab/academy/AcademyCatalog';
import { BreadcrumbJsonLd } from '@/components/seo/JsonLd';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Electronics Learning Academy | SRTRONIX Virtual Lab',
  description:
    '10 structured electronics engineering tracks and 30 courses featuring worked examples, schematics, interactive simulations, and knowledge checks.',
  alternates: { canonical: '/virtual-lab/academy' },
  openGraph: {
    title: 'SRTRONIX Electronics Learning Academy',
    description:
      'Study Basic Electrical, Components, Analog, Digital, Network Theory, Instrumentation, Signals, Power, Embedded, and PCB Design.',
    url: `${SITE_URL}/virtual-lab/academy`,
    type: 'website',
  },
};

export default function AcademyPage() {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', path: '/' },
          { name: 'Virtual Lab', path: '/virtual-lab' },
          { name: 'Academy', path: '/virtual-lab/academy' },
        ]}
      />
      <AcademyCatalog />
    </>
  );
}
