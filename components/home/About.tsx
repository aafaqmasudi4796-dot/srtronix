'use client';

import React, { useState, useRef, useSyncExternalStore } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { CountUpMetric } from '@/components/motion/MotionPrimitives';
import {
  ArrowUpRight,
  ArrowRight,
  ShieldCheck,
  Microscope,
  CheckCircle2,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Layers,
} from 'lucide-react';

interface FannedCardItem {
  id: string;
  category: string;
  title: string;
  spec: string;
  image: string;
  href: string;
  accentColor: string;
  tagColor: string;
}

const fannedCards: FannedCardItem[] = [
  {
    id: 'oscilloscope',
    category: 'BENCHTOP ANALYSIS',
    title: 'Digital Storage Oscilloscope',
    spec: 'Real-time Waveform Capture • Low Noise',
    image: '/assets/hero_slide_1_oscilloscope_uhd.png',
    href: '/products?category=Oscilloscopes',
    accentColor: '#FF6B00',
    tagColor: 'bg-black/85 text-white border-white/15',
  },
  {
    id: 'workbench',
    category: 'FLAGSHIP SYSTEM',
    title: 'Smart Workbench Station',
    spec: '5-in-1 Integrated Modular Lab Console',
    image: '/assets/hero_slide_2_smart_workbench_uhd.png',
    href: '/products/electronic-smart-work-station',
    accentColor: '#FF6B00',
    tagColor: 'bg-[#FF6B00] text-white border-[#FF6B00]',
  },
  {
    id: 'power-supply',
    category: 'PRECISION POWER',
    title: 'Linear DC Power Supply',
    spec: '0–30V / 0–6A • 180W Low-Ripple Supply',
    image: '/assets/hero_slide_4_power_supply_uhd.png',
    href: '/products/dc-power-supply-mps-200',
    accentColor: '#FF8A33',
    tagColor: 'bg-black/85 text-white border-white/15',
  },
];

const subscribeMobileQuery = (callback: () => void) => {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return () => {};
  }
  const mq = window.matchMedia('(max-width: 639px)');
  mq.addEventListener('change', callback);
  return () => mq.removeEventListener('change', callback);
};

const getMobileQuerySnapshot = () => {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(max-width: 639px)').matches;
};

