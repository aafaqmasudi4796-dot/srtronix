'use client';

import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import {
  MotionConfig,
  motion,
  animate,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type Variants,
  type HTMLMotionProps,
} from 'framer-motion';

export const LUXURY_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

const subscribeHoverMedia = (callback: () => void) => {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return () => {};
  }
  const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
  mq.addEventListener('change', callback);
  return () => mq.removeEventListener('change', callback);
};

const getHoverMediaSnapshot = () => {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
};

export function useFinePointerHover(): boolean {
  return useSyncExternalStore(
    subscribeHoverMedia,
    getHoverMediaSnapshot,
    () => false
  );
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
  const containerVariants = useMemo<Variants>(
    () => ({
      hidden: {},
      visible: {
        transition: {
          staggerChildren: staggerDelay,
          delayChildren,
        },
      },
    }),
    [staggerDelay, delayChildren]
  );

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

interface TiltSurfaceProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  hoverY?: number;
}

/**
 * Gentle pointer-tracked 3D card tilt for desktop pointer devices.
 * Automatically disables intensive 3D tilt on touch screens and reduced motion.
 */
export function TiltSurface({
  children,
  className = '',
  maxTilt = 4,
  hoverY = -4,
}: TiltSurfaceProps) {
  const prefersReduced = useReducedMotion();
  const canTilt = useFinePointerHover() && !prefersReduced;
  const containerRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springConfig = { stiffness: 260, damping: 24, mass: 0.55 };

  const rotateX = useSpring(
    useTransform(mouseY, [-0.5, 0.5], [maxTilt, -maxTilt]),
    springConfig
  );
  const rotateY = useSpring(
    useTransform(mouseX, [-0.5, 0.5], [-maxTilt, maxTilt]),
    springConfig
  );

  const handleMouseEnter = () => {
    if (canTilt) setIsHovered(true);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!canTilt || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <div
      ref={containerRef}
      onMouseEnter={handleMouseEnter}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={canTilt && isHovered ? '[perspective:1100px] w-full flex' : 'w-full flex'}
    >
      <motion.div
        style={
          canTilt && isHovered
            ? { rotateX, rotateY, willChange: 'transform' }
            : undefined
        }
        whileHover={prefersReduced ? undefined : { y: hoverY }}
        transition={{ duration: 0.22, ease: LUXURY_EASE }}
        className={`w-full flex ${className}`}
      >
        {children}
      </motion.div>
    </div>
  );
}

interface CountUpMetricProps {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
}

/**
 * Scroll-triggered numeric count-up for verified figures.
 * Updates DOM textContent directly to avoid per-frame React re-renders.
 */
export function CountUpMetric({
  value,
  decimals = 0,
  prefix = '',
  suffix = '',
  duration = 0.9,
}: CountUpMetricProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.3 });
  const prefersReduced = useReducedMotion();
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReduced || !isInView || hasAnimatedRef.current) return;
    hasAnimatedRef.current = true;

    const controls = animate(0, value, {
      duration,
      ease: LUXURY_EASE,
      onUpdate(latest) {
        if (ref.current) {
          ref.current.textContent = `${prefix}${latest.toFixed(decimals)}${suffix}`;
        }
      },
      onComplete() {
        if (ref.current) {
          ref.current.textContent = `${prefix}${value.toFixed(decimals)}${suffix}`;
        }
      },
    });

    return () => controls.stop();
  }, [value, decimals, prefix, suffix, duration, isInView, prefersReduced]);

  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {value.toFixed(decimals)}
      {suffix}
    </span>
  );
}

interface OscilloscopeWaveformProps {
  className?: string;
  label?: string;
}

/**
 * Lightweight animated SVG oscilloscope waveform trace respecting reduced-motion
 * and pausing automatically when scrolled off-screen.
 */
export function OscilloscopeWaveform({
  className = '',
  label = 'CH1 1.00 kHz · CAL TRACE',
}: OscilloscopeWaveformProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { amount: 0.05 });
  const prefersReduced = useReducedMotion();
  const shouldAnimate = isInView && !prefersReduced;

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden rounded-xl border border-white/10 bg-black/70 px-3 py-2 ${className}`}
      aria-hidden="true"
    >
      <div className="mb-1 flex items-center justify-between text-[10px] font-mono text-neutral-400">
        <span className="inline-flex items-center gap-1.5 text-neutral-300">
          <span className="h-1.5 w-1.5 rounded-full bg-[#FF6B00]" />
          <span>{label}</span>
        </span>
        <span className="text-[#FF8A33]">TRIG: AUTO</span>
      </div>

      <svg
        viewBox="0 0 600 64"
        fill="none"
        preserveAspectRatio="none"
        className="h-9 w-full"
      >
        {/* Graticule center zero line */}
        <line
          x1="0"
          y1="32"
          x2="600"
          y2="32"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="1"
          strokeDasharray="4 4"
        />

        {/* Secondary harmonic reference trace */}
        <path
          d="M0 32 Q 37.5 14, 75 32 T 150 32 T 225 32 T 300 32 T 375 32 T 450 32 T 525 32 T 600 32"
          stroke="rgba(255, 255, 255, 0.14)"
          strokeWidth="1.25"
        />

        {/* Primary orange signal sweep */}
        <motion.path
          d="M0 32 C 25 8, 50 8, 75 32 C 100 56, 125 56, 150 32 C 175 8, 200 8, 225 32 C 250 56, 275 56, 300 32 C 325 8, 350 8, 375 32 C 400 56, 425 56, 450 32 C 475 8, 500 8, 525 32 C 550 56, 575 56, 600 32"
          stroke="url(#oscilloscopeTraceGrad)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray={shouldAnimate ? '160 440' : undefined}
          animate={
            shouldAnimate
              ? {
                  strokeDashoffset: [0, -600],
                }
              : undefined
          }
          transition={
            shouldAnimate
              ? {
                  duration: 3.4,
                  repeat: Infinity,
                  ease: 'linear',
                }
              : undefined
          }
        />

        <defs>
          <linearGradient id="oscilloscopeTraceGrad" x1="0" y1="0" x2="600" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF6B00" stopOpacity="0.35" />
            <stop offset="50%" stopColor="#FF8A33" stopOpacity="1" />
            <stop offset="100%" stopColor="#FBBF24" stopOpacity="0.95" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}
