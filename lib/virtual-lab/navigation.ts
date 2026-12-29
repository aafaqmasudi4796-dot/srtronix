import type { InstrumentTab, WaveformType } from '@/lib/virtual-lab/signalEngine';

export type LabIconKey = 'activity' | 'waves' | 'radio' | 'gauge' | 'zap';

export interface LabInstrumentNavItem {
  id: string;
  name: string;
  code: string;
  description: string;
  icon: LabIconKey;
  implemented: boolean;
  instrumentTab?: InstrumentTab;
  href?: string;
}

export interface LabNavLink {
  id: 'dashboard' | 'instruments' | 'circuits' | 'digital' | 'experiments' | 'academy' | 'quizzes';
  label: string;
  href: string;
  hasDropdown?: boolean;
}

export interface LabExperiment {
  id: string;
  title: string;
  category: 'Time-Domain Analysis' | 'Signal Generation' | 'Frequency & Harmonics';
  difficulty: 'Beginner' | 'Intermediate';
  duration: string;
  objective: string;
  steps: string[];
  launchHref: string;
  instrumentLabel: string;
}

export interface LabProject {
  id: string;
  title: string;
  summary: string;
  concepts: string[];
  targetInstrument: InstrumentTab;
  launchHref: string;
  instrumentLabel: string;
  waveform: WaveformType;
  frequencyHz: number;
  amplitudeVp: number;
}

export interface LabGuide {
  id: string;
  type: 'Tutorial' | 'Practical Guide';
  title: string;
  summary: string;
  bullets: string[];
  launchHref: string;
  launchLabel: string;
}

export const LAB_NAV_LINKS: LabNavLink[] = [
  { id: 'dashboard', label: 'Dashboard', href: '/virtual-lab' },
  { id: 'instruments', label: 'Instruments', href: '/virtual-lab?instrument=oscilloscope', hasDropdown: true },
  { id: 'circuits', label: 'Circuits', href: '/virtual-lab/circuits' },
  { id: 'digital', label: 'Digital', href: '/virtual-lab/digital' },
  { id: 'experiments', label: 'Experiments', href: '/virtual-lab/experiments' },
  { id: 'academy', label: 'Academy', href: '/virtual-lab/academy' },
  { id: 'quizzes', label: 'Quizzes', href: '/virtual-lab/quizzes' },
];

export const LAB_INSTRUMENTS: LabInstrumentNavItem[] = [
  {
    id: 'oscilloscope',
    name: 'Oscilloscope',
    code: 'SRT-DSO',
    description: 'Live time-domain waveform display with trigger, Auto Set, and measurements.',
    icon: 'activity',
    implemented: true,
    instrumentTab: 'oscilloscope',
    href: '/virtual-lab?instrument=oscilloscope',
  },
  {
    id: 'generator',
    name: 'Function Generator',
    code: 'SRT-SG',
    description: 'Simulated DDS source for Sine, Square, and Triangle waves with DC offset.',
    icon: 'waves',
    implemented: true,
    instrumentTab: 'generator',
    href: '/virtual-lab?instrument=generator',
  },
  {
    id: 'spectrum',
    name: 'Spectrum Analyser',
    code: 'SRT-SA',
    description: 'Simulated frequency-domain display showing harmonics, span, and peak markers.',
    icon: 'radio',
    implemented: true,
    instrumentTab: 'spectrum',
    href: '/virtual-lab?instrument=spectrum',
  },
  {
    id: 'multimeter',
    name: 'Digital Multimeter',
    code: 'SRT-DMM',
    description: 'DC/AC True-RMS voltage, DC current, resistance, continuity & diode check.',
    icon: 'gauge',
    implemented: true,
    instrumentTab: 'multimeter',
    href: '/virtual-lab?instrument=multimeter',
  },
  {
    id: 'power-supply',
    name: 'DC Power Supply',
    code: 'SRT-PSU',
    description: 'Programmable 0–30 V / 0–5 A bench DC output with live CV/CC limiting.',
    icon: 'zap',
    implemented: true,
    instrumentTab: 'power-supply',
    href: '/virtual-lab?instrument=power-supply',
  },
];

