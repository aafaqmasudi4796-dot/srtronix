import type { Metadata } from 'next';
import { LearningView } from '@/components/virtual-lab/LearningView';

export const metadata: Metadata = {
  title: 'Learning Center | SRTRONIX Virtual Lab',
  description:
    'Tutorials, practical oscilloscope and spectrum guides, and interactive electronics fundamentals.',
};

export default function LearningPage() {
  return <LearningView />;
}
