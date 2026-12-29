export type AcademyCategoryId =
  | 'basic-electrical'
  | 'components-devices'
  | 'analog-electronics'
  | 'digital-electronics'
  | 'circuit-analysis'
  | 'measurements-instrumentation'
  | 'signals-systems'
  | 'power-electronics'
  | 'microcontrollers-embedded'
  | 'pcb-practical';

export type AcademyDifficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export interface AcademyCategoryDef {
  id: AcademyCategoryId;
  name: string;
  shortName: string;
  description: string;
}

export interface AcademyWorkedExample {
  problem: string;
  steps: string[];
  answer: string;
}

export interface AcademyKnowledgeCheck {
  question: string;
  options: string[];
  answer: string;
  explanation: string;
}

export interface AcademyLesson {
  slug: string;
  title: string;
  durationMin: number;
  introduction: string;
  explanation: string;
  theory: string;
  definitions: { term: string; meaning: string }[];
  formulas: string[];
  workedExample: AcademyWorkedExample;
  diagramType:
    | 'ohms-loop'
    | 'rc-curve'
    | 'rl-curve'
    | 'divider'
    | 'diode-iv'
    | 'bridge-rect'
    | 'bjt-ce'
    | 'opamp-inv'
    | 'logic-gate'
    | 'fft-spectrum'
    | 'scope-graticule'
    | 'pcb-stackup';
  interactiveHref: string;
  interactiveLabel: string;
  applications: string[];
  commonMistakes: string[];
  summary: string;
  check: AcademyKnowledgeCheck;
}

export interface AcademyChapter {
  title: string;
  lessons: AcademyLesson[];
}

export interface AcademyCourse {
  slug: string;
  code: string;
  title: string;
  category: AcademyCategoryId;
  difficulty: AcademyDifficulty;
  durationMin: number;
  description: string;
  prerequisites: string[];
  objectives: string[];
  relatedExperimentSlugs: string[];
  chapters: AcademyChapter[];
}

export const ACADEMY_CATEGORIES: AcademyCategoryDef[] = [
  {
    id: 'basic-electrical',
    name: 'Basic Electrical Engineering',
    shortName: 'Basic Electrical',
    description: 'Charge, voltage, current, resistance, DC/AC fundamentals, and power.',
  },
  {
    id: 'components-devices',
    name: 'Electronic Components & Devices',
    shortName: 'Components',
    description: 'Resistors, capacitors, inductors, diodes, Zeners, LEDs, and transistors.',
  },
  {
    id: 'analog-electronics',
    name: 'Analog Electronics',
    shortName: 'Analog',
    description: 'Biasing, BJT amplifiers, op-amps, active filters, and oscillators.',
  },
  {
    id: 'digital-electronics',
    name: 'Digital Electronics',
    shortName: 'Digital',
    description: 'Boolean algebra, logic gates, combinational adders, MUX, and flip-flops.',
  },
  {
    id: 'circuit-analysis',
    name: 'Circuit Analysis & Network Theory',
    shortName: 'Network Theory',
    description: 'KVL, KCL, Nodal/MNA analysis, Thevenin/Norton, and transient response.',
  },
  {
    id: 'measurements-instrumentation',
    name: 'Electrical Measurements & Instrumentation',
    shortName: 'Instrumentation',
    description: 'Oscilloscopes, DMMs, function generators, probes, and error analysis.',
  },
  {
    id: 'signals-systems',
    name: 'Signals & Systems',
    shortName: 'Signals',
    description: 'Time vs frequency domain, Fourier harmonics, FFT windowing, and filters.',
  },
  {
    id: 'power-electronics',
    name: 'Power Electronics',
    shortName: 'Power',
    description: 'Rectifiers, linear & switching regulators, buck converters, and protection.',
  },
  {
    id: 'microcontrollers-embedded',
    name: 'Microcontrollers & Embedded Systems',
    shortName: 'Embedded',
    description: 'GPIO, ADC scaling, PWM motor/LED control, and I²C/SPI/UART basics.',
  },
  {
    id: 'pcb-practical',
    name: 'PCB Design & Practical Electronics',
    shortName: 'PCB & Lab',
    description: 'Schematic hygiene, grounding, decoupling, soldering, and bench debug.',
  },
];
