import type { Metadata } from 'next';
import { ProjectsView } from '@/components/virtual-lab/ProjectsView';

export const metadata: Metadata = {
  title: 'Practical Projects | SRTRONIX Virtual Lab',
  description:
    'Applied electronics simulation projects for exploring harmonic fingerprinting, biased sensor signals, and digital clock timing.',
};

export default function ProjectsPage() {
  return <ProjectsView />;
}
