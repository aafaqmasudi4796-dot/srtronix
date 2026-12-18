'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Search,
  Sparkles,
  LayoutGrid,
} from 'lucide-react';
import { LUXURY_EASE } from '@/components/motion/MotionPrimitives';

interface WorkbenchSlide {
  id: string;
  image: string;
  categoryTag: string;
  titleBefore: string;
  highlight: string;
  titleAfter: string;
  description: string;
  badge: string;
  href: string;
}

const workbenchSlides: WorkbenchSlide[] = [
  {
    id: 'facility-cleanroom',
    image: '/assets/hero_slide_1_facility_uhd.jpg',
    categoryTag: 'ADVANCED R&D & ASSEMBLY',
    titleBefore: 'Precision That ',
    highlight: 'Powers',
    titleAfter: ' Innovation.',
    description:
      'High-precision test infrastructure and automated cleanroom environments built for dependable electronic verification and manufacturing quality.',
    badge: 'R&D Assembly & Test Floor',
    href: '/about',
  },
  {
    id: 'rf-spectrum-analyzer',
    image: '/assets/hero_slide_2_spectrum_analyzer_uhd.jpg',
    categoryTag: 'RF SPECTRUM ANALYZERS',
    titleBefore: 'Capture Every ',
    highlight: 'Signal',
    titleAfter: ' in Real Time.',
    description:
      'Real-time multi-band spectrum analysis, RF signal tracking, and wideband wireless testing for modern IoT and communications engineering.',
    badge: 'RF Explorer Spectrum Analyzer',
    href: '/products',
  },
  {
    id: 'oscilloscope-lab',
    image: '/assets/hero_slide_3_oscilloscope_lab_uhd.jpg',
    categoryTag: 'DIGITAL OSCILLOSCOPES',
    titleBefore: 'Engineered for ',
    highlight: 'Accuracy',
    titleAfter: ' & Reliability.',
    description:
      'Discover reliable benchtop and handheld digital oscilloscopes designed for accurate waveform analysis and traceable verification.',
    badge: 'Precision Calibration Lab',
    href: '/products?category=Oscilloscopes',
  },
  {
    id: 'smart-workbench',
    image: '/assets/hero_slide_4_smart_workbench_uhd.jpg',
    categoryTag: 'SMART WORKBENCH • 5-IN-1',
    titleBefore: 'A ',
    highlight: 'Smarter',
    titleAfter: ' Way to Engineer.',
    description:
      'Transform your workspace with unified equipment integration, precision engineering, and dependable ESD-safe workbench technology.',
    badge: 'Smart Work Bench Station',
    href: '/products/electronic-smart-work-station',
  },
];

const QUICK_CATEGORIES = [
  { label: 'All Instruments', href: '/products', featured: false },
  { label: 'Oscilloscopes', href: '/products?category=Oscilloscopes', featured: false },
  { label: 'Smart Workbench', href: '/products?category=Smart%20Workbench%20Systems', featured: true },
  { label: 'Power Supplies', href: '/products?category=DC%20Power%20Supplies', featured: false },
];

const SLIDE_INTERVAL = 4500;

const heroStaggerContainer = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.01,
    },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.14, ease: LUXURY_EASE },
  },
};

const heroStaggerItem = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.34, ease: LUXURY_EASE },
  },
};

