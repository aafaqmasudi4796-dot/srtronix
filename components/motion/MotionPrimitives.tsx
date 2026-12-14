'use client';

import React from 'react';
import {
  MotionConfig,
  motion,
  type Variants,
  type HTMLMotionProps,
} from 'framer-motion';

const LUXURY_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

interface HeroMotionProps extends HTMLMotionProps<'div'> {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  duration?: number;
}

export function HeroMotion({
  children,
  delay = 0,
  y = 16,
  duration = 0.55,
  className,
  ...props
}: HeroMotionProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration, delay, ease: LUXURY_EASE }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

interface ScrollRevealProps extends HTMLMotionProps<'div'> {
  children: React.ReactNode;
  direction?: 'up' | 'down' | 'left' | 'right' | 'none';
  delay?: number;
  duration?: number;
  distance?: number;
  amount?: number | 'some' | 'all';
}

export function ScrollReveal({
  children,
  direction = 'up',
  delay = 0,
  duration = 0.55,
  distance = 22,
  amount = 0.12,
  className,
  ...props
}: ScrollRevealProps) {
  const offset =
    direction === 'up'
      ? { x: 0, y: distance }
      : direction === 'down'
      ? { x: 0, y: -distance }
      : direction === 'left'
      ? { x: distance, y: 0 }
      : direction === 'right'
      ? { x: -distance, y: 0 }
      : { x: 0, y: 0 };

  return (
    <motion.div
      initial={{ opacity: 0, ...offset }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, amount }}
      transition={{ duration, delay, ease: LUXURY_EASE }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

interface StaggerGroupProps extends HTMLMotionProps<'div'> {
  children: React.ReactNode;
  staggerDelay?: number;
  delayChildren?: number;
  amount?: number | 'some' | 'all';
}

export function StaggerGroup({
  children,
  staggerDelay = 0.08,
  delayChildren = 0.05,
  amount = 0.12,
  className,
  ...props
}: StaggerGroupProps) {
  const containerVariants: Variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: staggerDelay,
        delayChildren,
      },
    },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: LUXURY_EASE,
    },
  },
};

export function StaggerItem({
  children,
  className,
  ...props
}: HTMLMotionProps<'div'> & { children: React.ReactNode }) {
  return (
    <motion.div variants={itemVariants} className={className} {...props}>
      {children}
    </motion.div>
  );
}

export function MotionSurface({
  children,
  className,
  hoverY = -4,
  ...props
}: HTMLMotionProps<'div'> & { children: React.ReactNode; hoverY?: number }) {
  return (
    <motion.div
      whileHover={{ y: hoverY }}
      transition={{ duration: 0.25, ease: LUXURY_EASE }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}
