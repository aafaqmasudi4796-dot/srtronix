'use client';

import React from 'react';
import { GRID_SIZE, type ComponentType } from '@/lib/virtual-lab/circuits/types';

interface SymbolProps {
  type: ComponentType;
  stroke: string;
  accent: string;
  bg: string;
  /** Dynamic state for LED glow, switch toggle, etc. */
  params?: Record<string, number | string | boolean>;
  currentMa?: number;
}

const G = GRID_SIZE; // 24

function formatCompactValue(type: ComponentType, params?: Record<string, number | string | boolean>): string {
  if (!params) return '';
  if (type === 'resistor' || type === 'potentiometer') {
    const r = Number(params.resistanceOhm ?? 0);
    if (r >= 1_000_000) return `${(r / 1_000_000).toFixed(1)}MΩ`;
    if (r >= 1_000) return `${(r / 1_000).toFixed(r % 1000 === 0 ? 0 : 1)}kΩ`;
    return `${r}Ω`;
  }
  if (type === 'capacitor') return `${params.capacitanceUf ?? 10}µF`;
  if (type === 'inductor') return `${params.inductanceMh ?? 100}mH`;
  if (type === 'dc-source') return `${params.voltageV ?? 0}V`;
  if (type === 'ac-source') return `${params.amplitudeVp ?? 10}Vp ${params.frequencyHz ?? 50}Hz`;
  if (type === 'current-source') return `${params.currentMa ?? 0}mA`;
  if (type === 'zener') return `${params.zenerVoltageV ?? 5.1}V`;
  if (type === 'spst-switch') return params.closed ? 'CLOSED' : 'OPEN';
  if (type === 'spdt-switch') return `POS ${String(params.position ?? 'a').toUpperCase()}`;
  return '';
}

export function getComponentValueBadge(
  type: ComponentType,
  params?: Record<string, number | string | boolean>
): string {
  return formatCompactValue(type, params);
}

