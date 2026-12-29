'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Play,
  RotateCcw,
  Undo2,
  Redo2,
  Save,
  Download,
  Printer,
  Sun,
  Moon,
  BookOpen,
  Wrench,
  FolderOpen,
  Trash2,
  Info,
} from 'lucide-react';
import { buildCircuitGraph } from '@/lib/virtual-lab/circuits/circuitGraph';
import { getComponentDef } from '@/lib/virtual-lab/circuits/componentCatalog';
import { solveMnaCircuit } from '@/lib/virtual-lab/circuits/mnaSolver';
import { runTransientSimulation } from '@/lib/virtual-lab/circuits/transientSolver';
import { STARTER_CIRCUITS } from '@/lib/virtual-lab/circuits/starterCircuits';
import { getExperimentBySlug } from '@/lib/virtual-lab/experiments/experimentCatalog';
import {
  buildMarkdownReport,
  downloadTextFile,
  openPrintableReport,
} from '@/lib/virtual-lab/circuits/reportExport';
import {
  deleteSavedCircuit,
  loadSavedCircuits,
  saveCircuitProject,
} from '@/lib/virtual-lab/circuits/storage';
import type {
  CircuitComponentInstance,
  CircuitDocument,
  ComponentType,
  DcSolveResult,
  RotationDeg,
  StarterCircuit,
  TerminalRef,
  TransientConfig,
  TransientSolveResult,
  WireConnection,
} from '@/lib/virtual-lab/circuits/types';
import { ComponentPalette } from './ComponentPalette';
import { CircuitCanvas, type EditorTool } from './CircuitCanvas';
import { PropertiesPanel } from './PropertiesPanel';
import { SimulationConsole } from './SimulationConsole';

interface HistorySnapshot {
  components: CircuitComponentInstance[];
  wires: WireConnection[];
}

function cloneState(s: HistorySnapshot): HistorySnapshot {
  return {
    components: s.components.map((c) => ({ ...c, params: { ...c.params } })),
    wires: s.wires.map((w) => ({ ...w, from: { ...w.from }, to: { ...w.to } })),
  };
}

