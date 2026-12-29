import { Suspense } from 'react';
import type { Metadata } from 'next';
import { CircuitLabClient } from '@/components/virtual-lab/circuits/CircuitLabClient';
import { BreadcrumbJsonLd } from '@/components/seo/JsonLd';
import { SITE_URL, DEFAULT_KEYWORDS } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Circuit Simulator | SRTRONIX Virtual Lab',
  description:
    'Interactive schematic editor and circuit simulator powered by Modified Nodal Analysis (DC) and Backward Euler transient integration for RC, RL, diode, and resistor circuits.',
  keywords: [
    ...DEFAULT_KEYWORDS,
    'online circuit simulator',
    'Modified Nodal Analysis simulator',
    'RC transient simulator',
    'SRTRONIX Virtual Lab circuits',
  ],
  alternates: {
    canonical: '/virtual-lab/circuits',
  },
  openGraph: {
    title: 'SRTRONIX Virtual Lab — Circuit Simulator',
    description:
      'Design schematics, wire components, run DC MNA & transient simulations, and inspect node voltages, currents, and FFT spectra.',
    url: `${SITE_URL}/virtual-lab/circuits`,
    type: 'website',
  },
};

export default function CircuitsPage() {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', path: '/' },
          { name: 'Virtual Lab', path: '/virtual-lab' },
          { name: 'Circuit Simulator', path: '/virtual-lab/circuits' },
        ]}
      />
      <Suspense
        fallback={
          <div className="min-h-[60vh] flex items-center justify-center bg-[#040D1E] text-sm text-sky-200 font-mono">
            Loading Circuit Simulator…
          </div>
        }
      >
        <CircuitLabClient />
      </Suspense>
    </>
  );
}
