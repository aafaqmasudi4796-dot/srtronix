'use client';

import React, { useMemo, useRef, useState } from 'react';
import { ZoomIn, ZoomOut, Maximize2, MousePointer2, Cable, Move } from 'lucide-react';
import { getComponentDef } from '@/lib/virtual-lab/circuits/componentCatalog';
import { getTerminalGridPos, terminalKey } from '@/lib/virtual-lab/circuits/circuitGraph';
import {
  GRID_SIZE,
  type CircuitComponentInstance,
  type CircuitGraph,
  type ComponentType,
  type DcSolveResult,
  type TerminalRef,
  type WireConnection,
} from '@/lib/virtual-lab/circuits/types';
import { CircuitSymbol, getComponentValueBadge } from './CircuitSymbols';

export type EditorTool = 'select' | 'move' | 'wire';

interface CircuitCanvasProps {
  components: CircuitComponentInstance[];
  wires: WireConnection[];
  graph: CircuitGraph;
  dcResult: DcSolveResult | null;
  tool: EditorTool;
  onToolChange: (tool: EditorTool) => void;
  selectedComponentId: string | null;
  selectedWireId: string | null;
  onSelectComponent: (id: string | null) => void;
  onSelectWire: (id: string | null) => void;
  onMoveComponent: (id: string, gx: number, gy: number) => void;
  onDropNewComponent: (type: ComponentType, gx: number, gy: number) => void;
  onAddWire: (from: TerminalRef, to: TerminalRef) => void;
  dark: boolean;
  learningMode: boolean;
}

function wirePathD(x1: number, y1: number, x2: number, y2: number): string {
  const midX = (x1 + x2) / 2;
  if (Math.abs(y1 - y2) < 1 || Math.abs(x1 - x2) < 1) {
    return `M ${x1} ${y1} L ${x2} ${y2}`;
  }
  return `M ${x1} ${y1} L ${midX} ${y1} L ${midX} ${y2} L ${x2} ${y2}`;
}

