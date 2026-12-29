import type {
  CircuitComponentInstance,
  IntegrationMethod,
  WireConnection,
} from '@/lib/virtual-lab/circuits/types';
import type { InstrumentTab } from '@/lib/virtual-lab/signalEngine';

export type ExperimentCategory =
  | 'DC Circuit Laws'
  | 'Transient Analysis'
  | 'Semiconductors'
  | 'Transistors'
  | 'AC & Frequency';

export type ExperimentDifficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export interface ExperimentQuizQuestion {
  id: string;
  type: 'mcq' | 'numerical';
  prompt: string;
  options?: string[];
  correctAnswer: string;
  numericAnswer?: number;
  tolerancePct?: number;
  unit?: string;
  explanation: string;
}

export interface ExperimentEditableParam {
  componentId: string;
  paramKey: string;
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
}

export interface ExperimentTheoryRow {
  label: string;
  simulated: number;
  theoretical: number;
  unit: string;
  formulaNote: string;
}

export interface LabExperimentDef {
  id: string;
  number: string; // e.g., 'EXP-01'
  slug: string;
  title: string;
  category: ExperimentCategory;
  difficulty: ExperimentDifficulty;
  durationMin: number;
  instruments: InstrumentTab[];
  requiredComponents: string[];
  objectives: string[];
  introduction: string;
  theory: string;
  componentSpecs: { label: string; spec: string }[];
  formulas: string[];
  procedure: string[];
  commonMistakes: string[];
  hints: string[];
  conclusion: string;
  applications: string[];
  simMode: 'dc' | 'transient';
  transientDurationSec?: number;
  transientStepSec?: number;
  transientMethod?: IntegrationMethod;
  /** Optional probe node component id:terminalId to plot during transient */
  probeTerminal?: { componentId: string; terminalId: string; label: string };
  editableParams: ExperimentEditableParam[];
  components: CircuitComponentInstance[];
  wires: WireConnection[];
  quiz: ExperimentQuizQuestion[];
  /** Product IDs from data/products.ts */
  recommendedProductIds: string[];
}

export interface ExperimentProgressEntry {
  slug: string;
  startedAt: string;
  completedAt?: string;
  quizScore?: number;
  quizTotal?: number;
  observations?: string;
  lastVisitedAt: string;
}

export interface ExperimentProgressStore {
  studentName: string;
  lastVisitedSlug?: string;
  entries: Record<string, ExperimentProgressEntry>;
}
