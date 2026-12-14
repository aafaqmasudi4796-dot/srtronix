'use client';

import React from 'react';
import Link from 'next/link';
import { motion, type HTMLMotionProps } from 'framer-motion';
import { cn } from '@/lib/utils';

const MotionLink = motion.create(Link);

export interface ButtonProps
  extends Omit<
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    'onAnimationStart' | 'onDrag' | 'onDragEnd' | 'onDragStart'
  > {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  href?: string;
  external?: boolean;
  children: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      href,
      external,
      children,
      ...props
    },
    ref
  ) => {
    const baseStyles =
      'inline-flex items-center justify-center font-medium rounded-lg transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7bb0ed] focus-visible:ring-offset-2 focus-visible:ring-offset-black disabled:opacity-50 disabled:pointer-events-none cursor-pointer';

    const variants = {
      primary:
        'bg-[#4A7EB8] hover:bg-[#3d6ea4] text-white shadow-sm shadow-[#4A7EB8]/25 hover:shadow-md hover:shadow-[#4A7EB8]/35',
      secondary:
        'bg-[#0f2a4a]/90 hover:bg-[#173b64] text-[#9ec5f5] border border-[#4A7EB8]/50 hover:border-[#7bb0ed]/70',
      outline:
        'bg-slate-900/90 hover:bg-slate-800 text-slate-200 hover:text-white border border-slate-700 hover:border-[#4A7EB8]/70',
      ghost:
        'text-slate-300 hover:text-white hover:bg-slate-800/60',
    };

    const sizes = {
      sm: 'text-xs px-3.5 py-1.5 gap-1.5 tracking-wide uppercase font-semibold',
      md: 'text-sm px-5 py-2.5 gap-2 font-medium',
      lg: 'text-base px-6 py-3.5 gap-2.5 font-medium',
    };

    const combinedClasses = cn(baseStyles, variants[variant], sizes[size], className);
    const motionProps = {
      whileHover: { y: -1 },
      whileTap: { scale: 0.98 },
      transition: { duration: 0.18, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
    };

    if (href) {
      if (external) {
        return (
          <motion.a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className={combinedClasses}
            {...motionProps}
          >
            {children}
          </motion.a>
        );
      }
      return (
        <MotionLink href={href} className={combinedClasses} {...motionProps}>
          {children}
        </MotionLink>
      );
    }

    return (
      <motion.button
        ref={ref}
        className={combinedClasses}
        {...motionProps}
        {...(props as HTMLMotionProps<'button'>)}
      >
        {children}
      </motion.button>
    );
  }
);

Button.displayName = 'Button';