export function CircuitLabClient() {
  const searchParams = useSearchParams();
  const expSlug = searchParams.get('experiment');
  const initialExp = expSlug ? getExperimentBySlug(expSlug) : undefined;
  const initialStarter = STARTER_CIRCUITS[4]; // Voltage Divider ready on open!

  const initialName = initialExp ? `${initialExp.number}: ${initialExp.title}` : initialStarter.name;
  const initialComps = initialExp ? initialExp.components : initialStarter.components;
  const initialWires = initialExp ? initialExp.wires : initialStarter.wires;
  const initialMode = initialExp ? initialExp.simMode : initialStarter.defaultSimMode;

  const [circuitId, setCircuitId] = useState(initialExp?.slug ?? initialStarter.id);
  const [circuitName, setCircuitName] = useState(initialName);
  const [activeStarterId, setActiveStarterId] = useState<string | null>(
    initialExp ? null : initialStarter.id
  );
  const [components, setComponents] = useState<CircuitComponentInstance[]>(
    () => cloneState({ components: initialComps, wires: [] }).components
  );
  const [wires, setWires] = useState<WireConnection[]>(
    () => cloneState({ components: [], wires: initialWires }).wires
  );

  const [past, setPast] = useState<HistorySnapshot[]>([]);
  const [future, setFuture] = useState<HistorySnapshot[]>([]);

  const [tool, setTool] = useState<EditorTool>('select');
  const [selectedComponentId, setSelectedComponentId] = useState<string | null>(null);
  const [selectedWireId, setSelectedWireId] = useState<string | null>(null);
  const [dark, setDark] = useState(true);
  const [learningMode, setLearningMode] = useState(true);
  const [simMode, setSimMode] = useState<'dc' | 'transient'>(initialMode);
  const [transientConfig, setTransientConfig] = useState<TransientConfig>({
    durationSec: initialExp?.transientDurationSec ?? 0.05,
    stepSec: initialExp?.transientStepSec ?? 0.00025,
    method: initialExp?.transientMethod ?? 'trapezoidal',
    useSignalGenerator: false,
  });
  const [psuVoltage, setPsuVoltage] = useState(12);
  const [observations, setObservations] = useState('');
  const [savedListOpen, setSavedListOpen] = useState(false);
  const [savedProjects, setSavedProjects] = useState<CircuitDocument[]>([]);
  const [statusToast, setStatusToast] = useState<string | null>(null);

  const graph = useMemo(() => buildCircuitGraph(components, wires), [components, wires]);

  // Real-time DC solve & initial transient solve when opening a transient experiment
  const [dcResult, setDcResult] = useState<DcSolveResult | null>(() =>
    solveMnaCircuit(initialComps, initialWires)
  );
  const [transientResult, setTransientResult] = useState<TransientSolveResult | null>(() =>
    initialMode === 'transient'
      ? runTransientSimulation(initialComps, initialWires, {
          durationSec: initialExp?.transientDurationSec ?? 0.05,
          stepSec: initialExp?.transientStepSec ?? 0.00025,
          method: initialExp?.transientMethod ?? 'trapezoidal',
        })
      : null
  );

  const flashToast = useCallback((msg: string) => {
    setStatusToast(msg);
    window.setTimeout(() => setStatusToast((cur) => (cur === msg ? null : cur)), 2200);
  }, []);

  const pushHistory = useCallback(() => {
    setPast((p) => [...p.slice(-24), cloneState({ components, wires })]);
    setFuture([]);
  }, [components, wires]);

  const handleRunSimulation = useCallback(() => {
    const g = buildCircuitGraph(components, wires);
    const dc = solveMnaCircuit(components, wires, g);
    setDcResult(dc);
    if (simMode === 'transient') {
      const tr = runTransientSimulation(components, wires, transientConfig);
      setTransientResult(tr);
      flashToast(tr.ok ? 'Transient simulation complete' : 'Simulation stopped — check console');
    } else {
      flashToast(dc.ok ? 'DC MNA simulation solved' : 'Circuit cannot be solved — check console');
    }
  }, [components, wires, simMode, transientConfig, flashToast]);

  const handleLoadStarter = (starter: StarterCircuit) => {
    const cloned = cloneState({ components: starter.components, wires: starter.wires });
    setPast([]);
    setFuture([]);
    setCircuitId(starter.id);
    setCircuitName(starter.name);
    setActiveStarterId(starter.id);
    setComponents(cloned.components);
    setWires(cloned.wires);
    setSelectedComponentId(null);
    setSelectedWireId(null);
    setSimMode(starter.defaultSimMode);
    const nextTrans: TransientConfig = {
      durationSec: starter.defaultTransient?.durationSec ?? 0.05,
      stepSec: starter.defaultTransient?.stepSec ?? 0.00025,
      method: starter.defaultTransient?.method ?? 'trapezoidal',
      useSignalGenerator: false,
    };
    setTransientConfig(nextTrans);
    const dc = solveMnaCircuit(cloned.components, cloned.wires);
    setDcResult(dc);
    setTransientResult(
      starter.defaultSimMode === 'transient'
        ? runTransientSimulation(cloned.components, cloned.wires, nextTrans)
        : null
    );
    flashToast(`Loaded: ${starter.name}`);
  };

  const handleAddComponent = useCallback(
    (type: ComponentType, gx?: number, gy?: number) => {
      pushHistory();
      const def = getComponentDef(type);
      const existingCount = components.filter((c) => c.type === type).length + 1;
      const newComp: CircuitComponentInstance = {
        id: `${type}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
        type,
        label: `${def.prefix}${existingCount}`,
        gx: gx ?? 14 + (components.length % 4) * 2,
        gy: gy ?? 9 + (components.length % 3) * 2,
        rotation: 0,
        params: { ...def.defaultParams },
      };
      setComponents((p) => [...p, newComp]);
      setSelectedComponentId(newComp.id);
      setSelectedWireId(null);
    },
    [components, pushHistory]
  );

  const handleMoveComponent = useCallback((id: string, gx: number, gy: number) => {
    setComponents((p) => p.map((c) => (c.id === id ? { ...c, gx, gy } : c)));
  }, []);

  const handleAddWire = useCallback(
    (from: TerminalRef, to: TerminalRef) => {
      const dup = wires.some(
        (w) =>
          (w.from.componentId === from.componentId &&
            w.from.terminalId === from.terminalId &&
            w.to.componentId === to.componentId &&
            w.to.terminalId === to.terminalId) ||
          (w.from.componentId === to.componentId &&
            w.from.terminalId === to.terminalId &&
            w.to.componentId === from.componentId &&
            w.to.terminalId === from.terminalId)
      );
      if (dup) return;
      pushHistory();
      setWires((p) => [
        ...p,
        { id: `w-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`, from, to },
      ]);
    },
    [wires, pushHistory]
  );

  const handleRotateComponent = useCallback(
    (id: string) => {
      pushHistory();
      setComponents((p) =>
        p.map((c) =>
          c.id === id ? { ...c, rotation: (((c.rotation + 90) % 360) as RotationDeg) } : c
        )
      );
    },
    [pushHistory]
  );

  const handleDeleteSelected = useCallback(() => {
    if (selectedComponentId) {
      pushHistory();
      setComponents((p) => p.filter((c) => c.id !== selectedComponentId));
      setWires((p) =>
        p.filter(
          (w) =>
            w.from.componentId !== selectedComponentId &&
            w.to.componentId !== selectedComponentId
        )
      );
      setSelectedComponentId(null);
    } else if (selectedWireId) {
      pushHistory();
      setWires((p) => p.filter((w) => w.id !== selectedWireId));
      setSelectedWireId(null);
    }
  }, [selectedComponentId, selectedWireId, pushHistory]);

  const handleUndo = useCallback(() => {
    if (past.length === 0) return;
    const prev = past[past.length - 1];
    setPast((p) => p.slice(0, -1));
    setFuture((f) => [cloneState({ components, wires }), ...f]);
    setComponents(prev.components);
    setWires(prev.wires);
  }, [past, components, wires]);

  const handleRedo = useCallback(() => {
    if (future.length === 0) return;
    const next = future[0];
    setFuture((f) => f.slice(1));
    setPast((p) => [...p, cloneState({ components, wires })]);
    setComponents(next.components);
    setWires(next.wires);
  }, [future, components, wires]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        handleUndo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        handleDeleteSelected();
      } else if (e.key.toLowerCase() === 'r' && selectedComponentId) {
        handleRotateComponent(selectedComponentId);
      } else if (e.key.toLowerCase() === 'v') {
        setTool('select');
      } else if (e.key.toLowerCase() === 'w') {
        setTool('wire');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleUndo, handleRedo, handleDeleteSelected, handleRotateComponent, selectedComponentId]);

  const handleSaveLocal = () => {
    const doc: CircuitDocument = {
      id: `circ-${circuitId}-${Date.now().toString(36).slice(-4)}`,
      name: circuitName.trim() || 'Untitled Circuit',
      components,
      wires,
      updatedAt: new Date().toISOString(),
    };
    setSavedProjects(saveCircuitProject(doc));
    flashToast('Saved to local browser storage');
  };

  const handleOpenSaved = () => {
    setSavedProjects(loadSavedCircuits());
    setSavedListOpen((v) => !v);
  };

  const selectedComponent = components.find((c) => c.id === selectedComponentId) ?? null;
  const activeStarter = STARTER_CIRCUITS.find((s) => s.id === activeStarterId) ?? null;

  const toolbarBg = dark
    ? 'bg-[#0A1830] border-white/10 text-white'
    : 'bg-white border-slate-200 text-[#081938]';

  return (
    <div className={`flex flex-col min-h-[calc(100vh-3.5rem)] ${dark ? 'bg-[#040D1E] text-white' : 'bg-slate-50 text-[#081938]'}`}>
      {/* Top EDA Toolbar */}
      <div className={`flex flex-wrap items-center justify-between gap-2 border-b px-3 sm:px-4 py-2 ${toolbarBg}`}>
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <input
            type="text"
            aria-label="Circuit project name"
            value={circuitName}
            onChange={(e) => setCircuitName(e.target.value)}
            className={`w-44 sm:w-56 rounded-lg border px-2.5 py-1 text-xs font-bold focus:outline-none ${
              dark
                ? 'bg-[#040D1E] border-white/15 text-white focus:border-[#38BDF8]'
                : 'bg-slate-50 border-slate-300 text-[#081938] focus:border-[#1D4ED8]'
            }`}
          />

          <select
            aria-label="Load starter circuit"
            value={activeStarterId ?? ''}
            onChange={(e) => {
              const s = STARTER_CIRCUITS.find((item) => item.id === e.target.value);
              if (s) handleLoadStarter(s);
            }}
            className={`rounded-lg border px-2.5 py-1 text-xs font-medium cursor-pointer ${
              dark
                ? 'bg-[#040D1E] border-white/15 text-sky-200'
                : 'bg-white border-slate-300 text-[#081938]'
            }`}
          >
            <option value="" disabled>Starter Circuits…</option>
            {STARTER_CIRCUITS.map((s) => (
              <option key={s.id} value={s.id} className={dark ? 'bg-[#081326]' : 'bg-white'}>
                [{s.category}] {s.name}
              </option>
            ))}
          </select>

          {statusToast && (
            <span className="rounded-full bg-emerald-500/20 border border-emerald-400/35 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-400">
              {statusToast}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={handleRunSimulation}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-500 cursor-pointer"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            <span>Run Simulation</span>
          </button>

          <button
            type="button"
            onClick={handleUndo}
            disabled={past.length === 0}
            title="Undo (Ctrl+Z)"
            aria-label="Undo"
            className="rounded-lg border border-current/15 p-1.5 disabled:opacity-35 hover:bg-sky-500/15 cursor-pointer"
          >
            <Undo2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={future.length === 0}
            title="Redo (Ctrl+Y)"
            aria-label="Redo"
            className="rounded-lg border border-current/15 p-1.5 disabled:opacity-35 hover:bg-sky-500/15 cursor-pointer"
          >
            <Redo2 className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setLearningMode((l) => !l)}
            title="Toggle Learning / Engineering Mode"
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer ${
              learningMode
                ? 'border-[#38BDF8] bg-[#38BDF8]/15 text-[#38BDF8]'
                : 'border-current/15 opacity-75 hover:opacity-100'
            }`}
          >
            {learningMode ? <BookOpen className="h-3.5 w-3.5" /> : <Wrench className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{learningMode ? 'Learning' : 'Engineering'}</span>
          </button>

          <button
            type="button"
            onClick={handleSaveLocal}
            title="Save project locally"
            className="inline-flex items-center gap-1 rounded-lg border border-current/15 px-2.5 py-1.5 text-[11px] font-semibold hover:bg-sky-500/15 cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Save</span>
          </button>
          <button
            type="button"
            onClick={handleOpenSaved}
            title="Load saved project"
            className="inline-flex items-center gap-1 rounded-lg border border-current/15 px-2.5 py-1.5 text-[11px] font-semibold hover:bg-sky-500/15 cursor-pointer"
          >
            <FolderOpen className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Load</span>
          </button>

          <button
            type="button"
            onClick={() =>
              downloadTextFile(
                `${circuitName.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'circuit'}-report.md`,
                buildMarkdownReport(
                  { id: circuitId, name: circuitName, components, wires, updatedAt: new Date().toISOString() },
                  dcResult,
                  transientResult,
                  observations
                )
              )
            }
            title="Download Markdown report"
            className="rounded-lg border border-current/15 p-1.5 hover:bg-sky-500/15 cursor-pointer"
            aria-label="Download Markdown report"
          >
            <Download className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() =>
              openPrintableReport(
                { id: circuitId, name: circuitName, components, wires, updatedAt: new Date().toISOString() },
                dcResult,
                transientResult,
                observations
              )
            }
            title="Print / Save PDF report"
            className="rounded-lg border border-current/15 p-1.5 hover:bg-sky-500/15 cursor-pointer"
            aria-label="Print PDF report"
          >
            <Printer className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setDark((d) => !d)}
            title="Toggle light/dark schematic theme"
            aria-label="Toggle workspace theme"
            className="rounded-lg border border-current/15 p-1.5 hover:bg-sky-500/15 cursor-pointer"
          >
            {dark ? <Sun className="h-3.5 w-3.5 text-amber-300" /> : <Moon className="h-3.5 w-3.5 text-[#081938]" />}
          </button>

          <button
            type="button"
            onClick={() => {
              pushHistory();
              setComponents([]);
              setWires([]);
              setActiveStarterId(null);
              setDcResult(null);
              setTransientResult(null);
              setCircuitName('Custom Circuit');
            }}
            title="Clear schematic"
            aria-label="Clear schematic"
            className="rounded-lg border border-current/15 p-1.5 hover:bg-rose-500/20 hover:text-rose-400 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Simulation Notice Strip */}
      <div className={`flex items-center gap-2 px-4 py-1 text-[11px] border-b ${dark ? 'bg-[#061229] border-white/10 text-sky-200/80' : 'bg-sky-50 border-sky-200 text-[#081938]'}`}>
        <Info className="h-3.5 w-3.5 shrink-0 text-[#38BDF8]" />
        <span>
          <strong>Simulation Notice:</strong> Mathematical solver (DC MNA + Backward Euler transient). Results are simulated for education and are not physical bench measurements.
        </span>
      </div>

      {/* Saved Projects Drawer (if open) */}
      {savedListOpen && (
        <div className={`border-b p-3 ${dark ? 'bg-[#081326] border-white/10' : 'bg-white border-slate-200'}`}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold">Saved Circuits (Local Browser Storage)</span>
            <button type="button" onClick={() => setSavedListOpen(false)} className="text-xs text-[#38BDF8] cursor-pointer">Close</button>
          </div>
          {savedProjects.length === 0 ? (
            <p className="text-xs opacity-70">No saved circuits yet. Click Save to store your schematic locally.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {savedProjects.map((p) => (
                <div key={p.id} className={`inline-flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs ${dark ? 'border-white/15 bg-[#0A1830]' : 'border-slate-200 bg-slate-50'}`}>
                  <button
                    type="button"
                    onClick={() => {
                      setComponents(p.components);
                      setWires(p.wires);
                      setCircuitName(p.name);
                      setCircuitId(p.id);
                      setActiveStarterId(null);
                      setSavedListOpen(false);
                      setDcResult(solveMnaCircuit(p.components, p.wires));
                    }}
                    className="font-semibold hover:text-[#38BDF8] cursor-pointer"
                  >
                    {p.name}
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${p.name}`}
                    onClick={() => setSavedProjects(deleteSavedCircuit(p.id))}
                    className="text-rose-400 hover:text-rose-300 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 3-Column Professional EDA Workspace */}
      <div className="flex flex-1 flex-col lg:flex-row min-h-0">
        <ComponentPalette dark={dark} onAddComponent={(type) => handleAddComponent(type)} />

        <div className="flex flex-1 flex-col min-w-0 min-h-0">
          <CircuitCanvas
            components={components}
            wires={wires}
            graph={graph}
            dcResult={dcResult}
            tool={tool}
            onToolChange={setTool}
            selectedComponentId={selectedComponentId}
            selectedWireId={selectedWireId}
            onSelectComponent={setSelectedComponentId}
            onSelectWire={setSelectedWireId}
            onMoveComponent={handleMoveComponent}
            onDropNewComponent={(type, gx, gy) => handleAddComponent(type, gx, gy)}
            onAddWire={handleAddWire}
            dark={dark}
            learningMode={learningMode}
          />

          <SimulationConsole
            dark={dark}
            graph={graph}
            dcResult={dcResult}
            transientResult={transientResult}
            psuVoltage={psuVoltage}
            onPsuVoltageChange={setPsuVoltage}
            onInjectPsuVoltage={(v) => {
              pushHistory();
              const next = components.map((c) =>
                c.type === 'dc-source' ? { ...c, params: { ...c.params, voltageV: v } } : c
              );
              setComponents(next);
              setDcResult(solveMnaCircuit(next, wires));
              flashToast(`Applied ${v.toFixed(1)} V from DC Power Supply`);
            }}
          />
        </div>

        <PropertiesPanel
          dark={dark}
          learningMode={learningMode}
          selectedComponent={selectedComponent}
          selectedWireId={selectedWireId}
          dcResult={dcResult}
          simMode={simMode}
          onSimModeChange={setSimMode}
          transientConfig={transientConfig}
          onTransientConfigChange={(patch) =>
            setTransientConfig((prev) => ({ ...prev, ...patch }))
          }
          onUpdateComponentParam={(id, key, val) => {
            setComponents((p) =>
              p.map((c) => (c.id === id ? { ...c, params: { ...c.params, [key]: val } } : c))
            );
          }}
          onUpdateComponentLabel={(id, label) => {
            setComponents((p) => p.map((c) => (c.id === id ? { ...c, label } : c)));
          }}
          onRotateComponent={handleRotateComponent}
          onDeleteSelected={handleDeleteSelected}
          activeStarter={activeStarter}
          observations={observations}
          onObservationsChange={setObservations}
        />
      </div>
    </div>
  );
}