export const LAB_EXPERIMENTS: LabExperiment[] = [
  {
    id: 'exp-period-frequency',
    title: 'Measuring Period & Frequency',
    category: 'Time-Domain Analysis',
    difficulty: 'Beginner',
    duration: '5 min',
    objective: 'Verify the inverse relationship between frequency (f) and period (T = 1/f) on the oscilloscope graticule.',
    steps: [
      'Launch the 1 kHz Sine wave on the Virtual Oscilloscope.',
      'Count horizontal divisions for one full cycle and multiply by Time/div.',
      'Adjust Frequency to 2 kHz and press Auto Set to observe the halved period.',
    ],
    launchHref: '/virtual-lab?instrument=oscilloscope&wave=sine&freq=1000&amp=2.5',
    instrumentLabel: 'Oscilloscope · 1 kHz Sine',
  },
  {
    id: 'exp-amplitude-vpp',
    title: 'Peak, Peak-to-Peak & RMS Voltage',
    category: 'Time-Domain Analysis',
    difficulty: 'Beginner',
    duration: '5 min',
    objective: 'Compare Vp, Vpp, and Vrms across Sine, Square, and Triangle waveforms of equal peak voltage.',
    steps: [
      'Open the 500 Hz Square wave at 3.0 Vp.',
      'Compare Vrms readout (3.00 V) against a Sine wave at 3.0 Vp (2.12 V).',
      'Adjust Volts/div to observe vertical scaling without changing signal amplitude.',
    ],
    launchHref: '/virtual-lab?instrument=oscilloscope&wave=square&freq=500&amp=3',
    instrumentLabel: 'Oscilloscope · 500 Hz Square',
  },
  {
    id: 'exp-dc-offset',
    title: 'DC Offset & Signal Biasing',
    category: 'Signal Generation',
    difficulty: 'Beginner',
    duration: '6 min',
    objective: 'Observe how adding a DC offset shifts an AC waveform above or below the 0 V reference line.',
    steps: [
      'Start the Function Generator at 1 kHz, 4 Vpp with +2.5 V DC offset.',
      'Inspect how the waveform shifts relative to the dashed 0 V baseline.',
      'Click Inspect on Oscilloscope to verify the offset and total RMS reading.',
    ],
    launchHref: '/virtual-lab?instrument=generator&wave=sine&freq=1000&amp=4&offset=2.5',
    instrumentLabel: 'Function Generator · +2.5 V Offset',
  },
  {
    id: 'exp-dds-triangle',
    title: 'Linear Ramp & Triangle Source Test',
    category: 'Signal Generation',
    difficulty: 'Intermediate',
    duration: '7 min',
    objective: 'Generate a clean triangle stimulus and route it simultaneously to time- and frequency-domain views.',
    steps: [
      'Configure a 2 kHz Triangle wave at 6 Vpp on the Function Generator.',
      'Click Stop and confirm the output drops to 0 V standby.',
      'Restart output and route the signal to both Oscilloscope and Spectrum Analyser.',
    ],
    launchHref: '/virtual-lab?instrument=generator&wave=triangle&freq=2000&amp=6&offset=0',
    instrumentLabel: 'Function Generator · 2 kHz Triangle',
  },
  {
    id: 'exp-square-harmonics',
    title: 'Square-Wave Odd Harmonic Series',
    category: 'Frequency & Harmonics',
    difficulty: 'Intermediate',
    duration: '8 min',
    objective: 'Identify odd harmonics (f₀, 3f₀, 5f₀, 7f₀) of a square wave and measure their simulated dB roll-off.',
    steps: [
      'Launch the Spectrum Analyser synced to a 1 kHz Square wave.',
      'Verify M1 peak marker rests on the fundamental f₀ near 1 kHz.',
      'Compare 3f₀ (~9.5 dB lower) and 5f₀ (~14 dB lower) in the peak table.',
    ],
    launchHref: '/virtual-lab?instrument=spectrum&wave=square&freq=1000&amp=5',
    instrumentLabel: 'Spectrum Analyser · Square Harmonics',
  },
  {
    id: 'exp-sawtooth-spectrum',
    title: 'Sawtooth Full Harmonic Spectrum',
    category: 'Frequency & Harmonics',
    difficulty: 'Intermediate',
    duration: '8 min',
    objective: 'Contrast the even + odd harmonic spectrum of a sawtooth wave against a pure sine wave.',
    steps: [
      'Inspect the Sawtooth waveform first on the Oscilloscope.',
      'Switch to the Spectrum Analyser to view 2f₀, 3f₀, 4f₀, and 5f₀ peaks.',
      'Widen Span and press Peak → Center to examine peak tracking.',
    ],
    launchHref: '/virtual-lab?instrument=oscilloscope&wave=sawtooth&freq=1000&amp=2.5',
    instrumentLabel: 'Oscilloscope · 1 kHz Sawtooth',
  },
];

