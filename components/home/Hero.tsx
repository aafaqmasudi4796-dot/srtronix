'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence, useInView, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { LUXURY_EASE } from '@/components/motion/MotionPrimitives';

interface HeroSlide {
  id: string;
  num: string;
  image: string;
  imageAlt: string;
  badge: string;
  model: string;
  subtitle: string;
  tagline: string;
  specs: string;
  href: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'bench-oscilloscope-sds1102',
    num: '01',
    image: '/assets/hero_showcase_oscilloscope.jpg',
    imageAlt: 'SRTRONIX Bench Oscilloscope SDS1102 — 100 MHz Dual-Channel Digital Storage Oscilloscope',
    badge: 'LAB STANDARD',
    model: 'SDS1102',
    subtitle: 'Dual-Channel Benchtop Digital Oscilloscope',
    tagline: 'Precision Built. True to the Signal.',
    specs: '100 MHz | 1 GS/s | 10K pts | 7" LCD',
    href: '/products/bench-oscilloscope-sds1102',
  },
  {
    id: 'dc-power-supply-mps-200',
    num: '02',
    image: '/assets/hero_showcase_power_supply.jpg',
    imageAlt: 'SRTRONIX DC Power Supply MPS-200 — 30V/6A/180W Linear Programmable Power Supply',
    badge: 'NEW',
    model: 'MPS-200',
    subtitle: 'Programmable Linear DC Power Supply',
    tagline: 'Clean Power. Exact to the Millivolt.',
    specs: '0–30 V | 0–6 A | 180 W | 1 mV / 0.1 mA',
    href: '/products/dc-power-supply-mps-200',
  },
  {
    id: 'waveform-generator-ag4151',
    num: '03',
    image: '/assets/hero_showcase_waveform_gen.jpg',
    imageAlt: 'SRTRONIX Waveform Generator AG4151 — 150 MHz 400 MS/s Arbitrary Waveform Generator',
    badge: 'DDS',
    model: 'AG4151',
    subtitle: 'Arbitrary Waveform Generator',
    tagline: 'Pure Synthesis. Built for Clarity.',
    specs: '150 MHz | 400 MS/s | 14-bit | 1M pts',
    href: '/products/waveform-generator-ag4151',
  },
  {
    id: 'handheld-oscilloscope-hds272s',
    num: '04',
    image: '/assets/hero_showcase_handheld.jpg',
    imageAlt: 'SRTRONIX Handheld Oscilloscope HDS272S — 70 MHz Dual-Channel Scope & 20,000-Count DMM',
    badge: '3-IN-1',
    model: 'HDS272S',
    subtitle: 'Handheld Oscilloscope & Digital Multimeter',
    tagline: 'Broad Range. Ready Anywhere.',
    specs: '70 MHz | 250 MSa/s | 20,000 Counts | 6 hr',
    href: '/products/handheld-oscilloscope-hds272s',
  },
];

const SLIDE_INTERVAL_MS = 6000;