export function Hero() {
  const router = useRouter();
  const heroRef = useRef<HTMLElement>(null);
  const isHeroInView = useInView(heroRef, { amount: 0.1 });
  const [isBannerHovered, setIsBannerHovered] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');

  const currentSlide = workbenchSlides[activeSlide];

  const prevSlide = useCallback(() => {
    setActiveSlide((prev) => (prev === 0 ? workbenchSlides.length - 1 : prev - 1));
  }, []);

  const nextSlide = useCallback(() => {
    setActiveSlide((prev) => (prev === workbenchSlides.length - 1 ? 0 : prev + 1));
  }, []);

  useEffect(() => {
    if (!isHeroInView || isBannerHovered) return;
    const timeout = window.setTimeout(() => {
      setActiveSlide((prev) => (prev === workbenchSlides.length - 1 ? 0 : prev + 1));
    }, SLIDE_INTERVAL);
    return () => window.clearTimeout(timeout);
  }, [activeSlide, isHeroInView, isBannerHovered]);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    router.push(q ? `/products?search=${encodeURIComponent(q)}` : '/products');
  };

  return (
    <section
      ref={heroRef}
      id="home"
      className="relative w-full bg-black pt-20 sm:pt-24 pb-8 sm:pb-12"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-5">
        {/* NUVIO TOP UTILITY FILTER & SEARCH BAR */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: LUXURY_EASE }}
          className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3 rounded-2xl border border-white/10 bg-[#0E0E12] p-2.5 shadow-sm"
        >
          <Link
            href="/products"
            className="inline-flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#16161C] px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:border-[#FF6B00] hover:text-[#FF8A33] transition-colors shrink-0"
          >
            <span className="flex items-center gap-2">
              <LayoutGrid className="w-4 h-4 text-[#FF6B00]" />
              <span>All Categories</span>
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
          </Link>

          <form onSubmit={handleHeroSearch} className="relative flex-1">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search oscilloscopes, DC power supplies, Smart Work Bench, LCR meters..."
              aria-label="Search SRTRONIX instruments"
              className="w-full rounded-xl border border-white/10 bg-[#16161C] pl-10 pr-4 py-2.5 text-xs sm:text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-[#FF6B00] focus:bg-[#0A0A0D] transition-colors"
            />
          </form>

          <div className="flex items-center gap-2 overflow-x-auto pb-0.5 lg:pb-0">
            {QUICK_CATEGORIES.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className={`shrink-0 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-all ${item.featured
                  ? 'bg-[#FF6B00] text-white shadow-sm shadow-[#FF6B00]/25 hover:bg-[#E55D00]'
                  : 'border border-white/10 bg-[#16161C] text-neutral-300 hover:border-[#FF6B00] hover:text-white'
                  }`}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </motion.div>

        {/* NUVIO DUAL BENTO HERO GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* LEFT FEATURED FLAGSHIP CARD (Warm Crimson-Ember Showcase like Nuvio Left Card) */}
          <Link
            href="/products/electronic-smart-work-station"
            className="group lg:col-span-4 relative flex flex-col justify-between rounded-3xl overflow-hidden bg-gradient-to-b from-[#9A1B0C] via-[#5F1108] to-[#230603] p-6 sm:p-7 text-white shadow-xl shadow-black/15 min-h-[360px] lg:h-[490px]"
          >
            <div
              className="pointer-events-none absolute -bottom-16 -right-16 w-60 h-60 rounded-full"
              style={{
                background: 'radial-gradient(circle, rgba(255, 107, 0, 0.24) 0%, transparent 70%)',
              }}
            />

            <div className="relative z-10 space-y-2.5 text-center sm:text-left">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-white/20 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-200 backdrop-blur-xs">
                <Sparkles className="w-3 h-3 text-[#FF8A33]" />
                FLAGSHIP SYSTEM
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
                Smart Work Bench
              </h2>
              <p className="text-xs sm:text-sm text-orange-100/90 leading-relaxed">
                5-in-1 Modular M.S. Laboratory Station — 1500 mm Heavy-Duty Console
              </p>
            </div>

            <div className="relative my-4 flex-1 min-h-[175px] w-full flex items-center justify-center overflow-hidden rounded-2xl">
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.55, delay: 0.1, ease: LUXURY_EASE }}
                className="relative w-full h-full"
              >
                <Image
                  src="/assets/hero-smart-workbench-station.jpg"
                  alt="SRTRONIX Smart Work Bench Station Flagship 5-in-1 Console"
                  fill
                  priority
                  quality={100}
                  unoptimized={true}
                  sizes="(max-width: 1024px) 100vw, 33vw"
                  className="object-contain p-1 rounded-2xl transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105 drop-shadow-[0_18px_30px_rgba(0,0,0,0.65)]"
                />
              </motion.div>
            </div>

            <div className="relative z-10 flex items-center justify-between pt-3 border-t border-white/15 text-xs font-semibold">
              <span className="text-orange-100">Engineered in Bengaluru</span>
              <span className="inline-flex items-center gap-1 text-white group-hover:text-[#FF8A33] transition-colors">
                View Station
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </div>
          </Link>

          {/* RIGHT WIDE TECH SHOWCASE BANNER (Nuvio Deep Midnight-Navy Banner) */}
          <div
            onMouseEnter={() => setIsBannerHovered(true)}
            onMouseLeave={() => setIsBannerHovered(false)}
            className="lg:col-span-8 relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#020817] via-[#061838] to-[#0B2A59] text-white shadow-xl shadow-black/15 p-6 sm:p-8 lg:p-10 flex flex-col justify-between min-h-[600px] sm:min-h-[640px] md:min-h-[430px] lg:h-[490px]"
          >
            {/* Ambient Spotlight Glow (radial-gradient avoids expensive runtime blur compositing) */}
            <div
              className="pointer-events-none absolute -top-24 right-1/4 w-96 h-96 rounded-full"
              style={{
                background: 'radial-gradient(circle, rgba(37, 99, 235, 0.24) 0%, transparent 70%)',
              }}
            />
            <div
              className="pointer-events-none absolute -bottom-24 -right-12 w-80 h-80 rounded-full"
              style={{
                background: 'radial-gradient(circle, rgba(255, 107, 0, 0.16) 0%, transparent 70%)',
              }}
            />

            <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 items-center flex-1">
              {/* Left Text Column with Smooth Staggered Entrance */}
              <div className="md:col-span-6 flex flex-col justify-center min-h-[260px] sm:min-h-[270px] md:min-h-[300px]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentSlide.id + '-text'}
                    variants={heroStaggerContainer}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    className="space-y-4"
                  >
                    <motion.span
                      variants={heroStaggerItem}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#0F2A56] border border-[#3B82F6]/40 px-3.5 py-1 text-[11px] font-semibold tracking-wider uppercase text-sky-200"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#FF6B00]" />
                      {currentSlide.categoryTag}
                    </motion.span>

                    <motion.h1
                      variants={heroStaggerItem}
                      className="text-2xl xs:text-3xl sm:text-3xl xl:text-[40px] font-extrabold tracking-tight leading-[1.14] text-white"
                    >
                      {currentSlide.titleBefore}
                      <span className="text-[#FF8A33]">{currentSlide.highlight}</span>
                      {currentSlide.titleAfter}
                    </motion.h1>

                    <motion.p
                      variants={heroStaggerItem}
                      className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-md min-h-[3.25rem]"
                    >
                      {currentSlide.description}
                    </motion.p>

                    <motion.div
                      variants={heroStaggerItem}
                      className="pt-2 flex flex-wrap items-center gap-3"
                    >
                      {/* Signature Nuvio White Pill CTA with Orange Circular Arrow */}
                      <motion.div
                        whileHover={{ y: -1.5, scale: 1.02 }}
                        whileTap={{ scale: 0.97 }}
                        transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                      >
                        <Link
                          href={currentSlide.href}
                          className="group inline-flex items-center gap-3 rounded-full bg-white pl-5 pr-1.5 py-1.5 text-xs sm:text-sm font-bold text-[#111827] shadow-lg transition-colors hover:bg-[#FAF8F5]"
                        >
                          <span>Explore Now</span>
                          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FF6B00] text-white transition-transform duration-200 group-hover:translate-x-0.5">
                            <ArrowRight className="w-4 h-4" />
                          </span>
                        </Link>
                      </motion.div>

                      <motion.div
                        whileHover={{ y: -1.5 }}
                        whileTap={{ scale: 0.97 }}
                        transition={{ duration: 0.18 }}
                      >
                        <Link
                          href="/contact"
                          className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white backdrop-blur-xs hover:bg-white/20 transition-colors"
                        >
                          Talk to Our Team
                        </Link>
                      </motion.div>
                    </motion.div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Right Crisp Showcase Visual with Fade & Scale Transition */}
              <div className="md:col-span-6 relative">
                <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden border border-white/15 bg-slate-950/60 shadow-2xl">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentSlide.id + '-img'}
                      initial={{ opacity: 0, scale: 1.04 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.985 }}
                      transition={{ duration: 0.45, ease: LUXURY_EASE }}
                      className="absolute inset-0"
                    >
                      <Image
                        src={currentSlide.image}
                        alt={`${currentSlide.badge} - ${currentSlide.categoryTag} by SRTRONIX Instruments`}
                        fill
                        priority
                        quality={100}
                        unoptimized={true}
                        sizes="(max-width: 768px) 100vw, 480px"
                        className="object-cover object-center"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent pointer-events-none" />
                    </motion.div>
                  </AnimatePresence>

                  {/* Bottom Pill Tag on Image */}
                  <div className="absolute bottom-3 left-3 right-3 z-10 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 rounded-full bg-slate-950/85 border border-white/15 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-md">
                      <span className="w-2 h-2 rounded-full bg-[#FF6B00]" />
                      {currentSlide.badge}
                    </span>

                    <div className="flex items-center gap-1.5">
                      <motion.button
                        type="button"
                        onClick={prevSlide}
                        whileTap={{ scale: 0.9 }}
                        aria-label="Previous slide"
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-black/70 border border-white/20 text-white hover:bg-[#FF6B00] hover:border-[#FF6B00] transition-colors cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </motion.button>
                      <motion.button
                        type="button"
                        onClick={nextSlide}
                        whileTap={{ scale: 0.9 }}
                        aria-label="Next slide"
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-black/70 border border-white/20 text-white hover:bg-[#FF6B00] hover:border-[#FF6B00] transition-colors cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </motion.button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Carousel Dots & Trust Footnote */}
            <div className="relative z-10 mt-6 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4 text-[11px] text-slate-300 font-medium">
                <span>• Factory Calibrated</span>
                <span className="hidden xs:inline">• Mild Steel Construction</span>
                <span className="hidden sm:inline">• Direct Factory Support</span>
              </div>

              <div className="flex items-center gap-2">
                {workbenchSlides.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setActiveSlide(idx)}
                    aria-label={`Slide ${idx + 1}: ${s.badge}`}
                    className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${activeSlide === idx
                      ? 'w-6 bg-white'
                      : 'w-2 bg-white/35 hover:bg-white/60'
                      }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
