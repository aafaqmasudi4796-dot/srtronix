import type { Metadata } from 'next';
import { DigitalLabClient } from '@/components/virtual-lab/digital/DigitalLabClient';
import { BreadcrumbJsonLd } from '@/components/seo/JsonLd';

export const metadata: Metadata = {
  title: 'Digital Logic Lab | SRTRONIX Virtual Lab',
  description:
    'Interactive AND, OR, NOT, NAND, NOR, XOR, XNOR gates, truth tables, De Morgan simplification, adders, MUX/DEMUX, SR latch, and D flip-flop.',
  alternates: { canonical: '/virtual-lab/digital' },
};

export default function DigitalLabPage() {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', path: '/' },
          { name: 'Virtual Lab', path: '/virtual-lab' },
          { name: 'Digital Logic Lab', path: '/virtual-lab/digital' },
        ]}
      />
      <DigitalLabClient />
    </>
  );
}