export const LAB_PROJECTS: LabProject[] = [
  {
    id: 'proj-harmonic-fingerprint',
    title: 'Waveform Harmonic Fingerprinting',
    summary:
      'Generate Sine, Square, and Triangle waves at 1 kHz, record peak harmonic levels in dBm, and explain why sharp edges create high-frequency energy.',
    concepts: ['Fourier Series', 'Odd Harmonics', 'Time vs Frequency Domain'],
    targetInstrument: 'spectrum',
    launchHref: '/virtual-lab?instrument=spectrum&wave=square&freq=1000&amp=5',
    instrumentLabel: 'Open in Spectrum Analyser',
    waveform: 'square',
    frequencyHz: 1000,
    amplitudeVp: 2.5,
  },
  {
    id: 'proj-sensor-bias',
    title: 'Biased Sensor Output Simulation',
    summary:
      'Emulate an analog sensor riding on a +2.0 V DC rail using the Function Generator and measure its peak-to-peak excursion and RMS level on the Oscilloscope.',
    concepts: ['DC Offset', 'True RMS', 'Auto Set Scaling'],
    targetInstrument: 'generator',
    launchHref: '/virtual-lab?instrument=generator&wave=sine&freq=500&amp=3&offset=2',
    instrumentLabel: 'Open in Function Generator',
    waveform: 'sine',
    frequencyHz: 500,
    amplitudeVp: 1.5,
  },
  {
    id: 'proj-clock-verification',
    title: 'Digital Clock Timing Check',
    summary:
      'Inspect a 10 kHz square clock signal on the Oscilloscope, tune Time/div so 2–3 cycles fill the graticule, and verify the 100 µs period readout.',
    concepts: ['Clock Period', 'Timebase Selection', 'Square Wave Edges'],
    targetInstrument: 'oscilloscope',
    launchHref: '/virtual-lab?instrument=oscilloscope&wave=square&freq=10000&amp=2.5',
    instrumentLabel: 'Open in Oscilloscope',
    waveform: 'square',
    frequencyHz: 10000,
    amplitudeVp: 2.5,
  },
];

export const LAB_GUIDES: LabGuide[] = [
  {
    id: 'guide-scope-graticule',
    type: 'Practical Guide',
    title: 'Reading a 10×8 Oscilloscope Graticule',
    summary: 'Translate vertical and horizontal divisions directly into Volts and Time without relying solely on auto readouts.',
    bullets: [
      'Total displayed time = 10 × (Time/div).',
      'Full vertical span = 8 × (Volts/div) centered around GND (0 V).',
      'Use Auto Set first, then fine-tune Time/div to inspect 2–3 repeating cycles.',
    ],
    launchHref: '/virtual-lab?instrument=oscilloscope',
    launchLabel: 'Try on Oscilloscope',
  },
  {
    id: 'guide-gen-to-scope',
    type: 'Tutorial',
    title: 'Bench Workflow: Generator → Oscilloscope → Spectrum',
    summary: 'Practice the standard hardware verification loop by sourcing a known waveform and inspecting it in both domains.',
    bullets: [
      'Choose waveform, frequency, amplitude (Vpp), and DC offset in Function Generator.',
      'Use "Inspect on Oscilloscope" to automatically scale and capture the output.',
      'Use "View Harmonics in Spectrum" to inspect frequency components (30 dB sim. attenuation).',
    ],
    launchHref: '/virtual-lab?instrument=generator',
    launchLabel: 'Start with Function Generator',
  },
  {
    id: 'guide-spectrum-peaks',
    type: 'Practical Guide',
    title: 'Setting Centre Frequency & Span',
    summary: 'Avoid missing harmonics by matching your frequency window to the fundamental signal frequency.',
    bullets: [
      'Start Frequency = Centre Frequency − (Span / 2).',
      'Use Peak Hold to compare transient or drifting peaks over sweeps.',
      'Press Peak → Center to quickly frame the strongest detected signal.',
    ],
    launchHref: '/virtual-lab?instrument=spectrum',
    launchLabel: 'Open Spectrum Analyser',
  },
];
