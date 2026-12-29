'use client';

import React from 'react';
import type { AcademyLesson } from '@/lib/virtual-lab/academy/academyTypes';

export function LessonDiagram({ type }: { type: AcademyLesson['diagramType'] }) {
  return (
    <div className="rounded-xl border border-[#1E3A5F] bg-[#040D1E] p-4 flex items-center justify-center">
      <svg viewBox="0 0 360 130" className="w-full max-w-[440px] h-auto" role="img" aria-label={`Engineering diagram: ${type}`}>
        {type === 'ohms-loop' && (
          <g stroke="#E2E8F0" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <rect x="65" y="25" width="230" height="80" strokeOpacity="0.35" strokeDasharray="4 4" />
            <circle cx="65" cy="65" r="18" fill="#0A1830" stroke="#38BDF8" />
            <text x="65" y="61" textAnchor="middle" fontSize="11" fill="#38BDF8" stroke="none" fontFamily="monospace">+</text>
            <text x="65" y="75" textAnchor="middle" fontSize="11" fill="#E2E8F0" stroke="none" fontFamily="monospace">−</text>
            <line x1="65" y1="25" x2="65" y2="47" /><line x1="65" y1="83" x2="65" y2="105" />
            <line x1="65" y1="25" x2="295" y2="25" /><line x1="65" y1="105" x2="295" y2="105" />
            <line x1="295" y1="25" x2="295" y2="40" />
            <polyline points="295,40 286,47 304,55 286,63 304,71 286,79 295,86" stroke="#34D399" />
            <line x1="295" y1="86" x2="295" y2="105" />
            <text x="180" y="18" textAnchor="middle" fontSize="11" fill="#FBBF24" stroke="none" fontFamily="monospace">I = V / R →</text>
            <text x="322" y="69" fontSize="11" fill="#34D399" stroke="none" fontFamily="monospace">R</text>
            <text x="34" y="69" fontSize="11" fill="#38BDF8" stroke="none" fontFamily="monospace">V</text>
          </g>
        )}

        {(type === 'rc-curve' || type === 'rl-curve') && (
          <g fill="none">
            <line x1="40" y1="108" x2="330" y2="108" stroke="#64748B" strokeWidth="1.5" />
            <line x1="40" y1="18" x2="40" y2="108" stroke="#64748B" strokeWidth="1.5" />
            <line x1="40" y1="26" x2="330" y2="26" stroke="#38BDF8" strokeOpacity="0.3" strokeDasharray="4 4" />
            <line x1="98" y1="26" x2="98" y2="108" stroke="#FBBF24" strokeOpacity="0.5" strokeDasharray="3 3" />
            <path d="M 40 108 Q 75 45, 160 32 T 328 26" stroke={type === 'rc-curve' ? '#38BDF8' : '#34D399'} strokeWidth="2.8" />
            <circle cx="98" cy="56" r="4" fill="#FBBF24" />
            <text x="106" y="60" fontSize="10" fill="#FBBF24" fontFamily="monospace">63.2% @ 1τ</text>
            <text x="330" y="122" textAnchor="end" fontSize="9.5" fill="#94A3B8" fontFamily="monospace">t / τ →</text>
            <text x="34" y="29" textAnchor="end" fontSize="9.5" fill="#94A3B8" fontFamily="monospace">{type === 'rc-curve' ? 'Vs' : 'V/R'}</text>
          </g>
        )}

        {type === 'divider' && (
          <g stroke="#E2E8F0" strokeWidth="2.2" fill="none">
            <line x1="150" y1="14" x2="150" y2="28" />
            <polyline points="150,28 142,34 158,40 142,46 158,52 150,58" stroke="#38BDF8" />
            <line x1="150" y1="58" x2="150" y2="74" />
            <circle cx="150" cy="66" r="3.5" fill="#FBBF24" stroke="none" />
            <line x1="150" y1="66" x2="230" y2="66" stroke="#FBBF24" />
            <polyline points="150,74 142,80 158,86 142,92 158,98 150,104" stroke="#34D399" />
            <line x1="150" y1="104" x2="150" y2="116" />
            <line x1="138" y1="116" x2="162" y2="116" />
            <text x="128" y="47" textAnchor="end" fontSize="11" fill="#38BDF8" stroke="none" fontFamily="monospace">R1</text>
            <text x="128" y="93" textAnchor="end" fontSize="11" fill="#34D399" stroke="none" fontFamily="monospace">R2</text>
            <text x="236" y="70" fontSize="11" fill="#FBBF24" stroke="none" fontFamily="monospace">Vout = Vin·R2/(R1+R2)</text>
          </g>
        )}

        {(type === 'diode-iv' || type === 'bridge-rect') && (
          <g fill="none">
            <line x1="40" y1="100" x2="320" y2="100" stroke="#64748B" strokeWidth="1.5" />
            <path d="M 40 100 Q 65 20, 90 100 Q 115 20, 140 100 Q 165 20, 190 100 Q 215 20, 240 100 Q 265 20, 290 100" stroke={type === 'bridge-rect' ? '#34D399' : '#38BDF8'} strokeWidth="2.5" />
            <text x="180" y="120" textAnchor="middle" fontSize="10" fill="#94A3B8" fontFamily="monospace">
              {type === 'bridge-rect' ? 'Full-Wave Bridge Output (2f Ripple · Positive Both Halves)' : 'PN Diode Conduction Above Vf (~0.7 V)'}
            </text>
          </g>
        )}

        {type === 'bjt-ce' && (
          <g stroke="#E2E8F0" strokeWidth="2.1" fill="none">
            <circle cx="180" cy="65" r="26" strokeOpacity="0.4" />
            <line x1="120" y1="65" x2="170" y2="65" />
            <line x1="170" y1="48" x2="170" y2="82" strokeWidth="3.2" />
            <line x1="170" y1="56" x2="205" y2="34" /><line x1="205" y1="34" x2="205" y2="14" />
            <line x1="170" y1="74" x2="205" y2="96" /><line x1="205" y1="96" x2="205" y2="116" />
            <text x="108" y="69" textAnchor="end" fontSize="11" fill="#38BDF8" stroke="none" fontFamily="monospace">Base (Ib)</text>
            <text x="218" y="28" fontSize="11" fill="#34D399" stroke="none" fontFamily="monospace">Collector (Ic = β·Ib)</text>
            <text x="218" y="110" fontSize="11" fill="#FBBF24" stroke="none" fontFamily="monospace">Emitter (Ie)</text>
          </g>
        )}

        {type === 'opamp-inv' && (
          <g stroke="#E2E8F0" strokeWidth="2.1" fill="none">
            <polygon points="150,35 235,65 150,95" fill="#0A1830" stroke="#38BDF8" />
            <line x1="80" y1="52" x2="150" y2="52" />
            <line x1="120" y1="78" x2="150" y2="78" />
            <polyline points="150,20 215,20 215,58" stroke="#34D399" />
            <line x1="125" y1="52" x2="125" y2="20" stroke="#34D399" /><line x1="125" y1="20" x2="150" y2="20" stroke="#34D399" />
            <line x1="235" y1="65" x2="285" y2="65" />
            <text x="180" y="16" textAnchor="middle" fontSize="10" fill="#34D399" stroke="none" fontFamily="monospace">Rf</text>
            <text x="160" y="56" fontSize="10" fill="#38BDF8" stroke="none" fontFamily="monospace">−</text>
            <text x="160" y="81" fontSize="10" fill="#38BDF8" stroke="none" fontFamily="monospace">+</text>
            <text x="292" y="69" fontSize="10.5" fill="#FBBF24" stroke="none" fontFamily="monospace">Vout</text>
          </g>
        )}

        {type === 'logic-gate' && (
          <g stroke="#38BDF8" strokeWidth="2.2" fill="#0A1830">
            <line x1="80" y1="45" x2="135" y2="45" />
            <line x1="80" y1="85" x2="135" y2="85" />
            <path d="M 135 30 L 175 30 A 35 35 0 0 1 175 100 L 135 100 Z" />
            <line x1="210" y1="65" x2="275" y2="65" stroke="#34D399" />
            <text x="72" y="49" textAnchor="end" fontSize="11" fill="#E2E8F0" stroke="none" fontFamily="monospace">A</text>
            <text x="72" y="89" textAnchor="end" fontSize="11" fill="#E2E8F0" stroke="none" fontFamily="monospace">B</text>
            <text x="165" y="69" textAnchor="middle" fontSize="11" fill="#38BDF8" stroke="none" fontFamily="monospace">AND</text>
            <text x="282" y="69" fontSize="11" fill="#34D399" stroke="none" fontFamily="monospace">Y = A·B</text>
          </g>
        )}

        {type === 'fft-spectrum' && (
          <g>
            <line x1="35" y1="104" x2="330" y2="104" stroke="#64748B" strokeWidth="1.5" />
            {[
              { x: 80, h: 72, lbl: 'f₀' },
              { x: 160, h: 38, lbl: '3f₀' },
              { x: 240, h: 24, lbl: '5f₀' },
              { x: 300, h: 15, lbl: '7f₀' },
            ].map((bar) => (
              <g key={bar.lbl}>
                <rect x={bar.x - 8} y={104 - bar.h} width="16" height={bar.h} fill="#FBBF24" rx="2" />
                <text x={bar.x} y="119" textAnchor="middle" fontSize="10" fill="#94A3B8" fontFamily="monospace">{bar.lbl}</text>
              </g>
            ))}
            <text x="35" y="18" fontSize="9.5" fill="#38BDF8" fontFamily="monospace">dBm ↑ (Harmonic Series)</text>
          </g>
        )}

        {type === 'scope-graticule' && (
          <g>
            <rect x="30" y="18" width="300" height="92" fill="#020813" stroke="#2A4A72" />
            {[1, 2, 3, 4].map((i) => (
              <line key={`v${i}`} x1={30 + i * 60} y1="18" x2={30 + i * 60} y2="110" stroke="#4A7EB8" strokeOpacity="0.22" />
            ))}
            <line x1="30" y1="64" x2="330" y2="64" stroke="#4A7EB8" strokeOpacity="0.4" />
            <path d="M 30 64 Q 67 16, 105 64 T 180 64 T 255 64 T 330 64" fill="none" stroke="#38BDF8" strokeWidth="2.5" />
            <text x="36" y="122" fontSize="9.5" fill="#94A3B8" fontFamily="monospace">10×8 Graticule · Time/div →</text>
          </g>
        )}

        {type === 'pcb-stackup' && (
          <g fontFamily="monospace" fontSize="10">
            <rect x="60" y="24" width="240" height="16" fill="#22C55E" fillOpacity="0.35" stroke="#22C55E" />
            <text x="180" y="36" textAnchor="middle" fill="#DCFCE7">TOP COPPER (Signals + IC Pads)</text>
            <rect x="60" y="46" width="240" height="28" fill="#475569" fillOpacity="0.45" stroke="#64748B" />
            <text x="180" y="64" textAnchor="middle" fill="#CBD5E1">FR-4 Dielectric Core</text>
            <rect x="60" y="80" width="240" height="18" fill="#F59E0B" fillOpacity="0.35" stroke="#F59E0B" />
            <text x="180" y="93" textAnchor="middle" fill="#FEF3C7">SOLID GND PLANE (Return Path)</text>
          </g>
        )}
      </svg>
    </div>
  );
}