export function CircuitSymbol({
  type,
  stroke,
  accent,
  bg,
  params,
  currentMa = 0,
}: SymbolProps) {
  const sw = 2.1;
  const ledColor =
    params?.color === 'green'
      ? '#22C55E'
      : params?.color === 'blue'
      ? '#3B82F6'
      : params?.color === 'amber'
      ? '#F59E0B'
      : '#EF4444';
  const ledOn = Math.abs(currentMa) > 0.4;

  switch (type) {
    case 'resistor':
      return (
        <g stroke={stroke} strokeWidth={sw} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <line x1={-2 * G} y1={0} x2={-1.1 * G} y2={0} />
          <polyline points={`${-1.1 * G},0 ${-0.85 * G},-9 ${-0.5 * G},9 ${-0.15 * G},-9 ${0.2 * G},9 ${0.55 * G},-9 ${0.9 * G},9 ${1.1 * G},0`} />
          <line x1={1.1 * G} y1={0} x2={2 * G} y2={0} />
        </g>
      );

    case 'potentiometer':
      return (
        <g stroke={stroke} strokeWidth={sw} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <line x1={-2 * G} y1={0} x2={-1.1 * G} y2={0} />
          <polyline points={`${-1.1 * G},0 ${-0.85 * G},-8 ${-0.5 * G},8 ${-0.15 * G},-8 ${0.2 * G},8 ${0.55 * G},-8 ${0.9 * G},8 ${1.1 * G},0`} />
          <line x1={1.1 * G} y1={0} x2={2 * G} y2={0} />
          <line x1={0} y1={-2 * G} x2={0} y2={-9} stroke={accent} />
          <polyline points="-5,-15 0,-9 5,-15" stroke={accent} />
        </g>
      );

    case 'capacitor':
      return (
        <g stroke={stroke} strokeWidth={sw} fill="none" strokeLinecap="round">
          <line x1={-2 * G} y1={0} x2={-6} y2={0} />
          <line x1={-6} y1={-15} x2={-6} y2={15} strokeWidth={2.6} />
          <line x1={6} y1={-15} x2={6} y2={15} strokeWidth={2.6} />
          <line x1={6} y1={0} x2={2 * G} y2={0} />
          <text x={-16} y={-12} fontSize="10" fill={accent} stroke="none" fontFamily="monospace">+</text>
        </g>
      );

    case 'inductor':
      return (
        <g stroke={stroke} strokeWidth={sw} fill="none" strokeLinecap="round">
          <line x1={-2 * G} y1={0} x2={-1.2 * G} y2={0} />
          <path d={`M ${-1.2 * G} 0 A 7 7 0 0 1 ${-0.6 * G} 0 A 7 7 0 0 1 0 0 A 7 7 0 0 1 ${0.6 * G} 0 A 7 7 0 0 1 ${1.2 * G} 0`} />
          <line x1={1.2 * G} y1={0} x2={2 * G} y2={0} />
        </g>
      );

    case 'diode':
      return (
        <g stroke={stroke} strokeWidth={sw} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <line x1={-2 * G} y1={0} x2={-10} y2={0} />
          <polygon points="-10,-12 10,0 -10,12" fill={stroke} fillOpacity="0.18" />
          <line x1={10} y1={-12} x2={10} y2={12} strokeWidth={2.6} />
          <line x1={10} y1={0} x2={2 * G} y2={0} />
        </g>
      );

    case 'led':
      return (
        <g stroke={stroke} strokeWidth={sw} fill="none" strokeLinecap="round" strokeLinejoin="round">
          {ledOn && (
            <circle cx={0} cy={0} r={22} fill={ledColor} fillOpacity={0.28} stroke="none" />
          )}
          <line x1={-2 * G} y1={0} x2={-10} y2={0} />
          <polygon points="-10,-11 10,0 -10,11" fill={ledOn ? ledColor : stroke} fillOpacity={ledOn ? 0.85 : 0.15} stroke={ledOn ? ledColor : stroke} />
          <line x1={10} y1={-11} x2={10} y2={11} stroke={ledOn ? ledColor : stroke} strokeWidth={2.4} />
          <line x1={10} y1={0} x2={2 * G} y2={0} />
          {/* Emission arrows */}
          <path d="M 4 -15 L 12 -23 M 12 -23 L 8 -22 M 12 -23 L 11 -19" stroke={ledOn ? ledColor : accent} strokeWidth={1.5} />
          <path d="M 11 -12 L 19 -20 M 19 -20 L 15 -19 M 19 -20 L 18 -16" stroke={ledOn ? ledColor : accent} strokeWidth={1.5} />
        </g>
      );

    case 'zener':
      return (
        <g stroke={stroke} strokeWidth={sw} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <line x1={-2 * G} y1={0} x2={-10} y2={0} />
          <polygon points="-10,-11 10,0 -10,11" fill={stroke} fillOpacity="0.16" />
          <polyline points="5,-13 10,-11 10,11 15,13" strokeWidth={2.4} />
          <line x1={10} y1={0} x2={2 * G} y2={0} />
        </g>
      );

    case 'npn':
      return (
        <g stroke={stroke} strokeWidth={sw} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <circle cx={2} cy={0} r={20} strokeOpacity={0.4} strokeWidth={1.4} fill={bg} fillOpacity={0.4} />
          <line x1={-2 * G} y1={0} x2={-6} y2={0} />
          <line x1={-6} y1={-13} x2={-6} y2={13} strokeWidth={3} />
          <line x1={-6} y1={-6} x2={G} y2={-18} />
          <line x1={G} y1={-18} x2={G} y2={-2 * G} />
          <line x1={-6} y1={6} x2={G} y2={18} />
          <line x1={G} y1={18} x2={G} y2={2 * G} />
          {/* Emitter arrow out */}
          <polygon points={`${G - 2},15 ${G - 11},13 ${G - 7},7`} fill={stroke} stroke="none" />
        </g>
      );

    case 'pnp':
      return (
        <g stroke={stroke} strokeWidth={sw} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <circle cx={2} cy={0} r={20} strokeOpacity={0.4} strokeWidth={1.4} fill={bg} fillOpacity={0.4} />
          <line x1={-2 * G} y1={0} x2={-6} y2={0} />
          <line x1={-6} y1={-13} x2={-6} y2={13} strokeWidth={3} />
          <line x1={-6} y1={-6} x2={G} y2={-18} />
          <line x1={G} y1={-18} x2={G} y2={-2 * G} />
          <line x1={-6} y1={6} x2={G} y2={18} />
          <line x1={G} y1={18} x2={G} y2={2 * G} />
          {/* Emitter arrow in */}
          <polygon points={`-4,-7 4,-16 7,-10`} fill={stroke} stroke="none" />
        </g>
      );

    case 'dc-source':
      return (
        <g stroke={stroke} strokeWidth={sw} fill="none" strokeLinecap="round">
          <line x1={0} y1={-2 * G} x2={0} y2={-20} />
          <circle cx={0} cy={0} r={20} fill={bg} />
          <line x1={-6} y1={-7} x2={6} y2={-7} stroke={accent} strokeWidth={2.2} />
          <line x1={0} y1={-13} x2={0} y2={-1} stroke={accent} strokeWidth={2.2} />
          <line x1={-6} y1={9} x2={6} y2={9} strokeWidth={2.2} />
          <line x1={0} y1={20} x2={0} y2={2 * G} />
        </g>
      );

    case 'ac-source':
      return (
        <g stroke={stroke} strokeWidth={sw} fill="none" strokeLinecap="round">
          <line x1={0} y1={-2 * G} x2={0} y2={-20} />
          <circle cx={0} cy={0} r={20} fill={bg} />
          <path d="M -11 0 C -7 -10, -2 -10, 0 0 C 2 10, 7 10, 11 0" stroke={accent} strokeWidth={2.2} />
          <line x1={0} y1={20} x2={0} y2={2 * G} />
        </g>
      );

    case 'current-source':
      return (
        <g stroke={stroke} strokeWidth={sw} fill="none" strokeLinecap="round">
          <line x1={0} y1={-2 * G} x2={0} y2={-20} />
          <circle cx={0} cy={0} r={20} fill={bg} />
          <line x1={0} y1={11} x2={0} y2={-9} stroke={accent} strokeWidth={2.2} />
          <polygon points="0,-13 -5,-4 5,-4" fill={accent} stroke="none" />
          <line x1={0} y1={20} x2={0} y2={2 * G} />
        </g>
      );

    case 'ground':
      return (
        <g stroke={stroke} strokeWidth={sw} fill="none" strokeLinecap="round">
          <line x1={0} y1={-G} x2={0} y2={0} />
          <line x1={-14} y1={0} x2={14} y2={0} strokeWidth={2.6} />
          <line x1={-9} y1={6} x2={9} y2={6} strokeWidth={2.2} />
          <line x1={-4} y1={12} x2={4} y2={12} strokeWidth={1.8} />
        </g>
      );

    case 'spst-switch': {
      const closed = Boolean(params?.closed);
      return (
        <g stroke={stroke} strokeWidth={sw} fill="none" strokeLinecap="round">
          <line x1={-2 * G} y1={0} x2={-14} y2={0} />
          <circle cx={-12} cy={0} r={3} fill={bg} />
          <circle cx={12} cy={0} r={3} fill={bg} />
          <line
            x1={-10}
            y1={0}
            x2={12}
            y2={closed ? 0 : -15}
            stroke={closed ? '#22C55E' : '#F59E0B'}
            strokeWidth={2.5}
          />
          <line x1={14} y1={0} x2={2 * G} y2={0} />
        </g>
      );
    }

    case 'spdt-switch': {
      const pos = String(params?.position ?? 'a');
      return (
        <g stroke={stroke} strokeWidth={sw} fill="none" strokeLinecap="round">
          <line x1={-2 * G} y1={0} x2={-12} y2={0} />
          <line x1={16} y1={-G} x2={2 * G} y2={-G} />
          <line x1={16} y1={G} x2={2 * G} y2={G} />
          <circle cx={-10} cy={0} r={3} fill={bg} />
          <circle cx={14} cy={-G} r={3} fill={bg} />
          <circle cx={14} cy={G} r={3} fill={bg} />
          <line
            x1={-8}
            y1={0}
            x2={13}
            y2={pos === 'a' ? -G : G}
            stroke={accent}
            strokeWidth={2.5}
          />
        </g>
      );
    }

    case 'voltmeter':
      return (
        <g stroke={stroke} strokeWidth={sw} fill="none">
          <line x1={-2 * G} y1={0} x2={-16} y2={0} />
          <circle cx={0} cy={0} r={16} fill={bg} stroke="#38BDF8" />
          <text x={0} y={5} textAnchor="middle" fontSize="14" fontWeight="bold" fill="#38BDF8" stroke="none" fontFamily="monospace">V</text>
          <line x1={16} y1={0} x2={2 * G} y2={0} />
        </g>
      );

    case 'ammeter':
      return (
        <g stroke={stroke} strokeWidth={sw} fill="none">
          <line x1={-2 * G} y1={0} x2={-16} y2={0} />
          <circle cx={0} cy={0} r={16} fill={bg} stroke="#F59E0B" />
          <text x={0} y={5} textAnchor="middle" fontSize="14" fontWeight="bold" fill="#F59E0B" stroke="none" fontFamily="monospace">A</text>
          <line x1={16} y1={0} x2={2 * G} y2={0} />
        </g>
      );

    case 'oscilloscope-probe':
      return (
        <g stroke={stroke} strokeWidth={sw} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <line x1={0} y1={G} x2={0} y2={-6} stroke="#38BDF8" />
          <polygon points="-11,-22 11,-22 11,-6 0,2 -11,-6" fill="#081938" stroke="#38BDF8" strokeWidth={1.8} />
          <text x={0} y={-11} textAnchor="middle" fontSize="9" fontWeight="bold" fill="#38BDF8" stroke="none" fontFamily="monospace">
            {String(params?.channel ?? 'CH1').replace('CH', 'C')}
          </text>
        </g>
      );

    default:
      return null;
  }
}