export function Hero() {
  const heroRef = useRef<HTMLElement>(null);
  const isInView = useInView(heroRef, { amount: 0.15 });
  const prefersReduced = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const currentSlide = HERO_SLIDES[activeIndex];

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev === 0 ? HERO_SLIDES.length - 1 : prev - 1));
  }, []);

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev === HERO_SLIDES.length - 1 ? 0 : prev + 1));
  }, []);

  useEffect(() => {
    if (!isInView || isPaused || prefersReduced) return;
    const id = window.setTimeout(() => {
      setActiveIndex((prev) => (prev === HERO_SLIDES.length - 1 ? 0 : prev + 1));
    }, SLIDE_INTERVAL_MS);
    return () => window.clearTimeout(id);
  }, [activeIndex, isInView, isPaused, prefersReduced]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === 'ArrowLeft') goPrev();
    if (e.key === 'ArrowRight') goNext();
  };

  return (
    <section
      ref={heroRef}
      id="home"
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      aria-label="Featured SRTRONIX Instruments Showcase"
      className="relative w-full overflow-hidden bg-[#04070D] pt-[48px] sm:pt-[64px] md:pt-[72px] select-none focus:outline-none"
    >
      <div className="relative w-full min-h-[500px] sm:min-h-[580px] lg:h-[calc(100svh-72px)] lg:min-h-[600px] lg:max-h-[820px]">
        {/* Full-bleed Atmospheric Product Background */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide.id + '-bg'}
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0.2, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0 }}
            transition={{ duration: 0.65, ease: LUXURY_EASE }}
            className="absolute inset-0"
          >
            <Image
              src={currentSlide.image}
              alt={currentSlide.imageAlt}
              fill
              priority
              quality={100}
              unoptimized
              sizes="100vw"
              className="object-cover object-[28%_center] sm:object-[center_center]"
            />
          </motion.div>
        </AnimatePresence>

        {/* Subtle legibility gradient strictly on mobile/tablet and far right/bottom edges */}
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/20 lg:bg-gradient-to-r lg:from-transparent lg:via-black/10 lg:to-black/55"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/75 via-black/20 to-transparent"
          aria-hidden="true"
        />

        {/* Clickable Showcase Layer (links straight to featured product detail page) */}
        <Link
          href={currentSlide.href}
          aria-label={`View details for ${currentSlide.model} — ${currentSlide.subtitle}`}
          className="relative z-10 flex h-full min-h-[500px] sm:min-h-[580px] lg:min-h-0 w-full items-end lg:items-center justify-center lg:justify-end px-6 sm:px-10 lg:px-16 xl:px-24 pb-20 lg:pb-6"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={currentSlide.id + '-copy'}
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -12 }}
              transition={{ duration: 0.45, ease: LUXURY_EASE }}
              className="w-full max-w-xl lg:max-w-[540px] xl:max-w-[600px] text-center flex flex-col items-center justify-center lg:pt-12"
            >
              {/* Badge + Model Title */}
              <div className="flex flex-wrap items-baseline justify-center gap-x-3 gap-y-1 drop-shadow-[0_3px_18px_rgba(0,0,0,0.85)]">
                <span className="text-lg sm:text-xl lg:text-2xl font-extrabold uppercase tracking-[0.06em] text-[#4A7EB8]">
                  {currentSlide.badge}
                </span>
                <h1 className="text-4xl sm:text-5xl lg:text-6xl xl:text-[64px] font-extrabold tracking-tight text-[#4A7EB8] leading-none">
                  {currentSlide.model}
                </h1>
              </div>

              {/* Product Subtitle */}
              <p className="mt-3 sm:mt-4 text-xl sm:text-2xl lg:text-[28px] xl:text-[32px] font-medium tracking-tight text-white/95 leading-[1.2] drop-shadow-[0_2px_14px_rgba(0,0,0,0.9)]">
                {currentSlide.subtitle}
              </p>

              {/* Brand Blue Tagline */}
              <p className="mt-3 sm:mt-5 text-base sm:text-lg lg:text-[22px] xl:text-2xl font-bold tracking-tight text-[#4A7EB8] drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]">
                {currentSlide.tagline}
              </p>

              {/* Pipe-Separated Key Specifications */}
              <p className="mt-2.5 sm:mt-3.5 text-sm sm:text-base lg:text-[20px] xl:text-[22px] font-normal tracking-wide text-white/95 tabular-nums drop-shadow-[0_2px_12px_rgba(0,0,0,0.95)]">
                {currentSlide.specs}
              </p>
            </motion.div>
          </AnimatePresence>
        </Link>

        {/* Bottom-Left Slide Index & Progress Line */}
        <div
          className="absolute bottom-5 left-5 sm:bottom-6 sm:left-8 lg:left-10 z-20 flex items-center gap-2.5 sm:gap-3"
          role="tablist"
          aria-label="Hero showcase slides"
        >
          {HERO_SLIDES.map((slide, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Slide ${slide.num}: ${slide.model}`}
                onClick={() => setActiveIndex(idx)}
                className="group flex items-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A7EB8] rounded-sm"
              >
                <span
                  className={`font-mono text-xs sm:text-sm font-bold tracking-wider transition-colors ${
                    isActive
                      ? 'text-white'
                      : 'text-white/45 group-hover:text-white/80'
                  }`}
                >
                  {slide.num}
                </span>
                {isActive && (
                  <span className="relative h-[2px] w-10 sm:w-14 overflow-hidden bg-white/30 rounded-full">
                    <motion.span
                      key={`${slide.id}-progress-${isPaused}`}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={
                        isPaused || prefersReduced
                          ? { duration: 0.2 }
                          : { duration: SLIDE_INTERVAL_MS / 1000, ease: 'linear' }
                      }
                      style={{ transformOrigin: 'left center' }}
                      className="block h-full w-full bg-white"
                    />
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Bottom-Right Minimal Square Arrow Controls */}
        <div className="absolute bottom-5 right-5 sm:bottom-6 sm:right-8 lg:right-10 z-20 flex items-center gap-2">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous featured instrument"
            className="flex h-8 w-8 items-center justify-center rounded-sm border border-white/35 bg-black/45 text-white backdrop-blur-xs transition-colors hover:border-[#4A7EB8] hover:bg-black/70 hover:text-[#4A7EB8] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A7EB8]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Next featured instrument"
            className="flex h-8 w-8 items-center justify-center rounded-sm border border-white/35 bg-black/45 text-white backdrop-blur-xs transition-colors hover:border-[#4A7EB8] hover:bg-black/70 hover:text-[#4A7EB8] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A7EB8]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}

export default Hero;
