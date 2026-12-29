export type QuizTopicId =
  | 'all'
  | 'dc-laws'
  | 'transients'
  | 'semiconductors'
  | 'digital'
  | 'instrumentation'
  | 'signals';

export interface BankQuestion {
  id: string;
  topic: Exclude<QuizTopicId, 'all'>;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  type: 'mcq' | 'numerical';
  prompt: string;
  options?: string[];
  correctAnswer: string;
  numericAnswer?: number;
  tolerancePct?: number;
  unit?: string;
  explanation: string;
}

export const QUIZ_TOPICS: { id: QuizTopicId; label: string }[] = [
  { id: 'all', label: 'All Topics' },
  { id: 'dc-laws', label: 'DC Laws & Networks' },
  { id: 'transients', label: 'RC / RL Transients' },
  { id: 'semiconductors', label: 'Diodes & BJTs' },
  { id: 'digital', label: 'Digital Logic' },
  { id: 'instrumentation', label: 'Instrumentation' },
  { id: 'signals', label: 'Signals & FFT' },
];

export const QUESTION_BANK: BankQuestion[] = [
  {
    id: 'qb-1',
    topic: 'dc-laws',
    difficulty: 'Beginner',
    type: 'numerical',
    prompt: 'A 15 V DC source drives a 300 Ω resistor. What is the current in mA?',
    correctAnswer: '50',
    numericAnswer: 50,
    tolerancePct: 2,
    unit: 'mA',
    explanation: 'I = V / R = 15 / 300 = 0.05 A = 50 mA.',
  },
  {
    id: 'qb-2',
    topic: 'dc-laws',
    difficulty: 'Beginner',
    type: 'numerical',
    prompt: 'Calculate equivalent resistance (Ω) of 600 Ω and 300 Ω resistors in parallel.',
    correctAnswer: '200',
    numericAnswer: 200,
    tolerancePct: 1,
    unit: 'Ω',
    explanation: 'Req = (600 × 300) / (600 + 300) = 180000 / 900 = 200 Ω.',
  },
  {
    id: 'qb-3',
    topic: 'dc-laws',
    difficulty: 'Intermediate',
    type: 'numerical',
    prompt: 'A voltage divider has Vin = 12 V, R1 = 2 kΩ (top), R2 = 1 kΩ (bottom). What is Vout (V)?',
    correctAnswer: '4',
    numericAnswer: 4,
    tolerancePct: 1,
    unit: 'V',
    explanation: 'Vout = 12 × 1 / (2 + 1) = 4.0 V.',
  },
  {
    id: 'qb-4',
    topic: 'dc-laws',
    difficulty: 'Intermediate',
    type: 'mcq',
    prompt: 'Which law expresses conservation of electric charge at a circuit node?',
    options: ["Ohm's Law", "Kirchhoff's Current Law", "Kirchhoff's Voltage Law", "Faraday's Law"],
    correctAnswer: "Kirchhoff's Current Law",
    explanation: 'KCL states that total current entering any node equals total current leaving.',
  },
  {
    id: 'qb-5',
    topic: 'transients',
    difficulty: 'Beginner',
    type: 'numerical',
    prompt: 'Find the RC time constant τ (ms) for R = 2.2 kΩ and C = 10 µF.',
    correctAnswer: '22',
    numericAnswer: 22,
    tolerancePct: 1,
    unit: 'ms',
    explanation: 'τ = 2200 × 10×10⁻⁶ = 0.022 s = 22 ms.',
  },
  {
    id: 'qb-6',
    topic: 'transients',
    difficulty: 'Intermediate',
    type: 'numerical',
    prompt: 'Find the RL time constant τ (ms) for R = 50 Ω and L = 200 mH.',
    correctAnswer: '4',
    numericAnswer: 4,
    tolerancePct: 1,
    unit: 'ms',
    explanation: 'τ = L / R = 0.2 H / 50 Ω = 0.004 s = 4 ms.',
  },
  {
    id: 'qb-7',
    topic: 'transients',
    difficulty: 'Advanced',
    type: 'mcq',
    prompt: 'Which numerical integration method offers O(dt²) accuracy on smooth RC/RL transients?',
    options: ['Forward Euler', 'Backward Euler', 'Trapezoidal Rule', 'Zero-order hold'],
    correctAnswer: 'Trapezoidal Rule',
    explanation: 'Trapezoidal Rule averages endpoint derivatives, achieving 2nd-order A-stable accuracy.',
  },
  {
    id: 'qb-8',
    topic: 'semiconductors',
    difficulty: 'Beginner',
    type: 'numerical',
    prompt: 'An LED with Vf = 2.0 V runs on 5 V with a 150 Ω resistor. What is LED current (mA)?',
    correctAnswer: '20',
    numericAnswer: 20,
    tolerancePct: 3,
    unit: 'mA',
    explanation: 'I = (5 − 2) / 150 = 0.02 A = 20 mA.',
  },
  {
    id: 'qb-9',
    topic: 'semiconductors',
    difficulty: 'Intermediate',
    type: 'numerical',
    prompt: 'A 10 Vp 50 Hz sine feeds a 4-diode silicon bridge (Vf = 0.7 V each). What is peak output (V)?',
    correctAnswer: '8.6',
    numericAnswer: 8.6,
    tolerancePct: 2,
    unit: 'V',
    explanation: 'Two diodes conduct in series each half-cycle: 10 − 2(0.7) = 8.6 V.',
  },
  {
    id: 'qb-10',
    topic: 'semiconductors',
    difficulty: 'Intermediate',
    type: 'mcq',
    prompt: 'What is the ripple frequency of a 60 Hz full-wave bridge rectifier?',
    options: ['30 Hz', '60 Hz', '120 Hz', '240 Hz'],
    correctAnswer: '120 Hz',
    explanation: 'Full-wave rectification folds negative pulses positive: f_ripple = 2 × 60 = 120 Hz.',
  },
  {
    id: 'qb-11',
    topic: 'digital',
    difficulty: 'Beginner',
    type: 'mcq',
    prompt: 'Which pair are universal logic gates?',
    options: ['AND & OR', 'XOR & XNOR', 'NAND & NOR', 'NOT & AND'],
    correctAnswer: 'NAND & NOR',
    explanation: 'Every Boolean expression can be realized solely with NANDs or solely with NORs.',
  },
  {
    id: 'qb-12',
    topic: 'digital',
    difficulty: 'Intermediate',
    type: 'mcq',
    prompt: 'According to De Morgan’s law, ¬(A · B) equals:',
    options: ['¬A · ¬B', '¬A + ¬B', 'A + B', 'A ⊕ B'],
    correctAnswer: '¬A + ¬B',
    explanation: 'Invert both inputs and swap AND to OR.',
  },
  {
    id: 'qb-13',
    topic: 'instrumentation',
    difficulty: 'Beginner',
    type: 'numerical',
    prompt: 'One full cycle spans 5 divisions at 200 µs/div. What is the frequency in kHz?',
    correctAnswer: '1',
    numericAnswer: 1,
    tolerancePct: 2,
    unit: 'kHz',
    explanation: 'T = 5 × 200 µs = 1 ms → f = 1 / 0.001 = 1 kHz.',
  },
  {
    id: 'qb-14',
    topic: 'instrumentation',
    difficulty: 'Intermediate',
    type: 'mcq',
    prompt: 'A 12 V / 1 A bench supply powers a 6 Ω load. What mode does it enter?',
    options: ['CV at 12 V', 'CC at 1 A (6 V out)', 'Open circuit', 'AC mode'],
    correctAnswer: 'CC at 1 A (6 V out)',
    explanation: 'Ideal demand is 2 A > 1 A limit, so it clamps to 1 A and outputs 1 × 6 = 6 V.',
  },
  {
    id: 'qb-15',
    topic: 'signals',
    difficulty: 'Intermediate',
    type: 'numerical',
    prompt: 'An RC low-pass filter has R = 1 kΩ, C = 0.159 µF. Approximate −3 dB cutoff fc (Hz)?',
    correctAnswer: '1001',
    numericAnswer: 1001,
    tolerancePct: 3,
    unit: 'Hz',
    explanation: 'fc = 1 / (2π × 1000 × 0.159×10⁻⁶) ≈ 1001 Hz.',
  },
  {
    id: 'qb-16',
    topic: 'signals',
    difficulty: 'Advanced',
    type: 'mcq',
    prompt: 'Which FFT window strongly suppresses sidelobes when analyzing non-integer cycle captures?',
    options: ['Rectangular', 'Hann / Blackman', 'Step', 'Identity'],
    correctAnswer: 'Hann / Blackman',
    explanation: 'Smooth tapering reduces boundary discontinuities and spectral leakage.',
  },
];
