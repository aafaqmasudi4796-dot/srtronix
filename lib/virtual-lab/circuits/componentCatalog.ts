import type {
  CircuitComponentDef,
  ComponentCategory,
  ComponentType,
} from './types';

export const COMPONENT_CATEGORIES: {
  id: ComponentCategory;
  label: string;
}[] = [
  { id: 'passive', label: 'Passive Components' },
  { id: 'semiconductors', label: 'Semiconductors' },
  { id: 'sources', label: 'Power Sources' },
  { id: 'switching', label: 'Switching' },
  { id: 'instruments', label: 'Instruments' },
];

export const COMPONENT_CATALOG: CircuitComponentDef[] = [
  // PASSIVE COMPONENTS
  {
    type: 'resistor',
    name: 'Resistor',
    shortName: 'R',
    category: 'passive',
    prefix: 'R',
    description: 'Linear ohmic resistance opposing current flow (V = I · R).',
    terminals: [
      { id: 'a', label: '1', dx: -2, dy: 0 },
      { id: 'b', label: '2', dx: 2, dy: 0 },
    ],
    defaultParams: { resistanceOhm: 1000 },
    properties: [
      {
        key: 'resistanceOhm',
        label: 'Resistance',
        type: 'number',
        unit: 'Ω',
        min: 0.1,
        max: 10_000_000,
        step: 10,
      },
    ],
  },
  {
    type: 'capacitor',
    name: 'Capacitor',
    shortName: 'C',
    category: 'passive',
    prefix: 'C',
    description: 'Stores electrical energy in an electric field (i = C · dV/dt).',
    terminals: [
      { id: 'a', label: '+', dx: -2, dy: 0 },
      { id: 'b', label: '−', dx: 2, dy: 0 },
    ],
    defaultParams: { capacitanceUf: 10, initialVoltageV: 0 },
    properties: [
      {
        key: 'capacitanceUf',
        label: 'Capacitance',
        type: 'number',
        unit: 'µF',
        min: 0.001,
        max: 100_000,
        step: 1,
      },
      {
        key: 'initialVoltageV',
        label: 'Initial Voltage',
        type: 'number',
        unit: 'V',
        min: -100,
        max: 100,
        step: 0.5,
      },
    ],
  },
  {
    type: 'inductor',
    name: 'Inductor',
    shortName: 'L',
    category: 'passive',
    prefix: 'L',
    description: 'Stores energy in a magnetic field (v = L · dI/dt).',
    terminals: [
      { id: 'a', label: '1', dx: -2, dy: 0 },
      { id: 'b', label: '2', dx: 2, dy: 0 },
    ],
    defaultParams: { inductanceMh: 100, initialCurrentMa: 0 },
    properties: [
      {
        key: 'inductanceMh',
        label: 'Inductance',
        type: 'number',
        unit: 'mH',
        min: 0.01,
        max: 100_000,
        step: 5,
      },
      {
        key: 'initialCurrentMa',
        label: 'Initial Current',
        type: 'number',
        unit: 'mA',
        min: -5000,
        max: 5000,
        step: 5,
      },
    ],
  },
  {
    type: 'potentiometer',
    name: 'Potentiometer',
    shortName: 'POT',
    category: 'passive',
    prefix: 'RV',
    description: 'Three-terminal variable resistor dividing voltage between end lugs.',
    terminals: [
      { id: 'a', label: '1', dx: -2, dy: 0 },
      { id: 'b', label: '3', dx: 2, dy: 0 },
      { id: 'w', label: 'W', dx: 0, dy: -2 },
    ],
    defaultParams: { resistanceOhm: 10000, wiperPct: 50 },
    properties: [
      {
        key: 'resistanceOhm',
        label: 'Total Resistance',
        type: 'number',
        unit: 'Ω',
        min: 10,
        max: 1_000_000,
        step: 100,
      },
      {
        key: 'wiperPct',
        label: 'Wiper Position',
        type: 'number',
        unit: '%',
        min: 1,
        max: 99,
        step: 1,
      },
    ],
  },

  // SEMICONDUCTORS
  {
    type: 'diode',
    name: 'Silicon Diode',
    shortName: 'D',
    category: 'semiconductors',
    prefix: 'D',
    description: 'Unidirectional PN junction diode (Vf ≈ 0.7 V forward).',
    terminals: [
      { id: 'a', label: 'A', dx: -2, dy: 0 },
      { id: 'b', label: 'K', dx: 2, dy: 0 },
    ],
    defaultParams: { forwardDropV: 0.7 },
    properties: [
      {
        key: 'forwardDropV',
        label: 'Forward Voltage (Vf)',
        type: 'number',
        unit: 'V',
        min: 0.2,
        max: 2.0,
        step: 0.05,
      },
    ],
  },
  {
    type: 'led',
    name: 'LED',
    shortName: 'LED',
    category: 'semiconductors',
    prefix: 'LED',
    description: 'Light-emitting diode; glows proportionally to forward current.',
    terminals: [
      { id: 'a', label: 'A', dx: -2, dy: 0 },
      { id: 'b', label: 'K', dx: 2, dy: 0 },
    ],
    defaultParams: { forwardDropV: 2.0, color: 'red' },
    properties: [
      {
        key: 'color',
        label: 'LED Color',
        type: 'select',
        options: [
          { value: 'red', label: 'Red (2.0 V)' },
          { value: 'green', label: 'Green (2.2 V)' },
          { value: 'amber', label: 'Amber (2.1 V)' },
          { value: 'blue', label: 'Blue (3.0 V)' },
        ],
      },
      {
        key: 'forwardDropV',
        label: 'Forward Voltage (Vf)',
        type: 'number',
        unit: 'V',
        min: 1.4,
        max: 3.8,
        step: 0.1,
      },
    ],
  },
  {
    type: 'zener',
    name: 'Zener Diode',
    shortName: 'ZD',
    category: 'semiconductors',
    prefix: 'ZD',
    description: 'Regulates voltage in reverse breakdown at Vz.',
    terminals: [
      { id: 'a', label: 'A', dx: -2, dy: 0 },
      { id: 'b', label: 'K', dx: 2, dy: 0 },
    ],
    defaultParams: { zenerVoltageV: 5.1, forwardDropV: 0.7 },
    properties: [
      {
        key: 'zenerVoltageV',
        label: 'Zener Voltage (Vz)',
        type: 'number',
        unit: 'V',
        min: 1.8,
        max: 36,
        step: 0.1,
      },
      {
        key: 'forwardDropV',
        label: 'Forward Drop (Vf)',
        type: 'number',
        unit: 'V',
        min: 0.5,
        max: 1.2,
        step: 0.05,
      },
    ],
  },
  {
    type: 'npn',
    name: 'NPN Transistor',
    shortName: 'NPN',
    category: 'semiconductors',
    prefix: 'Q',
    description: 'Simplified NPN BJT model (β gain, Vbe ≈ 0.7 V, Vce(sat) ≈ 0.2 V).',
    terminals: [
      { id: 'b', label: 'B', dx: -2, dy: 0 },
      { id: 'c', label: 'C', dx: 1, dy: -2 },
      { id: 'e', label: 'E', dx: 1, dy: 2 },
    ],
    defaultParams: { beta: 100 },
    properties: [
      {
        key: 'beta',
        label: 'Current Gain (β)',
        type: 'number',
        min: 10,
        max: 500,
        step: 10,
      },
    ],
  },
  {
    type: 'pnp',
    name: 'PNP Transistor',
    shortName: 'PNP',
    category: 'semiconductors',
    prefix: 'Q',
    description: 'Simplified PNP BJT model (β gain, Veb ≈ 0.7 V, Vec(sat) ≈ 0.2 V).',
    terminals: [
      { id: 'b', label: 'B', dx: -2, dy: 0 },
      { id: 'e', label: 'E', dx: 1, dy: -2 },
      { id: 'c', label: 'C', dx: 1, dy: 2 },
    ],
    defaultParams: { beta: 100 },
    properties: [
      {
        key: 'beta',
        label: 'Current Gain (β)',
        type: 'number',
        min: 10,
        max: 500,
        step: 10,
      },
    ],
  },

  // POWER SOURCES
  {
    type: 'dc-source',
    name: 'DC Voltage Source',
    shortName: 'VDC',
    category: 'sources',
    prefix: 'V',
    description: 'Ideal constant DC potential source (+ to −).',
    terminals: [
      { id: 'pos', label: '+', dx: 0, dy: -2 },
      { id: 'neg', label: '−', dx: 0, dy: 2 },
    ],
    defaultParams: { voltageV: 12 },
    properties: [
      {
        key: 'voltageV',
        label: 'Voltage',
        type: 'number',
        unit: 'V',
        min: -100,
        max: 100,
        step: 0.5,
      },
    ],
  },
  {
    type: 'ac-source',
    name: 'AC Voltage Source',
    shortName: 'VAC',
    category: 'sources',
    prefix: 'VAC',
    description: 'Time-varying sine/square/triangle/sawtooth source for transient analysis.',
    terminals: [
      { id: 'pos', label: '+', dx: 0, dy: -2 },
      { id: 'neg', label: '−', dx: 0, dy: 2 },
    ],
    defaultParams: {
      amplitudeVp: 10,
      frequencyHz: 50,
      offsetV: 0,
      waveform: 'sine',
    },
    properties: [
      {
        key: 'waveform',
        label: 'Waveform',
        type: 'select',
        options: [
          { value: 'sine', label: 'Sine' },
          { value: 'square', label: 'Square' },
          { value: 'triangle', label: 'Triangle' },
          { value: 'sawtooth', label: 'Sawtooth' },
        ],
      },
      {
        key: 'amplitudeVp',
        label: 'Peak Amplitude',
        type: 'number',
        unit: 'Vp',
        min: 0.1,
        max: 100,
        step: 0.5,
      },
      {
        key: 'frequencyHz',
        label: 'Frequency',
        type: 'number',
        unit: 'Hz',
        min: 1,
        max: 100_000,
        step: 10,
      },
      {
        key: 'offsetV',
        label: 'DC Offset',
        type: 'number',
        unit: 'V',
        min: -50,
        max: 50,
        step: 0.5,
      },
    ],
  },
  {
    type: 'current-source',
    name: 'Current Source',
    shortName: 'IDC',
    category: 'sources',
    prefix: 'I',
    description: 'Ideal independent DC current source flowing from tail (−) to arrow (+).',
    terminals: [
      { id: 'out', label: '+', dx: 0, dy: -2 },
      { id: 'in', label: '−', dx: 0, dy: 2 },
    ],
    defaultParams: { currentMa: 10 },
    properties: [
      {
        key: 'currentMa',
        label: 'Current',
        type: 'number',
        unit: 'mA',
        min: -5000,
        max: 5000,
        step: 1,
      },
    ],
  },
  {
    type: 'ground',
    name: 'Ground (0 V)',
    shortName: 'GND',
    category: 'sources',
    prefix: 'GND',
    description: 'Mandatory 0 V reference node for Modified Nodal Analysis.',
    terminals: [{ id: 'gnd', label: '0', dx: 0, dy: -1 }],
    defaultParams: {},
    properties: [],
  },

  // SWITCHING
  {
    type: 'spst-switch',
    name: 'SPST Switch',
    shortName: 'SW',
    category: 'switching',
    prefix: 'SW',
    description: 'Single-pole single-throw toggle switch (Open / Closed).',
    terminals: [
      { id: 'a', label: '1', dx: -2, dy: 0 },
      { id: 'b', label: '2', dx: 2, dy: 0 },
    ],
    defaultParams: { closed: true },
    properties: [
      { key: 'closed', label: 'Closed', type: 'boolean' },
    ],
  },
  {
    type: 'spdt-switch',
    name: 'SPDT Switch',
    shortName: 'SPDT',
    category: 'switching',
    prefix: 'SW',
    description: 'Single-pole double-throw changeover switch selecting Throw A or B.',
    terminals: [
      { id: 'com', label: 'C', dx: -2, dy: 0 },
      { id: 'a', label: 'A', dx: 2, dy: -1 },
      { id: 'b', label: 'B', dx: 2, dy: 1 },
    ],
    defaultParams: { position: 'a' },
    properties: [
      {
        key: 'position',
        label: 'Active Throw',
        type: 'select',
        options: [
          { value: 'a', label: 'Throw A (Top)' },
          { value: 'b', label: 'Throw B (Bottom)' },
        ],
      },
    ],
  },

  // INSTRUMENTS
  {
    type: 'voltmeter',
    name: 'Voltmeter',
    shortName: 'VM',
    category: 'instruments',
    prefix: 'VM',
    description: 'High-impedance (1 GΩ) voltage sense probe across two nodes.',
    terminals: [
      { id: 'pos', label: '+', dx: -2, dy: 0 },
      { id: 'neg', label: '−', dx: 2, dy: 0 },
    ],
    defaultParams: {},
    properties: [],
  },
  {
    type: 'ammeter',
    name: 'Ammeter',
    shortName: 'AM',
    category: 'instruments',
    prefix: 'AM',
    description: 'Ideal zero-volt series current sense meter.',
    terminals: [
      { id: 'pos', label: '+', dx: -2, dy: 0 },
      { id: 'neg', label: '−', dx: 2, dy: 0 },
    ],
    defaultParams: {},
    properties: [],
  },
  {
    type: 'oscilloscope-probe',
    name: 'Oscilloscope Probe',
    shortName: 'OSC',
    category: 'instruments',
    prefix: 'P',
    description: 'Single-ended voltage probe relative to GND; feeds transient plot & FFT.',
    terminals: [{ id: 'tip', label: 'TIP', dx: 0, dy: 1 }],
    defaultParams: { channel: 'CH1' },
    properties: [
      {
        key: 'channel',
        label: 'Channel Tag',
        type: 'select',
        options: [
          { value: 'CH1', label: 'CH1 (Cyan)' },
          { value: 'CH2', label: 'CH2 (Green)' },
        ],
      },
    ],
  },
];

export const COMPONENT_MAP: Record<ComponentType, CircuitComponentDef> =
  COMPONENT_CATALOG.reduce((acc, def) => {
    acc[def.type] = def;
    return acc;
  }, {} as Record<ComponentType, CircuitComponentDef>);

export function getComponentDef(type: ComponentType): CircuitComponentDef {
  return COMPONENT_MAP[type];
}