export function About() {
  const sectionRef = useRef<HTMLElement>(null);
  const isSectionInView = useInView(sectionRef, { amount: 0.05 });
  const prefersReduced = useReducedMotion();
  const shouldFloatBadges = isSectionInView && !prefersReduced;

  const isMobile = useSyncExternalStore(
    subscribeMobileQuery,
    getMobileQuerySnapshot,
    () => false
  );

  const [activeCardIndex, setActiveCardIndex] = useState(1); // starts with flagship workbench (index 1)
  const [isHoveredAll, setIsHoveredAll] = useState(false);
  const [hoveredCardId, setHoveredCardId] = useState<string | null>(null);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const handlePrev = () => {
    setHoveredCardId(null);
    setActiveCardIndex((prev) => (prev === 0 ? fannedCards.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setHoveredCardId(null);
    setActiveCardIndex((prev) => (prev + 1) % fannedCards.length);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.touches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX;
    if (deltaX > 45) {
      handlePrev();
    } else if (deltaX < -45) {
      handleNext();
    }
    setTouchStartX(null);
  };

  return (
    <section
      ref={sectionRef}
      id="about"
      className="relative overflow-hidden bg-black border-b border-white/10 pt-14 sm:pt-20 lg:pt-24 pb-10 sm:pb-14 lg:pb-16"
    >
      {/* Subtle Dark Studio Dot Pattern */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(#ffffff0d_1px,transparent_1px)] [background-size:28px_28px] opacity-60" />

      <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-20 relative">

        <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-16">

          {/* LEFT CONTENT */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 lg:col-span-5 space-y-7"
          >
            {/* FLOATING COLLABORATIVE CURSOR BADGE */}
            <motion.div
              initial={{ x: 10, y: -10 }}
              animate={shouldFloatBadges ? { x: [10, 26, -5, 10], y: [-10, -26, 0, -10] } : undefined}
              transition={
                shouldFloatBadges
                  ? {
                      duration: 5,
                      repeat: Infinity,
                      repeatType: 'reverse',
                      ease: 'easeInOut',
                    }
                  : undefined
              }
              className="pointer-events-none absolute -top-12 right-2 hidden sm:flex items-center gap-1.5 select-none will-change-transform"
            >
              <svg
                className="h-4 w-4 drop-shadow-sm shrink-0 text-[#FF6B00]"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M5.5 3.21V20.8c0 .45.54.67.85.35l4.86-4.86a.5.5 0 0 1 .35-.15h6.87a.5.5 0 0 0 .35-.85L6.35 2.86a.5.5 0 0 0-.85.35Z" />
              </svg>
              <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold tracking-wide shadow-md border bg-[#0E0E12] border-white/15 text-white">
                <span className="h-1.5 w-1.5 rounded-full bg-[#FF6B00]" />
                Instrumentation Specialist
              </span>
            </motion.div>

            {/* EYEBROW PILL */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FF6B00]/15 border border-[#FF6B00]/35 text-xs font-semibold uppercase tracking-wider text-[#FF8A33]">
              <Sparkles className="w-3.5 h-3.5 text-[#FF6B00]" />
              <span>About SRTRONIX Instruments</span>
            </div>

            {/* HIGH-CONTRAST EDITORIAL HEADLINE */}
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-[1.12] tracking-tight text-white">
              Empowering Innovation Through{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF6B00] via-[#FF8A33] to-white">
                Precision Technology.
              </span>
            </h2>

            {/* DESCRIPTIONS */}
            <p className="text-sm sm:text-base leading-relaxed text-neutral-300">
              SRTRONIX is an Indian manufacturer of professional electronic test and measurement instruments, specialized in integrated Smart Work Bench Stations, high-fidelity oscilloscopes, and regulated laboratory power supplies.
            </p>

            <p className="text-sm sm:text-base leading-relaxed text-neutral-400">
              We empower hardware engineering teams, university research laboratories, and industrial testing facilities with rugged, ESD-safe, and factory-calibrated measurement gear.
            </p>

            {/* HIGH-IMPACT STAT TILES */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 pt-1">
              <div className="p-4 rounded-2xl bg-[#0E0E12] border border-white/10 hover:border-[#FF6B00]/50 transition-all duration-300">
                <div className="text-2xl sm:text-3xl font-extrabold text-white font-mono tracking-tight">
                  <CountUpMetric value={11} suffix="+" />
                </div>
                <div className="text-xs text-neutral-400 mt-1 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Core Instruments</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#0E0E12] border border-white/10 hover:border-[#FF6B00]/50 transition-all duration-300">
                <div className="text-2xl sm:text-3xl font-extrabold text-[#FF8A33] font-mono tracking-tight">5-in-1</div>
                <div className="text-xs text-neutral-400 mt-1 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-[#FF6B00] shrink-0" />
                  <span>Flagship Bench</span>
                </div>
              </div>

              <div className="col-span-2 sm:col-span-1 p-4 rounded-2xl bg-[#0E0E12] border border-white/10 hover:border-[#FF6B00]/50 transition-all duration-300">
                <div className="text-2xl sm:text-3xl font-extrabold text-white font-mono tracking-tight">
                  <CountUpMetric value={100} suffix="%" />
                </div>
                <div className="text-xs text-neutral-400 mt-1 flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5 text-[#FF8A33] shrink-0" />
                  <span>India Assembled</span>
                </div>
              </div>
            </div>

            {/* DUAL CTA BUTTONS */}
            <div className="flex flex-row items-center gap-3 sm:gap-4 pt-2 flex-nowrap">
              <Link
                href="/about"
                className="group relative inline-flex items-center justify-center gap-2.5 rounded-full bg-[#FF6B00] pl-5 pr-2 py-2 text-xs sm:text-sm font-bold text-white shadow-md shadow-[#FF6B00]/20 transition-all duration-300 hover:bg-[#E55D00] hover:-translate-y-0.5 whitespace-nowrap shrink-0"
              >
                <span>Discover Our Company</span>
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-black transition-transform group-hover:translate-x-0.5">
                  <ArrowUpRight size={15} />
                </span>
              </Link>

              <Link
                href="/products/electronic-smart-work-station"
                className="group inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-[#0E0E12] px-5 py-3 text-xs sm:text-sm font-semibold text-white transition-all duration-300 hover:border-[#FF6B00] hover:text-[#FF8A33] whitespace-nowrap shrink-0"
              >
                <span>View Smart Station</span>
                <ArrowRight size={15} className="text-[#FF6B00] transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </div>
          </motion.div>

          {/* RIGHT: 3D FANNED / STACKED CARDS */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 relative min-h-[460px] sm:min-h-[520px] flex flex-col items-center justify-center"
            onMouseEnter={() => setIsHoveredAll(true)}
            onMouseLeave={() => {
              setIsHoveredAll(false);
              setHoveredCardId(null);
            }}
          >
            <div
              className="pointer-events-none absolute w-[360px] sm:w-[460px] h-[360px] sm:h-[460px] rounded-full"
              style={{
                background: 'radial-gradient(circle, rgba(255, 107, 0, 0.1) 0%, transparent 70%)',
              }}
            />

            <motion.div
              initial={{ x: -10, y: 15 }}
              animate={shouldFloatBadges ? { x: [-10, 8, -25, -10], y: [15, 30, 5, 15] } : undefined}
              transition={
                shouldFloatBadges
                  ? {
                      duration: 5.4,
                      repeat: Infinity,
                      repeatType: 'reverse',
                      ease: 'easeInOut',
                    }
                  : undefined
              }
              className="pointer-events-none absolute -bottom-6 left-6 z-40 hidden sm:flex items-center gap-1.5 select-none will-change-transform"
            >
              <svg
                className="h-4 w-4 drop-shadow-sm shrink-0 text-[#FF6B00]"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M5.5 3.21V20.8c0 .45.54.67.85.35l4.86-4.86a.5.5 0 0 1 .35-.15h6.87a.5.5 0 0 0 .35-.85L6.35 2.86a.5.5 0 0 0-.85.35Z" />
              </svg>
              <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold tracking-wide shadow-md border bg-[#0E0E12] border-white/15 text-white">
                <span className="h-1.5 w-1.5 rounded-full bg-[#FF6B00]" />
                Smart Bench V2
              </span>
            </motion.div>

            {/* FANNED CARDS DISPLAY WITH SWIPE SUPPORT */}
            <div
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className="relative w-full max-w-[540px] h-[360px] xs:h-[380px] sm:h-[440px] flex items-center justify-center select-none touch-pan-y"
            >
              {fannedCards.map((card, index) => {
                // Determine card slot relative to active: 0 = Center, 1 = Right, -1 = Left
                let offset = index - activeCardIndex;
                if (offset === 2) offset = -1;
                if (offset === -2) offset = 1;

                const isCenter = offset === 0;
                const isLeft = offset === -1;
                const isRight = offset === 1;

                let x = 0;
                let rotate = 0;
                let y = isCenter ? -10 : 14;
                let scale = isCenter ? (isMobile ? 1.02 : 1.04) : (isMobile ? 0.88 : 0.92);
                let opacity = isCenter ? 1 : (isMobile ? 0.7 : 0.85);
                let zIndex = isCenter ? 40 : 10;

                if (isLeft) {
                  x = isMobile ? -50 : (isHoveredAll ? -120 : -78);
                  rotate = isMobile ? -6 : (isHoveredAll ? -16 : -12);
                } else if (isRight) {
                  x = isMobile ? 50 : (isHoveredAll ? 120 : 78);
                  rotate = isMobile ? 6 : (isHoveredAll ? 16 : 12);
                }

                if (!isMobile && hoveredCardId === card.id) {
                  y = -26;
                  scale = isCenter ? 1.07 : 0.98;
                  zIndex = 50;
                  opacity = 1;
                  rotate = 0;
                }

                return (
                  <motion.div
                    key={card.id}
                    animate={{
                      x,
                      y,
                      rotate,
                      scale,
                      opacity,
                    }}
                    transition={{
                      type: 'spring',
                      stiffness: 300,
                      damping: 26,
                      mass: 0.8,
                    }}
                    style={{ zIndex }}
                    onMouseEnter={() => {
                      if (!isMobile) setHoveredCardId(card.id);
                    }}
                    onMouseLeave={() => {
                      if (!isMobile) setHoveredCardId(null);
                    }}
                    onClick={(e) => {
                      if (!isCenter) {
                        e.preventDefault();
                        e.stopPropagation();
                        setHoveredCardId(null);
                        setActiveCardIndex(index);
                      }
                    }}
                    className={`will-change-transform absolute w-[215px] xs:w-[245px] sm:w-[290px] h-[305px] xs:h-[340px] sm:h-[390px] rounded-3xl overflow-hidden border bg-[#0E0E12] shadow-2xl shadow-black cursor-pointer transition-colors duration-300 ${isCenter
                      ? 'border-[#FF6B00]/60 ring-1 ring-[#FF6B00]/20'
                      : 'border-white/10 hover:border-white/25'
                      }`}
                  >
                    <Link
                      href={card.href}
                      onClick={(e) => {
                        if (!isCenter) {
                          e.preventDefault();
                          e.stopPropagation();
                          setHoveredCardId(null);
                          setActiveCardIndex(index);
                        }
                      }}
                      className="block w-full h-full relative group"
                    >
                      <div className="relative w-full h-[62%] bg-[#070709] overflow-hidden">
                        <Image
                          src={card.image}
                          alt={`${card.title} - ${card.category} by SRTRONIX Instruments`}
                          fill
                          sizes="(max-width: 768px) 240px, 290px"
                          className="object-cover object-center transition-transform duration-700 group-hover:scale-108"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0E0E12] via-transparent to-black/25" />

                        <div className="absolute top-3 left-3 z-10">
                          <span
                            className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border shadow-sm ${card.tagColor}`}
                          >
                            {card.category}
                          </span>
                        </div>
                      </div>

                      <div className="p-4 sm:p-5 flex flex-col justify-between h-[38%] bg-[#0E0E12] border-t border-white/10">
                        <div>
                          <h3 className="font-bold text-white text-base sm:text-lg leading-snug group-hover:text-[#FF8A33] transition-colors">
                            {card.title}
                          </h3>
                          <p className="text-neutral-400 text-xs mt-1 font-mono line-clamp-1">
                            {card.spec}
                          </p>
                        </div>

                        <div className="pt-2 flex items-center justify-between">
                          <span className="text-[11px] font-semibold text-neutral-300 group-hover:text-white transition-colors flex items-center gap-1">
                            <span>Explore Details</span>
                            <ArrowUpRight className="w-3.5 h-3.5 text-[#FF6B00] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          </span>

                          <span
                            className="w-2.5 h-2.5 rounded-full shadow-xs"
                            style={{ backgroundColor: card.accentColor }}
                          />
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </div>

            {/* SLIDING NAVIGATION CONTROLS & PAGINATION */}
            <div
              className="mt-7 sm:mt-9 flex items-center justify-center gap-5 relative z-40 select-none"
              onMouseEnter={() => {
                setHoveredCardId(null);
                setIsHoveredAll(false);
              }}
            >
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handlePrev();
                }}
                aria-label="Previous card"
                className="group flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full border border-white/15 bg-[#0E0E12] text-white shadow-md transition-all duration-200 hover:border-[#FF6B00] hover:text-[#FF8A33] hover:scale-105 active:scale-95 cursor-pointer touch-manipulation z-40"
              >
                <ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6 transition-transform group-hover:-translate-x-0.5" />
              </button>

              <div className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#0E0E12] border border-white/10">
                {fannedCards.map((c, i) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setHoveredCardId(null);
                      setActiveCardIndex(i);
                    }}
                    aria-label={`Switch to ${c.title}`}
                    className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer touch-manipulation ${activeCardIndex === i
                      ? 'w-7 bg-[#FF6B00]'
                      : 'w-2 bg-neutral-700 hover:bg-neutral-500'
                      }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleNext();
                }}
                aria-label="Next card"
                className="group flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-white text-black shadow-md transition-all duration-200 hover:bg-[#FF6B00] hover:text-white hover:scale-105 active:scale-95 cursor-pointer touch-manipulation z-40"
              >
                <ChevronRight className="h-5 w-5 sm:h-6 sm:w-6 transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>

            {/* QUALITY PROOF BADGES */}
            <div className="mt-6 sm:mt-8 flex flex-row items-center justify-center lg:justify-end gap-3.5 sm:gap-6 border-t border-white/10 pt-5 w-full max-w-[560px] flex-wrap sm:flex-nowrap">
              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <div className="flex h-6 w-6 sm:h-7 sm:w-7 items-center justify-center rounded-lg bg-[#FF6B00]/15 border border-[#FF6B00]/30 text-[#FF8A33] shrink-0">
                  <ShieldCheck size={15} />
                </div>
                <span className="text-[11px] sm:text-xs font-semibold text-neutral-300 whitespace-nowrap">
                  Heavy-Duty Build
                </span>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <div className="flex h-6 w-6 sm:h-7 sm:w-7 items-center justify-center rounded-lg bg-[#0E0E12] border border-white/15 text-white shrink-0">
                  <Microscope size={15} />
                </div>
                <span className="text-[11px] sm:text-xs font-semibold text-neutral-300 whitespace-nowrap">
                  Factory Calibrated
                </span>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <div className="flex h-6 w-6 sm:h-7 sm:w-7 items-center justify-center rounded-lg bg-emerald-950/60 border border-emerald-500/30 text-emerald-400 shrink-0">
                  <CheckCircle2 size={15} />
                </div>
                <span className="text-[11px] sm:text-xs font-semibold text-neutral-300 whitespace-nowrap">
                  Direct Warranty
                </span>
              </div>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
}

export default About;
