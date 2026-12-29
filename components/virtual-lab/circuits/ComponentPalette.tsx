'use client';

import React, { useState } from 'react';
import { Search, ChevronDown, ChevronRight, Plus } from 'lucide-react';
import {
  COMPONENT_CATALOG,
  COMPONENT_CATEGORIES,
} from '@/lib/virtual-lab/circuits/componentCatalog';
import type { ComponentCategory, ComponentType } from '@/lib/virtual-lab/circuits/types';
import { CircuitSymbol } from './CircuitSymbols';

interface ComponentPaletteProps {
  dark: boolean;
  onAddComponent: (type: ComponentType) => void;
}

export function ComponentPalette({ dark, onAddComponent }: ComponentPaletteProps) {
  const [query, setQuery] = useState('');
  const [openCats, setOpenCats] = useState<Record<ComponentCategory, boolean>>({
    passive: true,
    semiconductors: true,
    sources: true,
    switching: true,
    instruments: true,
  });

  const q = query.trim().toLowerCase();
  const filtered = q
    ? COMPONENT_CATALOG.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.shortName.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q)
      )
    : COMPONENT_CATALOG;

  const panelBg = dark ? 'bg-[#081326] border-white/10 text-slate-100' : 'bg-white border-slate-200 text-[#081938]';
  const inputCls = dark
    ? 'bg-[#040D1E] border-white/15 text-white placeholder-slate-500'
    : 'bg-slate-50 border-slate-200 text-[#081938] placeholder-slate-400';

  return (
    <aside className={`flex flex-col border-r ${panelBg} w-full lg:w-64 shrink-0 overflow-hidden`}>
      <div className={`p-3 border-b ${dark ? 'border-white/10' : 'border-slate-200'} space-y-2`}>
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider">Component Library</h2>
          <span className={`font-mono text-[10px] ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
            {filtered.length} parts
          </span>
        </div>
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search parts…"
            aria-label="Search electronic components"
            className={`w-full rounded-lg border py-1.5 pl-8 pr-2.5 text-xs focus:border-[#38BDF8] focus:outline-none ${inputCls}`}
          />
        </div>
        <p className={`text-[10.5px] ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
          Drag onto canvas or click to place.
        </p>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1 max-h-[340px] lg:max-h-none">
        {COMPONENT_CATEGORIES.map((cat) => {
          const items = filtered.filter((c) => c.category === cat.id);
          if (items.length === 0) return null;
          const isOpen = openCats[cat.id];
          return (
            <div key={cat.id} className="space-y-1">
              <button
                type="button"
                onClick={() => setOpenCats((p) => ({ ...p, [cat.id]: !p[cat.id] }))}
                className={`flex w-full items-center justify-between rounded-md px-2 py-1.5 text-[11px] font-bold uppercase tracking-wide cursor-pointer ${
                  dark ? 'text-sky-300 hover:bg-white/5' : 'text-[#081938] hover:bg-slate-100'
                }`}
              >
                <span>{cat.label}</span>
                {isOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
              </button>

              {isOpen && (
                <div className="grid grid-cols-2 lg:grid-cols-1 gap-1 pl-1">
                  {items.map((def) => (
                    <button
                      key={def.type}
                      type="button"
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData('application/x-srtronix-component', def.type);
                        e.dataTransfer.effectAllowed = 'copy';
                      }}
                      onClick={() => onAddComponent(def.type)}
                      title={def.description}
                      className={`group flex items-center gap-2 rounded-lg border px-2 py-1.5 text-left transition-all cursor-grab active:cursor-grabbing ${
                        dark
                          ? 'border-white/10 bg-[#0D1C36] hover:border-[#38BDF8]/70 hover:bg-[#112548]'
                          : 'border-slate-200 bg-slate-50/70 hover:border-[#1D4ED8]/60 hover:bg-blue-50/60'
                      }`}
                    >
                      <svg viewBox="-56 -28 112 56" className="h-7 w-11 shrink-0" aria-hidden="true">
                        <CircuitSymbol
                          type={def.type}
                          stroke={dark ? '#E2E8F0' : '#081938'}
                          accent="#38BDF8"
                          bg={dark ? '#0D1C36' : '#FFFFFF'}
                        />
                      </svg>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[11.5px] font-semibold leading-tight">
                          {def.name}
                        </div>
                        <div className={`text-[9.5px] font-mono ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                          {def.shortName} · {def.terminals.length} pin{def.terminals.length > 1 ? 's' : ''}
                        </div>
                      </div>
                      <Plus className="h-3.5 w-3.5 shrink-0 opacity-0 group-hover:opacity-100 text-[#38BDF8] transition-opacity" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </aside>
  );
}
