'use client';

import React from 'react';
import { motion } from 'framer-motion';

export function ThreeDBackground() {
  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden select-none" aria-hidden="true">
      {/* SUBTLE DARK STUDIO GRID */}
      <div className="absolute inset-0 opacity-25">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(rgba(255, 255, 255, 0.06) 1px, transparent 1px)`,
            backgroundSize: '32px 32px',
          }}
        />
      </div>

      {/* SOFT DARK STUDIO AMBIENT ACCENTS */}
      <div className="absolute -top-40 left-1/4 w-[650px] h-[650px] rounded-full bg-gradient-to-br from-[#FF6B00]/[0.05] via-orange-950/[0.04] to-transparent blur-3xl" />
      <div className="absolute top-1/3 -right-40 w-[550px] h-[550px] rounded-full bg-gradient-to-bl from-[#081938]/20 via-blue-950/10 to-transparent blur-3xl" />
      <div className="absolute bottom-1/4 -left-40 w-[500px] h-[500px] rounded-full bg-gradient-to-tr from-[#FF6B00]/[0.04] via-slate-900/10 to-transparent blur-3xl" />

      {/* FLOATING SUBTLE MICRO ACCENTS */}
      <motion.div
        animate={{
          y: [-12, 16, -12],
          opacity: [0.25, 0.5, 0.25],
        }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-1/4 left-1/5 w-1.5 h-1.5 rounded-full bg-[#FF6B00]/60"
      />
      <motion.div
        animate={{
          y: [16, -16, 16],
          opacity: [0.2, 0.4, 0.2],
        }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
        className="absolute top-2/3 right-1/4 w-2 h-2 rounded-full bg-white/25"
      />
    </div>
  );
}

export default ThreeDBackground;
