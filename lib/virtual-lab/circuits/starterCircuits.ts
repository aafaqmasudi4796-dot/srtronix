import type { StarterCircuit } from './types';

export const STARTER_CIRCUITS: StarterCircuit[] = [
  // 1. Basic DC Circuit
  {
    id: 'basic-dc',
    name: 'Basic DC Circuit',
    category: 'DC Fundamentals',
    difficulty: 'Beginner',
    description: 'Single 10 V DC voltage source driving a 1 kΩ resistor with ground reference.',
    formulas: ['I = V / R', 'P = V × I'],
    guidedSteps: [
      'Click Run Simulation to solve the circuit using Modified Nodal Analysis.',
      'Check the node voltage across R1 (should equal +10.0 V).',
      'Verify loop current I = 10 V / 1 kΩ = 10.0 mA and power P = 100 mW.',
    ],
    expectedSummary: '10.0 V across R1 · 10.0 mA loop current · 100 mW dissipated.',
    defaultSimMode: 'dc',
    components: [
      { id: 'v1', type: 'dc-source', label: 'V1', gx: 10, gy: 10, rotation: 0, params: { voltageV: 10 } },
      { id: 'r1', type: 'resistor', label: 'R1', gx: 18, gy: 10, rotation: 90, params: { resistanceOhm: 1000 } },
      { id: 'gnd1', type: 'ground', label: 'GND', gx: 10, gy: 15, rotation: 0, params: {} },
    ],
    wires: [
      { id: 'w1', from: { componentId: 'v1', terminalId: 'pos' }, to: { componentId: 'r1', terminalId: 'a' } },
      { id: 'w2', from: { componentId: 'r1', terminalId: 'b' }, to: { componentId: 'v1', terminalId: 'neg' } },
      { id: 'w3', from: { componentId: 'v1', terminalId: 'neg' }, to: { componentId: 'gnd1', terminalId: 'gnd' } },
    ],
  },

  // 2. Ohm's Law
  {
    id: 'ohms-law',
    name: "Ohm's Law Verification",
    category: 'DC Fundamentals',
    difficulty: 'Beginner',
    description: '12 V DC supply, series ammeter, 240 Ω load resistor, and parallel voltmeter.',
    formulas: ['V = I × R', 'I = 12 V / 240 Ω = 50 mA'],
    guidedSteps: [
      'Inspect Ammeter AM1 to read the exact series current (50.0 mA).',
      'Inspect Voltmeter VM1 to verify 12.0 V across R1.',
      'Double R1 to 480 Ω and re-run to confirm current halves to 25.0 mA.',
    ],
    expectedSummary: '50.0 mA through AM1 · 12.0 V on VM1 · 600 mW power.',
    defaultSimMode: 'dc',
    components: [
      { id: 'v1', type: 'dc-source', label: 'V1', gx: 8, gy: 10, rotation: 0, params: { voltageV: 12 } },
      { id: 'am1', type: 'ammeter', label: 'AM1', gx: 14, gy: 6, rotation: 0, params: {} },
      { id: 'r1', type: 'resistor', label: 'R1', gx: 19, gy: 10, rotation: 90, params: { resistanceOhm: 240 } },
      { id: 'vm1', type: 'voltmeter', label: 'VM1', gx: 24, gy: 10, rotation: 90, params: {} },
      { id: 'gnd1', type: 'ground', label: 'GND', gx: 8, gy: 15, rotation: 0, params: {} },
    ],
    wires: [
      { id: 'w1', from: { componentId: 'v1', terminalId: 'pos' }, to: { componentId: 'am1', terminalId: 'pos' } },
      { id: 'w2', from: { componentId: 'am1', terminalId: 'neg' }, to: { componentId: 'r1', terminalId: 'a' } },
      { id: 'w3', from: { componentId: 'r1', terminalId: 'b' }, to: { componentId: 'v1', terminalId: 'neg' } },
      { id: 'w4', from: { componentId: 'v1', terminalId: 'neg' }, to: { componentId: 'gnd1', terminalId: 'gnd' } },
      { id: 'w5', from: { componentId: 'r1', terminalId: 'a' }, to: { componentId: 'vm1', terminalId: 'pos' } },
      { id: 'w6', from: { componentId: 'r1', terminalId: 'b' }, to: { componentId: 'vm1', terminalId: 'neg' } },
    ],
  },

  // 3. Series Resistor Circuit
  {
    id: 'series-resistors',
    name: 'Series Resistor Circuit',
    category: 'DC Fundamentals',
    difficulty: 'Beginner',
    description: '12 V source across R1 (1 kΩ) and R2 (2 kΩ) demonstrating KVL and equal series current.',
    formulas: ['R_total = R1 + R2 = 3 kΩ', 'V1 + V2 = V_source (KVL)', 'I = 12 V / 3 kΩ = 4 mA'],
    guidedSteps: [
      'Confirm both R1 and R2 carry the identical current of 4.00 mA.',
      'Add the voltage drops: 4.00 V (R1) + 8.00 V (R2) = 12.00 V.',
      'Check KCL residual in the solver summary — should be near 0 A.',
    ],
    expectedSummary: '4.00 mA loop current · 4.0 V drop on R1 · 8.0 V drop on R2.',
    defaultSimMode: 'dc',
    components: [
      { id: 'v1', type: 'dc-source', label: 'V1', gx: 9, gy: 10, rotation: 0, params: { voltageV: 12 } },
      { id: 'r1', type: 'resistor', label: 'R1', gx: 15, gy: 6, rotation: 0, params: { resistanceOhm: 1000 } },
      { id: 'r2', type: 'resistor', label: 'R2', gx: 20, gy: 10, rotation: 90, params: { resistanceOhm: 2000 } },
      { id: 'gnd1', type: 'ground', label: 'GND', gx: 9, gy: 15, rotation: 0, params: {} },
    ],
    wires: [
      { id: 'w1', from: { componentId: 'v1', terminalId: 'pos' }, to: { componentId: 'r1', terminalId: 'a' } },
      { id: 'w2', from: { componentId: 'r1', terminalId: 'b' }, to: { componentId: 'r2', terminalId: 'a' } },
      { id: 'w3', from: { componentId: 'r2', terminalId: 'b' }, to: { componentId: 'v1', terminalId: 'neg' } },
      { id: 'w4', from: { componentId: 'v1', terminalId: 'neg' }, to: { componentId: 'gnd1', terminalId: 'gnd' } },
    ],
  },

  // 4. Parallel Resistor Circuit
  {
    id: 'parallel-resistors',
    name: 'Parallel Resistor Circuit',
    category: 'DC Fundamentals',
    difficulty: 'Beginner',
    description: 'Two 1 kΩ resistors in parallel across a 12 V supply demonstrating KCL current division.',
    formulas: ['1/R_eq = 1/R1 + 1/R2 ⇒ R_eq = 500 Ω', 'I_total = I1 + I2 (KCL) = 24 mA'],
    guidedSteps: [
      'Notice both R1 and R2 see the full 12.0 V supply voltage.',
      'Each branch draws 12.0 mA; total source current is 24.0 mA.',
      'Change R2 to 2 kΩ to observe unequal branch current splitting.',
    ],
    expectedSummary: '12.0 mA in R1 · 12.0 mA in R2 · 24.0 mA total from V1.',
    defaultSimMode: 'dc',
    components: [
      { id: 'v1', type: 'dc-source', label: 'V1', gx: 9, gy: 10, rotation: 0, params: { voltageV: 12 } },
      { id: 'r1', type: 'resistor', label: 'R1', gx: 15, gy: 10, rotation: 90, params: { resistanceOhm: 1000 } },
      { id: 'r2', type: 'resistor', label: 'R2', gx: 21, gy: 10, rotation: 90, params: { resistanceOhm: 1000 } },
      { id: 'gnd1', type: 'ground', label: 'GND', gx: 9, gy: 15, rotation: 0, params: {} },
    ],
    wires: [
      { id: 'w1', from: { componentId: 'v1', terminalId: 'pos' }, to: { componentId: 'r1', terminalId: 'a' } },
      { id: 'w2', from: { componentId: 'r1', terminalId: 'a' }, to: { componentId: 'r2', terminalId: 'a' } },
      { id: 'w3', from: { componentId: 'r1', terminalId: 'b' }, to: { componentId: 'v1', terminalId: 'neg' } },
      { id: 'w4', from: { componentId: 'r2', terminalId: 'b' }, to: { componentId: 'r1', terminalId: 'b' } },
      { id: 'w5', from: { componentId: 'v1', terminalId: 'neg' }, to: { componentId: 'gnd1', terminalId: 'gnd' } },
    ],
  },

  // 5. Voltage Divider
  {
    id: 'voltage-divider',
    name: 'Voltage Divider',
    category: 'Dividers & Loads',
    difficulty: 'Beginner',
    description: '10 V source divided equally across R1 (1 kΩ) and R2 (1 kΩ) with probe at midpoint.',
    formulas: ['V_out = V_in × R2 / (R1 + R2)', 'V_out = 10 × 1k / 2k = 5.0 V'],
    guidedSteps: [
      'Inspect the midpoint probe P1 — it reads exactly +5.00 V.',
      'Adjust R2 to 3 kΩ and verify V_out shifts to +7.50 V.',
      'Notice the power split between R1 and R2.',
    ],
    expectedSummary: 'Midpoint V_out = 5.00 V · Branch current = 5.00 mA.',
    defaultSimMode: 'dc',
    components: [
      { id: 'v1', type: 'dc-source', label: 'V1', gx: 9, gy: 11, rotation: 0, params: { voltageV: 10 } },
      { id: 'r1', type: 'resistor', label: 'R1', gx: 17, gy: 8, rotation: 90, params: { resistanceOhm: 1000 } },
      { id: 'r2', type: 'resistor', label: 'R2', gx: 17, gy: 14, rotation: 90, params: { resistanceOhm: 1000 } },
      { id: 'p1', type: 'oscilloscope-probe', label: 'P1', gx: 21, gy: 10, rotation: 0, params: { channel: 'CH1' } },
      { id: 'gnd1', type: 'ground', label: 'GND', gx: 9, gy: 16, rotation: 0, params: {} },
    ],
    wires: [
      { id: 'w1', from: { componentId: 'v1', terminalId: 'pos' }, to: { componentId: 'r1', terminalId: 'a' } },
      { id: 'w2', from: { componentId: 'r1', terminalId: 'b' }, to: { componentId: 'r2', terminalId: 'a' } },
      { id: 'w3', from: { componentId: 'r2', terminalId: 'b' }, to: { componentId: 'v1', terminalId: 'neg' } },
      { id: 'w4', from: { componentId: 'r1', terminalId: 'b' }, to: { componentId: 'p1', terminalId: 'tip' } },
      { id: 'w5', from: { componentId: 'v1', terminalId: 'neg' }, to: { componentId: 'gnd1', terminalId: 'gnd' } },
    ],
  },

  // 6. LED with Current-Limiting Resistor
  {
    id: 'led-limiter',
    name: 'LED with Current-Limiting Resistor',
    category: 'Semiconductors',
    difficulty: 'Beginner',
    description: '5 V supply protecting a Red LED (Vf = 2.0 V) via a 150 Ω series resistor.',
    formulas: ['R = (V_s − V_f) / I_LED', 'I_LED = (5.0 − 2.0) / 150 ≈ 20 mA'],
    guidedSteps: [
      'Run DC simulation — the LED symbol glows when forward biased.',
      'Verify LED forward current ≈ 20 mA and resistor drop ≈ 3.0 V.',
      'Swap the LED color to Blue (3.0 V) and observe the current drop.',
    ],
    expectedSummary: 'LED ON (~19.9 mA) · R1 drops ~3.0 V · Safe operating current.',
    defaultSimMode: 'dc',
    components: [
      { id: 'v1', type: 'dc-source', label: 'V1', gx: 9, gy: 10, rotation: 0, params: { voltageV: 5 } },
      { id: 'r1', type: 'resistor', label: 'R1', gx: 15, gy: 6, rotation: 0, params: { resistanceOhm: 150 } },
      { id: 'led1', type: 'led', label: 'LED1', gx: 20, gy: 10, rotation: 90, params: { forwardDropV: 2.0, color: 'red' } },
      { id: 'gnd1', type: 'ground', label: 'GND', gx: 9, gy: 15, rotation: 0, params: {} },
    ],
    wires: [
      { id: 'w1', from: { componentId: 'v1', terminalId: 'pos' }, to: { componentId: 'r1', terminalId: 'a' } },
      { id: 'w2', from: { componentId: 'r1', terminalId: 'b' }, to: { componentId: 'led1', terminalId: 'a' } },
      { id: 'w3', from: { componentId: 'led1', terminalId: 'b' }, to: { componentId: 'v1', terminalId: 'neg' } },
      { id: 'w4', from: { componentId: 'v1', terminalId: 'neg' }, to: { componentId: 'gnd1', terminalId: 'gnd' } },
    ],
  },

  // 7. RC Charging Circuit
  {
    id: 'rc-charging',
    name: 'RC Charging Circuit',
    category: 'Transient',
    difficulty: 'Intermediate',
    description: '5 V step charging a 10 µF capacitor through 1 kΩ (time constant τ = 10 ms).',
    formulas: ['τ = R × C = 1 kΩ × 10 µF = 10 ms', 'V_c(t) = V_s (1 − e^(−t/τ))', 'At t = τ, V_c ≈ 63.2% of V_s'],
    guidedSteps: [
      'Switch to Transient Analysis (50 ms window, 0.25 ms step) and Run.',
      'Open the Transient Waveform tab to view capacitor node voltage rising exponentially.',
      'At t = 10 ms (1τ), confirm Vc ≈ 3.16 V (63.2% of 5 V).',
    ],
    expectedSummary: 'τ = 10 ms · At t = 10 ms, Vc ≈ 3.16 V · At 50 ms, Vc ≈ 4.97 V.',
    defaultSimMode: 'transient',
    defaultTransient: { durationSec: 0.05, stepSec: 0.00025, method: 'backward-euler' },
    components: [
      { id: 'v1', type: 'dc-source', label: 'V1', gx: 9, gy: 10, rotation: 0, params: { voltageV: 5 } },
      { id: 'r1', type: 'resistor', label: 'R1', gx: 15, gy: 6, rotation: 0, params: { resistanceOhm: 1000 } },
      { id: 'c1', type: 'capacitor', label: 'C1', gx: 20, gy: 10, rotation: 90, params: { capacitanceUf: 10, initialVoltageV: 0 } },
      { id: 'p1', type: 'oscilloscope-probe', label: 'P1', gx: 23, gy: 7, rotation: 0, params: { channel: 'CH1' } },
      { id: 'gnd1', type: 'ground', label: 'GND', gx: 9, gy: 15, rotation: 0, params: {} },
    ],
    wires: [
      { id: 'w1', from: { componentId: 'v1', terminalId: 'pos' }, to: { componentId: 'r1', terminalId: 'a' } },
      { id: 'w2', from: { componentId: 'r1', terminalId: 'b' }, to: { componentId: 'c1', terminalId: 'a' } },
      { id: 'w3', from: { componentId: 'c1', terminalId: 'b' }, to: { componentId: 'v1', terminalId: 'neg' } },
      { id: 'w4', from: { componentId: 'c1', terminalId: 'a' }, to: { componentId: 'p1', terminalId: 'tip' } },
      { id: 'w5', from: { componentId: 'v1', terminalId: 'neg' }, to: { componentId: 'gnd1', terminalId: 'gnd' } },
    ],
  },

  // 8. RC Discharging Circuit
  {
    id: 'rc-discharging',
    name: 'RC Discharging Circuit',
    category: 'Transient',
    difficulty: 'Intermediate',
    description: '10 µF capacitor pre-charged to 5.0 V discharging through a 1 kΩ resistor (τ = 10 ms).',
    formulas: ['τ = R × C = 10 ms', 'V_c(t) = V_0 · e^(−t/τ)', 'At t = τ, V_c ≈ 36.8% of V_0'],
    guidedSteps: [
      'Notice C1 has Initial Voltage = 5.0 V.',
      'Run Transient Analysis and inspect the exponential decay curve.',
      'At t = 10 ms (1τ), confirm Vc drops to ≈ 1.84 V.',
    ],
    expectedSummary: 'Initial 5.0 V · At t = 10 ms, Vc ≈ 1.84 V · Decays to < 0.04 V at 5τ.',
    defaultSimMode: 'transient',
    defaultTransient: { durationSec: 0.05, stepSec: 0.00025, method: 'backward-euler' },
    components: [
      { id: 'c1', type: 'capacitor', label: 'C1', gx: 11, gy: 10, rotation: 90, params: { capacitanceUf: 10, initialVoltageV: 5 } },
      { id: 'r1', type: 'resistor', label: 'R1', gx: 19, gy: 10, rotation: 90, params: { resistanceOhm: 1000 } },
      { id: 'p1', type: 'oscilloscope-probe', label: 'P1', gx: 22, gy: 7, rotation: 0, params: { channel: 'CH1' } },
      { id: 'gnd1', type: 'ground', label: 'GND', gx: 11, gy: 15, rotation: 0, params: {} },
    ],
    wires: [
      { id: 'w1', from: { componentId: 'c1', terminalId: 'a' }, to: { componentId: 'r1', terminalId: 'a' } },
      { id: 'w2', from: { componentId: 'r1', terminalId: 'b' }, to: { componentId: 'c1', terminalId: 'b' } },
      { id: 'w3', from: { componentId: 'c1', terminalId: 'a' }, to: { componentId: 'p1', terminalId: 'tip' } },
      { id: 'w4', from: { componentId: 'c1', terminalId: 'b' }, to: { componentId: 'gnd1', terminalId: 'gnd' } },
    ],
  },

  // 9. RL Circuit
  {
    id: 'rl-transient',
    name: 'RL Transient Response',
    category: 'Transient',
    difficulty: 'Intermediate',
    description: '10 V step applied to a 100 Ω resistor in series with a 100 mH inductor (τ = L/R = 1 ms).',
    formulas: ['τ = L / R = 0.1 H / 100 Ω = 1 ms', 'I(t) = (V/R)(1 − e^(−t/τ))'],
    guidedSteps: [
      'Run Transient Analysis (6 ms window, 0.02 ms step).',
      'Observe inductor current rising smoothly from 0 mA toward 100 mA.',
      'At t = 1 ms (1τ), confirm I ≈ 63.2 mA.',
    ],
    expectedSummary: 'τ = 1 ms · Final steady current = 100 mA · Exponential rise.',
    defaultSimMode: 'transient',
    defaultTransient: { durationSec: 0.006, stepSec: 0.000025, method: 'backward-euler' },
    components: [
      { id: 'v1', type: 'dc-source', label: 'V1', gx: 9, gy: 10, rotation: 0, params: { voltageV: 10 } },
      { id: 'r1', type: 'resistor', label: 'R1', gx: 15, gy: 6, rotation: 0, params: { resistanceOhm: 100 } },
      { id: 'l1', type: 'inductor', label: 'L1', gx: 20, gy: 10, rotation: 90, params: { inductanceMh: 100, initialCurrentMa: 0 } },
      { id: 'gnd1', type: 'ground', label: 'GND', gx: 9, gy: 15, rotation: 0, params: {} },
    ],
    wires: [
      { id: 'w1', from: { componentId: 'v1', terminalId: 'pos' }, to: { componentId: 'r1', terminalId: 'a' } },
      { id: 'w2', from: { componentId: 'r1', terminalId: 'b' }, to: { componentId: 'l1', terminalId: 'a' } },
      { id: 'w3', from: { componentId: 'l1', terminalId: 'b' }, to: { componentId: 'v1', terminalId: 'neg' } },
      { id: 'w4', from: { componentId: 'v1', terminalId: 'neg' }, to: { componentId: 'gnd1', terminalId: 'gnd' } },
    ],
  },

  // 10. Half-Wave Diode Rectifier
  {
    id: 'diode-rectifier',
    name: 'Half-Wave Diode Rectifier',
    category: 'Semiconductors',
    difficulty: 'Intermediate',
    description: '10 Vp 50 Hz AC source rectified through a silicon diode into a 1 kΩ load resistor.',
    formulas: ['V_peak(out) ≈ V_peak(in) − V_f ≈ 9.3 V', 'Conducts only on positive half-cycle'],
    guidedSteps: [
      'Run Transient Analysis (60 ms = 3 full cycles at 50 Hz).',
      'Inspect probe P1 waveform — negative half-cycles are clipped to 0 V.',
      'Open the Spectrum Bridge to inspect the rich DC + harmonic content via FFT.',
    ],
    expectedSummary: 'Half-wave rectified output peaking near +9.3 V (0 V during negative half).',
    defaultSimMode: 'transient',
    defaultTransient: { durationSec: 0.06, stepSec: 0.00025, method: 'backward-euler' },
    components: [
      { id: 'vac1', type: 'ac-source', label: 'VAC1', gx: 9, gy: 10, rotation: 0, params: { amplitudeVp: 10, frequencyHz: 50, offsetV: 0, waveform: 'sine' } },
      { id: 'd1', type: 'diode', label: 'D1', gx: 15, gy: 6, rotation: 0, params: { forwardDropV: 0.7 } },
      { id: 'r1', type: 'resistor', label: 'R1', gx: 20, gy: 10, rotation: 90, params: { resistanceOhm: 1000 } },
      { id: 'p1', type: 'oscilloscope-probe', label: 'P1', gx: 23, gy: 7, rotation: 0, params: { channel: 'CH1' } },
      { id: 'gnd1', type: 'ground', label: 'GND', gx: 9, gy: 15, rotation: 0, params: {} },
    ],
    wires: [
      { id: 'w1', from: { componentId: 'vac1', terminalId: 'pos' }, to: { componentId: 'd1', terminalId: 'a' } },
      { id: 'w2', from: { componentId: 'd1', terminalId: 'b' }, to: { componentId: 'r1', terminalId: 'a' } },
      { id: 'w3', from: { componentId: 'r1', terminalId: 'b' }, to: { componentId: 'vac1', terminalId: 'neg' } },
      { id: 'w4', from: { componentId: 'r1', terminalId: 'a' }, to: { componentId: 'p1', terminalId: 'tip' } },
      { id: 'w5', from: { componentId: 'vac1', terminalId: 'neg' }, to: { componentId: 'gnd1', terminalId: 'gnd' } },
    ],
  },

  // 11. Full-Wave 4-Diode Bridge Rectifier
  {
    id: 'full-wave-bridge',
    name: 'Full-Wave Bridge Rectifier',
    category: 'Semiconductors',
    difficulty: 'Intermediate',
    description: 'Four silicon diodes convert both positive and negative AC half-cycles into positive pulsating DC (ripple = 2f = 100 Hz).',
    formulas: ['V_peak(out) ≈ V_p − 2 V_f ≈ 8.6 V', 'V_dc ≈ 2 V_peak / π', 'f_ripple = 2 × f_in'],
    guidedSteps: [
      'Run Transient Analysis (60 ms = 3 input cycles at 50 Hz).',
      'Inspect probe P1 — both half-cycles appear positive (6 pulses in 60 ms).',
      'Compare peak voltage (~8.6 V) vs half-wave (~9.3 V) due to two diodes conducting in series.',
    ],
    expectedSummary: 'Positive pulses on both half-cycles peaking near +8.6 V at 100 Hz ripple.',
    defaultSimMode: 'transient',
    defaultTransient: { durationSec: 0.06, stepSec: 0.0002, method: 'trapezoidal' },
    components: [
      { id: 'vac1', type: 'ac-source', label: 'VAC1', gx: 6, gy: 10, rotation: 0, params: { amplitudeVp: 10, frequencyHz: 50, offsetV: 0, waveform: 'sine' } },
      { id: 'd1', type: 'diode', label: 'D1', gx: 13, gy: 6, rotation: 0, params: { forwardDropV: 0.7 } },
      { id: 'd2', type: 'diode', label: 'D2', gx: 13, gy: 10, rotation: 0, params: { forwardDropV: 0.7 } },
      { id: 'd3', type: 'diode', label: 'D3', gx: 13, gy: 14, rotation: 180, params: { forwardDropV: 0.7 } },
      { id: 'd4', type: 'diode', label: 'D4', gx: 13, gy: 18, rotation: 180, params: { forwardDropV: 0.7 } },
      { id: 'r1', type: 'resistor', label: 'RL', gx: 22, gy: 10, rotation: 90, params: { resistanceOhm: 1000 } },
      { id: 'p1', type: 'oscilloscope-probe', label: 'P1', gx: 25, gy: 7, rotation: 0, params: { channel: 'CH1' } },
      { id: 'gnd1', type: 'ground', label: 'GND', gx: 22, gy: 16, rotation: 0, params: {} },
    ],
    wires: [
      { id: 'fw1', from: { componentId: 'vac1', terminalId: 'pos' }, to: { componentId: 'd1', terminalId: 'a' } },
      { id: 'fw2', from: { componentId: 'vac1', terminalId: 'pos' }, to: { componentId: 'd3', terminalId: 'b' } },
      { id: 'fw3', from: { componentId: 'vac1', terminalId: 'neg' }, to: { componentId: 'd2', terminalId: 'a' } },
      { id: 'fw4', from: { componentId: 'vac1', terminalId: 'neg' }, to: { componentId: 'd4', terminalId: 'b' } },
      { id: 'fw5', from: { componentId: 'd1', terminalId: 'b' }, to: { componentId: 'r1', terminalId: 'a' } },
      { id: 'fw6', from: { componentId: 'd2', terminalId: 'b' }, to: { componentId: 'r1', terminalId: 'a' } },
      { id: 'fw7', from: { componentId: 'r1', terminalId: 'a' }, to: { componentId: 'p1', terminalId: 'tip' } },
      { id: 'fw8', from: { componentId: 'd3', terminalId: 'a' }, to: { componentId: 'r1', terminalId: 'b' } },
      { id: 'fw9', from: { componentId: 'd4', terminalId: 'a' }, to: { componentId: 'r1', terminalId: 'b' } },
      { id: 'fw10', from: { componentId: 'r1', terminalId: 'b' }, to: { componentId: 'gnd1', terminalId: 'gnd' } },
    ],
  },
];
