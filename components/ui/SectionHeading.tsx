import React from 'react';
import { cn } from '@/lib/utils';
import { ScrollReveal } from '@/components/motion/MotionPrimitives';

interface SectionHeadingProps {
  badge?: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  className?: string;
  titleClassName?: string;
}

export function SectionHeading({
  badge,
  title,
  description,
  align = 'left',
  className,
  titleClassName,
}: SectionHeadingProps) {
  return (
    <ScrollReveal
      className={cn(
        'max-w-3xl space-y-3',
        align === 'center' ? 'mx-auto text-center' : 'text-left',
        className
      )}
    >
      {badge && (
        <div
          className={cn(
            'inline-flex items-center gap-2 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider rounded-full bg-[#FF6B00]/15 text-[#FF8A33] border border-[#FF6B00]/35'
          )}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#FF6B00]" />
          {badge}
        </div>
      )}
      <h2
        className={cn(
          'text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-white',
          titleClassName
        )}
      >
        {title}
      </h2>
      {description && (
        <p className="text-base sm:text-lg text-neutral-400 leading-relaxed font-normal">
          {description}
        </p>
      )}
    </ScrollReveal>
  );
}
