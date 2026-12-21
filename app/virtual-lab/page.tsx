import { Suspense } from 'react';
import type { Metadata } from 'next';
import { VirtualLabClient } from '@/components/virtual-lab/VirtualLabClient';
import { BreadcrumbJsonLd } from '@/components/seo/JsonLd';
import { SITE_URL, DEFAULT_KEYWORDS } from '@/lib/site';

export const metadata: Metadata = {
  title: 'SRTRONIX Virtual Lab | Interactive Oscilloscope, Signal Generator & Spectrum Analyser',
  description:
    'Explore electronic measurement with the SRTRONIX Virtual Lab. Experiment with an interactive digital oscilloscope, DDS signal generator, and simulated spectrum analyser directly in your browser.',
  keywords: [
    ...DEFAULT_KEYWORDS,
    'virtual oscilloscope simulator',
    'online signal generator simulator',
    'simulated spectrum analyser',
    'interactive electronics laboratory',
    'SRTRONIX Virtual Lab',
  ],
  alternates: {
    canonical: '/virtual-lab',
  },
  openGraph: {
    title: 'SRTRONIX Virtual Lab | Explore. Experiment. Understand.',
    description:
      'Interactive virtual electronics laboratory featuring a simulated oscilloscope, signal generator, spectrum analyser, and learning guides.',
    url: `${SITE_URL}/virtual-lab`,
    type: 'website',
    images: [
      {
        url: '/assets/images/electronic_smart_work_station.jpg',
        width: 1200,
        height: 630,
        alt: 'SRTRONIX Virtual Lab - Interactive Electronic Measurement Simulator',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SRTRONIX Virtual Lab | Explore. Experiment. Understand.',
    description:
      'Interactive virtual oscilloscope, signal generator, and simulated spectrum analyser by SRTRONIX.',
    images: ['/assets/images/electronic_smart_work_station.jpg'],
  },
};

export default function VirtualLabPage() {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', path: '/' },
          { name: 'Virtual Lab', path: '/virtual-lab' },
        ]}
      />
      <Suspense
        fallback={
          <div className="min-h-[60vh] flex items-center justify-center bg-white text-sm text-slate-500 font-mono">
            Loading SRTRONIX Virtual Lab…
          </div>
        }
      >
        <VirtualLabClient />
      </Suspense>
    </>
  );
}
