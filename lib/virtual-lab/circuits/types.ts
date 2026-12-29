import type { WaveformType } from '@/lib/virtual-lab/signalEngine';

export type ComponentCategory =
  | 'passive'
  | 'semiconductors'
  | 'sources'
  | 'switching'
  | 'instruments';

export type ComponentType =
  | 'resistor'
  | 'capacitor'
  | 'inductor'
  | 'potentiometer'
  | 'diode'
  | 'led'
  | 'zener'
  | 'npn'
  | 'pnp'
  | 'dc-source'
  | 'ac-source'
  | 'ground'
  | 'current-source'
  | 'spst-switch'
  | 'spdt-switch'
  | 'voltmeter'
  | 'ammeter'
  | 'oscilloscope-probe';

export type RotationDeg = 0 | 90 | 180 | 270;

export interface TerminalDef {
  id: string;
  label: string;
  /** Offset in grid units (1 grid unit = GRID_SIZE px) relative to component center */
  dx: number;
  dy: number;
}

export interface PropertyFieldDef {
  key: string;
  label: string;
  type: 'number' | 'select' | 'boolean';
  unit?: string;
  min?: number;
  max?: number;
  step?: number;
  options?: { value: string; label: string }[];
}

export interface CircuitComponentDef {
  type: ComponentType;
  name: string;
  shortName: string;
  category: ComponentCategory;
  prefix: string;
  description: string;
  terminals: TerminalDef[];
  defaultParams: Record<string, number | string | boolean>;
  properties: PropertyFieldDef[];
}

export interface CircuitComponentInstance {
  id: string;
  type: ComponentType;
  label: string;
  /** Center position in grid units */
  gx: number;
  gy: number;
  rotation: RotationDeg;
  params: Record<string, number | string | boolean>;
}

export interface TerminalRef {
  componentId: string;
  terminalId: string;
}

export interface WireConnection {
  id: string;
  from: TerminalRef;
  to: TerminalRef;
}

export interface CircuitDocument {
  id: string;
  name: string;
  description?: string;
  components: CircuitComponentInstance[];
  wires: WireConnection[];
  updatedAt: string;
}

export interface DiagnosticMessage {
  severity: 'error' | 'warning' | 'info';
  code: string;
  message: string;
  suggestion?: string;
  componentId?: string;
}

export interface CircuitGraph {
  /** Maps "componentId:terminalId" -> integer node ID (0 = ground) */
  terminalToNode: Map<string, number>;
  /** All unique node IDs present */
  nodeIds: number[];
  /** Node IDs with at least 1 connected component terminal */
  hasGround: boolean;
  /** Human-readable node label (e.g., "GND", "N1", "N2") */
  nodeLabels: Map<number, string>;
  /** Diagnostics detected purely from topology */
  diagnostics: DiagnosticMessage[];
  /** Representative grid coords for each node (for probe markers) */
  nodeCoords: Map<number, { gx: number; gy: number }>;
}

export interface ComponentResult {
  componentId: string;
  label: string;
  type: ComponentType;
  voltageDropV: number;
  currentA: number;
  powerW: number;
  stateLabel?: string;
}

export interface DcSolveResult {
  ok: boolean;
  status: 'solved' | 'singular' | 'no-ground' | 'empty' | 'invalid';
  nodeVoltages: Record<number, number>;
  branchResults: Record<string, ComponentResult>;
  totalSourcePowerW: number;
  totalDissipatedPowerW: number;
  kclMaxErrorA: number;
  iterations: number;
  matrixSize: number;
  diagnostics: DiagnosticMessage[];
}

export type IntegrationMethod = 'backward-euler' | 'trapezoidal';

export interface TransientConfig {
  durationSec: number;
  stepSec: number;
  method: IntegrationMethod;
  /** Optional override to inject Phase 1 Signal Generator waveform into AC sources */
  useSignalGenerator?: boolean;
  genWaveform?: WaveformType;
  genFrequencyHz?: number;
  genAmplitudeVp?: number;
  genOffsetV?: number;
  genDutyCycle?: number;
}

export interface TransientSample {
  t: number;
  nodeVoltages: Record<number, number>;
  componentCurrents: Record<string, number>;
}

export interface TransientSolveResult {
  ok: boolean;
  status: 'solved' | 'singular' | 'no-ground' | 'empty' | 'invalid';
  method: IntegrationMethod;
  dtSec: number;
  durationSec: number;
  samples: TransientSample[];
  nodeLabels: Record<number, string>;
  diagnostics: DiagnosticMessage[];
}

export interface StarterCircuit {
  id: string;
  name: string;
  category: 'DC Fundamentals' | 'Dividers & Loads' | 'Transient' | 'Semiconductors';
  difficulty: 'Beginner' | 'Intermediate';
  description: string;
  formulas: string[];
  guidedSteps: string[];
  expectedSummary: string;
  defaultSimMode: 'dc' | 'transient';
  defaultTransient?: Partial<TransientConfig>;
  components: CircuitComponentInstance[];
  wires: WireConnection[];
}

export const GRID_SIZE = 24;
