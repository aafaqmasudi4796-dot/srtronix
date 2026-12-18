'use client';

import React, { useRef } from 'react';
import Image from 'next/image';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { Sparkles, ShieldCheck, Cpu } from 'lucide-react';

export function AboutShowcase3D() {
  const cardRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(cardRef, { amount: 0.1 });
  const prefersReduced = useReducedMotion();
  const shouldFloat = isInView && !prefersReduced;

  return (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, y: 18, scale: 0.98 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.15 }}
      whileHover={{ y: -3 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="relative w-full select-none group"
    >
      {/* Subtle Ambient Backlight Glow */}
      <div
        className="absolute -inset-1 rounded-3xl opacity-40 group-hover:opacity-70 transition-opacity duration-500 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(255, 107, 0, 0.16) 0%, rgba(245, 158, 11, 0.08) 45%, transparent 75%)',
        }}
      />

      {/* High-Definition Laboratory Facility Showcase Card */}
      <div className="relative w-full rounded-2xl sm:rounded-3xl overflow-hidden border border-white/15 bg-[#0E0E12] shadow-2xl shadow-black transition-all duration-300 hover:border-[#FF6B00]/50">
        <div className="relative w-full h-[320px] sm:h-[380px] lg:h-[420px] xl:h-[450px] bg-black overflow-hidden">
          <Image
            src="/assets/about_laboratory_assembly_showcase.jpg"
            alt="SRTRONIX R&D Engineering Assembly and Electronic Testing Facility - Bengaluru, India"
            fill
            priority
            quality={100}
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover object-center group-hover:scale-102 transition-transform duration-700"
          />

          {/* Floating Facility Badge */}
          <motion.div
            animate={shouldFloat ? { y: [0, -3, 0] } : undefined}
            transition={
              shouldFloat
                ? { duration: 4.5, repeat: Infinity, ease: 'easeInOut' }
                : undefined
            }
            className="absolute top-3 sm:top-4 left-3 sm:left-4 z-20 pointer-events-none"
          >
            <span className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1 sm:py-1.5 text-[11px] sm:text-xs font-semibold rounded-full bg-black/85 text-[#FF8A33] border border-[#FF6B00]/45 shadow-md backdrop-blur-md">
              <Sparkles className="w-3 sm:w-3.5 h-3 sm:h-3.5 text-[#FF6B00]" />
              <span>R&amp;D Assembly &amp; Testing Facility</span>
            </span>
          </motion.div>

          {/* Top Right Calibration Badge */}
          <motion.div
            animate={shouldFloat ? { y: [0, 3, 0] } : undefined}
            transition={
              shouldFloat
                ? { duration: 5, repeat: Infinity, ease: 'easeInOut' }
                : undefined
            }
            className="absolute top-3 sm:top-4 right-3 sm:right-4 z-20 pointer-events-none hidden sm:inline-flex"
          >
            <span className="inline-flex items-center gap-1.5 px-3 py-1 sm:px-3.5 sm:py-1.5 text-[11px] sm:text-xs font-semibold rounded-full bg-black/85 text-emerald-400 border border-emerald-500/35 shadow-md backdrop-blur-md">
              <ShieldCheck className="w-3 sm:w-3.5 h-3 sm:h-3.5 text-emerald-400" />
              <span>Precision Calibrated</span>
            </span>
          </motion.div>

          {/* Subtle Bottom Vignette */}
          <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/65 via-black/20 to-transparent pointer-events-none" />
        </div>

        {/* Bottom Test Floor Status Bar */}
        <div className="px-4 py-3 sm:px-6 sm:py-3.5 bg-[#0E0E12] border-t border-white/10 text-xs sm:text-sm text-neutral-300 flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-2.5">
            <Cpu className="w-4 h-4 text-[#FF6B00] shrink-0" />
            <span className="text-white font-semibold truncate">Integrated Workbench Test Floor</span>
          </div>
          <span className="font-mono text-[#FF8A33] font-bold bg-[#FF6B00]/15 px-2.5 sm:px-3 py-1 rounded-full border border-[#FF6B00]/35 text-[11px] sm:text-xs shrink-0">
            SR-LAB-FLOOR
          </span>
        </div>
      </div>
    </motion.div>
  );
}

export default AboutShowcase3D; 
