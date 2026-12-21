import type { Metadata } from 'next';
import { ExperimentsView } from '@/components/virtual-lab/ExperimentsView';

export const metadata: Metadata = {
  title: 'Experiments | SRTRONIX Virtual Lab',
  description:
    'Guided electronics measurement experiments covering time-domain analysis, signal generation, and harmonic spectrum inspection.',
};

export default function ExperimentsPage() {
  return <ExperimentsView />;
}