export function CircuitCanvas({
  components,
  wires,
  graph,
  dcResult,
  tool,
  onToolChange,
  selectedComponentId,
  selectedWireId,
  onSelectComponent,
  onSelectWire,
  onMoveComponent,
  onDropNewComponent,
  onAddWire,
  dark,
  learningMode,
}: CircuitCanvasProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [draggingCompId, setDraggingCompId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ dx: 0, dy: 0 });
  const [panning, setPanning] = useState<{ startX: number; startY: number; ox: number; oy: number } | null>(null);
  const [wireStart, setWireStart] = useState<TerminalRef | null>(null);
  const [cursorWorld, setCursorWorld] = useState({ x: 0, y: 0 });

  const compMap = useMemo(() => {
    const m = new Map<string, CircuitComponentInstance>();
    components.forEach((c) => m.set(c.id, c));
    return m;
  }, [components]);

  const toWorld = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const rect = svg.getBoundingClientRect();
    return {
      x: (clientX - rect.left - pan.x) / zoom,
      y: (clientY - rect.top - pan.y) / zoom,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const w = toWorld(e.clientX, e.clientY);
    setCursorWorld(w);

    if (panning) {
      setPan({
        x: panning.ox + (e.clientX - panning.startX),
        y: panning.oy + (e.clientY - panning.startY),
      });
      return;
    }

    if (draggingCompId) {
      const gx = Math.round((w.x - dragOffset.dx) / GRID_SIZE);
      const gy = Math.round((w.y - dragOffset.dy) / GRID_SIZE);
      onMoveComponent(draggingCompId, gx, gy);
    }
  };

  const handlePointerUp = () => {
    setDraggingCompId(null);
    setPanning(null);
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.target === svgRef.current || (e.target as Element).getAttribute('data-bg') === 'true') {
      if (tool === 'wire') {
        setWireStart(null);
      } else {
        onSelectComponent(null);
        onSelectWire(null);
        setPanning({
          startX: e.clientX,
          startY: e.clientY,
          ox: pan.x,
          oy: pan.y,
        });
      }
    }
  };

  const handleDrop = (e: React.DragEvent<SVGSVGElement>) => {
    e.preventDefault();
    const type = e.dataTransfer.getData('application/x-srtronix-component') as ComponentType;
    if (!type) return;
    const w = toWorld(e.clientX, e.clientY);
    onDropNewComponent(type, Math.round(w.x / GRID_SIZE), Math.round(w.y / GRID_SIZE));
  };

  const handleTerminalClick = (e: React.MouseEvent, ref: TerminalRef) => {
    e.stopPropagation();
    if (!wireStart) {
      setWireStart(ref);
      onToolChange('wire');
      return;
    }
    if (wireStart.componentId === ref.componentId && wireStart.terminalId === ref.terminalId) {
      setWireStart(null);
      return;
    }
    onAddWire(wireStart, ref);
    setWireStart(null);
  };

  const canvasBg = dark ? '#040D1E' : '#F8FAFC';
  const gridDot = dark ? 'rgba(74,126,184,0.28)' : 'rgba(100,116,139,0.3)';
  const strokeMain = dark ? '#E2E8F0' : '#0F172A';
  const wireColor = dark ? '#60A5FA' : '#1D4ED8';
  const symBg = dark ? '#0A1830' : '#FFFFFF';

  const startPos = wireStart
    ? (() => {
        const comp = compMap.get(wireStart.componentId);
        return comp ? getTerminalGridPos(comp, wireStart.terminalId) : null;
      })()
    : null;

  return (
    <div className="relative flex-1 min-w-0 min-h-[420px] sm:min-h-[500px] overflow-hidden select-none" style={{ background: canvasBg }}>
      {/* Floating Tool Pill */}
      <div
        className={`absolute top-3 left-3 z-20 flex items-center gap-1 rounded-xl border p-1 shadow-md ${
          dark ? 'bg-[#081326]/95 border-white/15' : 'bg-white/95 border-slate-200'
        }`}
      >
        {(
          [
            { id: 'select', icon: MousePointer2, label: 'Select (V)' },
            { id: 'move', icon: Move, label: 'Pan / Move' },
            { id: 'wire', icon: Cable, label: 'Wire (W)' },
          ] as { id: EditorTool; icon: React.ComponentType<{ className?: string }>; label: string }[]
        ).map((t) => {
          const Icon = t.icon;
          const active = tool === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                onToolChange(t.id);
                if (t.id !== 'wire') setWireStart(null);
              }}
              title={t.label}
              aria-pressed={active}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                active
                  ? 'bg-[#1D4ED8] text-white'
                  : dark
                  ? 'text-slate-300 hover:bg-white/10'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t.id === 'select' ? 'Select' : t.id === 'move' ? 'Move' : 'Wire'}</span>
            </button>
          );
        })}
      </div>

      {/* Floating Zoom Controls */}
      <div
        className={`absolute top-3 right-3 z-20 flex items-center gap-1 rounded-xl border p-1 shadow-md ${
          dark ? 'bg-[#081326]/95 border-white/15 text-slate-200' : 'bg-white/95 border-slate-200 text-[#081938]'
        }`}
      >
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(0.55, Number((z - 0.15).toFixed(2))))}
          aria-label="Zoom out"
          className="rounded-lg p-1.5 hover:bg-sky-500/15 cursor-pointer"
        >
          <ZoomOut className="h-3.5 w-3.5" />
        </button>
        <span className="px-1 font-mono text-[10.5px] font-semibold tabular-nums">
          {Math.round(zoom * 100)}%
        </span>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(2.2, Number((z + 0.15).toFixed(2))))}
          aria-label="Zoom in"
          className="rounded-lg p-1.5 hover:bg-sky-500/15 cursor-pointer"
        >
          <ZoomIn className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => {
            setZoom(1);
            setPan({ x: 0, y: 0 });
          }}
          aria-label="Reset zoom and pan"
          className="rounded-lg p-1.5 hover:bg-sky-500/15 cursor-pointer"
        >
          <Maximize2 className="h-3.5 w-3.5" />
        </button>
      </div>

      {wireStart && (
        <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 z-20 rounded-full bg-[#1D4ED8] px-3.5 py-1 text-[11px] font-semibold text-white shadow-lg">
          Click another terminal to complete wire (click canvas to cancel)
        </div>
      )}

      {/* Main Schematic SVG */}
      <svg
        ref={svgRef}
        className={`h-full w-full touch-none ${
          tool === 'wire' ? 'cursor-crosshair' : panning ? 'cursor-grabbing' : 'cursor-grab'
        }`}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        onPointerDown={handleCanvasPointerDown}
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
        role="img"
        aria-label="Interactive electronic schematic canvas"
      >
        <defs>
          <pattern
            id="srtronix-circuit-grid"
            width={GRID_SIZE * zoom}
            height={GRID_SIZE * zoom}
            patternUnits="userSpaceOnUse"
            x={pan.x % (GRID_SIZE * zoom)}
            y={pan.y % (GRID_SIZE * zoom)}
          >
            <circle cx={1} cy={1} r={1.15} fill={gridDot} />
          </pattern>
        </defs>

        <rect width="100%" height="100%" fill="url(#srtronix-circuit-grid)" data-bg="true" />

        <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
          {/* Wires */}
          {wires.map((w) => {
            const c1 = compMap.get(w.from.componentId);
            const c2 = compMap.get(w.to.componentId);
            if (!c1 || !c2) return null;
            const p1 = getTerminalGridPos(c1, w.from.terminalId);
            const p2 = getTerminalGridPos(c2, w.to.terminalId);
            if (!p1 || !p2) return null;
            const d = wirePathD(p1.gx * GRID_SIZE, p1.gy * GRID_SIZE, p2.gx * GRID_SIZE, p2.gy * GRID_SIZE);
            const isSel = selectedWireId === w.id;
            const nodeId = graph.terminalToNode.get(terminalKey(w.from.componentId, w.from.terminalId)) ?? 0;
            const voltage = dcResult?.ok ? dcResult.nodeVoltages[nodeId] : undefined;
            const energized = learningMode && voltage !== undefined && Math.abs(voltage) > 0.05;

            return (
              <g key={w.id} onClick={(e) => { e.stopPropagation(); onSelectWire(w.id); onSelectComponent(null); }} className="cursor-pointer">
                <path d={d} stroke="transparent" strokeWidth={12} fill="none" />
                <path
                  d={d}
                  stroke={isSel ? '#F59E0B' : energized ? '#22C55E' : wireColor}
                  strokeWidth={isSel ? 3.5 : 2.3}
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {energized && (
                  <path
                    d={d}
                    stroke="#FFFFFF"
                    strokeWidth={1.6}
                    strokeDasharray="4 10"
                    fill="none"
                    opacity={0.75}
                  >
                    <animate attributeName="stroke-dashoffset" from="14" to="0" dur="0.9s" repeatCount="indefinite" />
                  </path>
                )}
              </g>
            );
          })}

          {/* Wire preview while drawing */}
          {startPos && (
            <path
              d={wirePathD(startPos.gx * GRID_SIZE, startPos.gy * GRID_SIZE, cursorWorld.x, cursorWorld.y)}
              stroke="#F59E0B"
              strokeWidth={2}
              strokeDasharray="5 4"
              fill="none"
              className="pointer-events-none"
            />
          )}

          {/* Node Voltage Badges (when solved) */}
          {dcResult?.ok &&
            Array.from(graph.nodeCoords.entries()).map(([nodeId, coord]) => {
              if (nodeId === 0) return null;
              const v = dcResult.nodeVoltages[nodeId] ?? 0;
              return (
                <g
                  key={`node-lbl-${nodeId}`}
                  transform={`translate(${coord.gx * GRID_SIZE}, ${coord.gy * GRID_SIZE - 14})`}
                  className="pointer-events-none"
                >
                  <rect
                    x={-26}
                    y={-10}
                    width={52}
                    height={16}
                    rx={4}
                    fill={dark ? 'rgba(8,25,56,0.92)' : 'rgba(255,255,255,0.95)'}
                    stroke={dark ? '#38BDF8' : '#1D4ED8'}
                    strokeWidth={0.9}
                  />
                  <text
                    x={0}
                    y={1.5}
                    textAnchor="middle"
                    fontSize="8.5"
                    fontFamily="ui-monospace, monospace"
                    fontWeight="bold"
                    fill={dark ? '#7DD3FC' : '#081938'}
                  >
                    N{nodeId}: {v.toFixed(2)}V
                  </text>
                </g>
              );
            })}

          {/* Components */}
          {components.map((comp) => {
            const def = getComponentDef(comp.type);
            const isSel = selectedComponentId === comp.id;
            const br = dcResult?.ok ? dcResult.branchResults[comp.id] : undefined;
            const valueBadge = getComponentValueBadge(comp.type, comp.params);
            const isVertSource =
              (comp.type === 'dc-source' ||
                comp.type === 'ac-source' ||
                comp.type === 'current-source') &&
              (comp.rotation === 0 || comp.rotation === 180);
            const isRotatedVertical = comp.rotation === 90 || comp.rotation === 270;
            const isRoundMeter = comp.type === 'voltmeter' || comp.type === 'ammeter';
            const sideOffset = isRoundMeter ? 22 : 16;
            const labelX = isVertSource ? -28 : isRotatedVertical ? sideOffset : 0;
            const labelY = isVertSource ? -3 : isRotatedVertical ? -4 : -24;
            const labelAnchor = isVertSource ? 'end' : isRotatedVertical ? 'start' : 'middle';
            const valueX = isVertSource ? -28 : isRotatedVertical ? sideOffset : 0;
            const valueY = isVertSource ? 12 : isRotatedVertical ? 11 : 30;
            const valueAnchor = isVertSource ? 'end' : isRotatedVertical ? 'start' : 'middle';

            return (
              <g
                key={comp.id}
                transform={`translate(${comp.gx * GRID_SIZE}, ${comp.gy * GRID_SIZE})`}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  if (tool === 'wire') return;
                  onSelectComponent(comp.id);
                  onSelectWire(null);
                  const w = toWorld(e.clientX, e.clientY);
                  setDraggingCompId(comp.id);
                  setDragOffset({ dx: w.x - comp.gx * GRID_SIZE, dy: w.y - comp.gy * GRID_SIZE });
                }}
                className={tool === 'wire' ? 'cursor-crosshair' : 'cursor-move'}
              >
                {isSel && (
                  <rect
                    x={-52}
                    y={-34}
                    width={104}
                    height={68}
                    rx={8}
                    fill="rgba(56,189,248,0.1)"
                    stroke="#38BDF8"
                    strokeWidth={1.5}
                    strokeDasharray="4 3"
                  />
                )}

                <g transform={`rotate(${comp.rotation})`}>
                  <CircuitSymbol
                    type={comp.type}
                    stroke={isSel ? '#38BDF8' : strokeMain}
                    accent="#38BDF8"
                    bg={symBg}
                    params={comp.params}
                    currentMa={br ? br.currentA * 1000 : 0}
                  />
                </g>

                {/* Component Label + Value */}
                <text
                  x={labelX}
                  y={labelY}
                  textAnchor={labelAnchor}
                  fontSize="10"
                  fontWeight="700"
                  fontFamily="ui-monospace, monospace"
                  fill={dark ? '#F8FAFC' : '#081938'}
                  className="pointer-events-none"
                >
                  {comp.label}
                  {valueBadge ? ` · ${valueBadge}` : ''}
                </text>

                {/* Live Branch Current / Voltmeter Readout */}
                {br && comp.type !== 'ground' && (
                  <text
                    x={valueX}
                    y={valueY}
                    textAnchor={valueAnchor}
                    fontSize="9"
                    fontWeight="600"
                    fontFamily="ui-monospace, monospace"
                    fill={dark ? '#34D399' : '#047857'}
                    className="pointer-events-none"
                  >
                    {comp.type === 'voltmeter' || comp.type === 'oscilloscope-probe'
                      ? `${br.voltageDropV.toFixed(2)} V`
                      : `${(br.currentA * 1000).toFixed(2)} mA`}
                  </text>
                )}

                {/* Clickable Terminal Pins */}
                {def.terminals.map((term) => {
                  const rotPos = getTerminalGridPos(comp, term.id);
                  if (!rotPos) return null;
                  const lx = (rotPos.gx - comp.gx) * GRID_SIZE;
                  const ly = (rotPos.gy - comp.gy) * GRID_SIZE;
                  const isStartPin =
                    wireStart?.componentId === comp.id && wireStart?.terminalId === term.id;
                  return (
                    <circle
                      key={term.id}
                      cx={lx}
                      cy={ly}
                      r={isStartPin ? 6.5 : 4.8}
                      fill={isStartPin ? '#F59E0B' : symBg}
                      stroke={isStartPin ? '#FFFFFF' : '#38BDF8'}
                      strokeWidth={2}
                      onClick={(e) => handleTerminalClick(e, { componentId: comp.id, terminalId: term.id })}
                      className="cursor-crosshair hover:fill-amber-400"
                    >
                      <title>{`${comp.label} (${term.label})`}</title>
                    </circle>
                  );
                })}
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
}
