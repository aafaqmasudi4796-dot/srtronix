import type { Metadata } from 'next';
import { QuizCenterClient } from '@/components/virtual-lab/quizzes/QuizCenterClient';
import { BreadcrumbJsonLd } from '@/components/seo/JsonLd';

export const metadata: Metadata = {
  title: 'Timed Quiz Center | SRTRONIX Virtual Lab',
  description:
    'Topic-wise MCQ and numerical electronics assessments with countdown timer, explanations, and local score history.',
  alternates: { canonical: '/virtual-lab/quizzes' },
};

export default function QuizzesPage() {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', path: '/' },
          { name: 'Virtual Lab', path: '/virtual-lab' },
          { name: 'Quiz Center', path: '/virtual-lab/quizzes' },
        ]}
      />
      <QuizCenterClient />
    </>
  );
}
