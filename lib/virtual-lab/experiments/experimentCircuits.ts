import type { CircuitComponentInstance, WireConnection } from '@/lib/virtual-lab/circuits/types';

export interface ExperimentCircuitBundle {
  components: CircuitComponentInstance[];
  wires: WireConnection[];
}

/**
 * Verified schematic definitions for experiments whose topologies aren't
 * already 1:1 in STARTER_CIRCUITS. All coordinates align to GRID_SIZE = 24.
 */
export const EXTRA_EXPERIMENT_CIRCUITS: Record<string, ExperimentCircuitBundle> = {
  // KVL multi-resistor loop (12V across R1=1k, R2=2k, R3=3k => I=2mA, drops 2V/4V/6V)
  kvl: {
    components: [
      { id: 'v1', type: 'dc-source', label: 'V1', gx: 8, gy: 10, rotation: 0, params: { voltageV: 12 } },
      { id: 'r1', type: 'resistor', label: 'R1', gx: 14, gy: 6, rotation: 0, params: { resistanceOhm: 1000 } },
      { id: 'r2', type: 'resistor', label: 'R2', gx: 20, gy: 10, rotation: 90, params: { resistanceOhm: 2000 } },
      { id: 'r3', type: 'resistor', label: 'R3', gx: 14, gy: 14, rotation: 180, params: { resistanceOhm: 3000 } },
      { id: 'gnd1', type: 'ground', label: 'GND', gx: 8, gy: 15, rotation: 0, params: {} },
    ],
    wires: [
      { id: 'w1', from: { componentId: 'v1', terminalId: 'pos' }, to: { componentId: 'r1', terminalId: 'a' } },
      { id: 'w2', from: { componentId: 'r1', terminalId: 'b' }, to: { componentId: 'r2', terminalId: 'a' } },
      { id: 'w3', from: { componentId: 'r2', terminalId: 'b' }, to: { componentId: 'r3', terminalId: 'a' } },
      { id: 'w4', from: { componentId: 'r3', terminalId: 'b' }, to: { componentId: 'v1', terminalId: 'neg' } },
      { id: 'w5', from: { componentId: 'v1', terminalId: 'neg' }, to: { componentId: 'gnd1', terminalId: 'gnd' } },
    ],
  },

  // KCL 3-branch parallel node (12V across 1k, 2k, 4k => 12 + 6 + 3 = 21mA)
  kcl: {
    components: [
      { id: 'v1', type: 'dc-source', label: 'V1', gx: 8, gy: 10, rotation: 0, params: { voltageV: 12 } },
      { id: 'r1', type: 'resistor', label: 'R1', gx: 14, gy: 10, rotation: 90, params: { resistanceOhm: 1000 } },
      { id: 'r2', type: 'resistor', label: 'R2', gx: 19, gy: 10, rotation: 90, params: { resistanceOhm: 2000 } },
      { id: 'r3', type: 'resistor', label: 'R3', gx: 24, gy: 10, rotation: 90, params: { resistanceOhm: 4000 } },
      { id: 'gnd1', type: 'ground', label: 'GND', gx: 8, gy: 15, rotation: 0, params: {} },
    ],
    wires: [
      { id: 'w1', from: { componentId: 'v1', terminalId: 'pos' }, to: { componentId: 'r1', terminalId: 'a' } },
      { id: 'w2', from: { componentId: 'r1', terminalId: 'a' }, to: { componentId: 'r2', terminalId: 'a' } },
      { id: 'w3', from: { componentId: 'r2', terminalId: 'a' }, to: { componentId: 'r3', terminalId: 'a' } },
      { id: 'w4', from: { componentId: 'r1', terminalId: 'b' }, to: { componentId: 'v1', terminalId: 'neg' } },
      { id: 'w5', from: { componentId: 'r2', terminalId: 'b' }, to: { componentId: 'r1', terminalId: 'b' } },
      { id: 'w6', from: { componentId: 'r3', terminalId: 'b' }, to: { componentId: 'r2', terminalId: 'b' } },
      { id: 'w7', from: { componentId: 'v1', terminalId: 'neg' }, to: { componentId: 'gnd1', terminalId: 'gnd' } },
    ],
  },

  // Diode Characteristics (forward-biased 1N4007 + 330 ohm sense resistor)
  diodeChar: {
    components: [
      { id: 'v1', type: 'dc-source', label: 'V1', gx: 9, gy: 10, rotation: 0, params: { voltageV: 5 } },
      { id: 'r1', type: 'resistor', label: 'R1', gx: 15, gy: 6, rotation: 0, params: { resistanceOhm: 330 } },
      { id: 'd1', type: 'diode', label: 'D1', gx: 20, gy: 10, rotation: 90, params: { forwardDropV: 0.7 } },
      { id: 'am1', type: 'ammeter', label: 'AM1', gx: 15, gy: 14, rotation: 180, params: {} },
      { id: 'gnd1', type: 'ground', label: 'GND', gx: 9, gy: 15, rotation: 0, params: {} },
    ],
    wires: [
      { id: 'w1', from: { componentId: 'v1', terminalId: 'pos' }, to: { componentId: 'r1', terminalId: 'a' } },
      { id: 'w2', from: { componentId: 'r1', terminalId: 'b' }, to: { componentId: 'd1', terminalId: 'a' } },
      { id: 'w3', from: { componentId: 'd1', terminalId: 'b' }, to: { componentId: 'am1', terminalId: 'pos' } },
      { id: 'w4', from: { componentId: 'am1', terminalId: 'neg' }, to: { componentId: 'v1', terminalId: 'neg' } },
      { id: 'w5', from: { componentId: 'v1', terminalId: 'neg' }, to: { componentId: 'gnd1', terminalId: 'gnd' } },
    ],
  },

  // Zener Voltage Regulation (12V input, 220 ohm series Rs, 5.1V Zener clamping Rload = 1k)
  zenerReg: {
    components: [
      { id: 'v1', type: 'dc-source', label: 'V1', gx: 8, gy: 10, rotation: 0, params: { voltageV: 12 } },
      { id: 'rs', type: 'resistor', label: 'Rs', gx: 14, gy: 6, rotation: 0, params: { resistanceOhm: 220 } },
      { id: 'zd1', type: 'zener', label: 'ZD1', gx: 19, gy: 10, rotation: 270, params: { zenerVoltageV: 5.1, forwardDropV: 0.7 } },
      { id: 'rl', type: 'resistor', label: 'RL', gx: 24, gy: 10, rotation: 90, params: { resistanceOhm: 1000 } },
      { id: 'gnd1', type: 'ground', label: 'GND', gx: 8, gy: 15, rotation: 0, params: {} },
    ],
    wires: [
      { id: 'w1', from: { componentId: 'v1', terminalId: 'pos' }, to: { componentId: 'rs', terminalId: 'a' } },
      { id: 'w2', from: { componentId: 'rs', terminalId: 'b' }, to: { componentId: 'zd1', terminalId: 'b' } },
      { id: 'w3', from: { componentId: 'zd1', terminalId: 'b' }, to: { componentId: 'rl', terminalId: 'a' } },
      { id: 'w4', from: { componentId: 'zd1', terminalId: 'a' }, to: { componentId: 'v1', terminalId: 'neg' } },
      { id: 'w5', from: { componentId: 'rl', terminalId: 'b' }, to: { componentId: 'zd1', terminalId: 'a' } },
      { id: 'w6', from: { componentId: 'v1', terminalId: 'neg' }, to: { componentId: 'gnd1', terminalId: 'gnd' } },
    ],
  },

  // NPN Transistor as a Switch (5V base drive through Rb=10k switching LED+220Ω on 9V rail)
  transistorSwitch: {
    components: [
      { id: 'vbb', type: 'dc-source', label: 'VBB', gx: 6, gy: 12, rotation: 0, params: { voltageV: 5 } },
      { id: 'rb', type: 'resistor', label: 'Rb', gx: 11, gy: 10, rotation: 0, params: { resistanceOhm: 10000 } },
      { id: 'q1', type: 'npn', label: 'Q1', gx: 16, gy: 10, rotation: 0, params: { beta: 100 } },
      { id: 'rc', type: 'resistor', label: 'Rc', gx: 17, gy: 5, rotation: 90, params: { resistanceOhm: 330 } },
      { id: 'vcc', type: 'dc-source', label: 'VCC', gx: 23, gy: 9, rotation: 0, params: { voltageV: 9 } },
      { id: 'gnd1', type: 'ground', label: 'GND', gx: 17, gy: 15, rotation: 0, params: {} },
    ],
    wires: [
      { id: 'w1', from: { componentId: 'vbb', terminalId: 'pos' }, to: { componentId: 'rb', terminalId: 'a' } },
      { id: 'w2', from: { componentId: 'rb', terminalId: 'b' }, to: { componentId: 'q1', terminalId: 'b' } },
      { id: 'w3', from: { componentId: 'vcc', terminalId: 'pos' }, to: { componentId: 'rc', terminalId: 'a' } },
      { id: 'w4', from: { componentId: 'rc', terminalId: 'b' }, to: { componentId: 'q1', terminalId: 'c' } },
      { id: 'w5', from: { componentId: 'q1', terminalId: 'e' }, to: { componentId: 'gnd1', terminalId: 'gnd' } },
      { id: 'w6', from: { componentId: 'vbb', terminalId: 'neg' }, to: { componentId: 'gnd1', terminalId: 'gnd' } },
      { id: 'w7', from: { componentId: 'vcc', terminalId: 'neg' }, to: { componentId: 'gnd1', terminalId: 'gnd' } },
    ],
  },

  // Common-Emitter NPN Amplifier Biasing Stage (VCC=12V, Rc=2.2k, Rb=100k)
  transistorAmp: {
    components: [
      { id: 'vcc', type: 'dc-source', label: 'VCC', gx: 7, gy: 10, rotation: 0, params: { voltageV: 12 } },
      { id: 'rb', type: 'resistor', label: 'Rb', gx: 12, gy: 7, rotation: 90, params: { resistanceOhm: 470000 } },
      { id: 'rc', type: 'resistor', label: 'Rc', gx: 19, gy: 5, rotation: 90, params: { resistanceOhm: 2200 } },
      { id: 'q1', type: 'npn', label: 'Q1', gx: 18, gy: 10, rotation: 0, params: { beta: 100 } },
      { id: 're', type: 'resistor', label: 'Re', gx: 19, gy: 14, rotation: 90, params: { resistanceOhm: 1000 } },
      { id: 'gnd1', type: 'ground', label: 'GND', gx: 7, gy: 16, rotation: 0, params: {} },
    ],
    wires: [
      { id: 'w1', from: { componentId: 'vcc', terminalId: 'pos' }, to: { componentId: 'rb', terminalId: 'a' } },
      { id: 'w2', from: { componentId: 'vcc', terminalId: 'pos' }, to: { componentId: 'rc', terminalId: 'a' } },
      { id: 'w3', from: { componentId: 'rb', terminalId: 'b' }, to: { componentId: 'q1', terminalId: 'b' } },
      { id: 'w4', from: { componentId: 'rc', terminalId: 'b' }, to: { componentId: 'q1', terminalId: 'c' } },
      { id: 'w5', from: { componentId: 'q1', terminalId: 'e' }, to: { componentId: 're', terminalId: 'a' } },
      { id: 'w6', from: { componentId: 're', terminalId: 'b' }, to: { componentId: 'gnd1', terminalId: 'gnd' } },
      { id: 'w7', from: { componentId: 'vcc', terminalId: 'neg' }, to: { componentId: 'gnd1', terminalId: 'gnd' } },
    ],
  },

  // Full-Wave 4-Diode Bridge Rectifier (AC 10Vp 50Hz isolated across bridge, RL=1kΩ to GND)
  // Positive half (pos>neg): D1 (pos->out) & D4 (gnd->neg) conduct.
  // Negative half (neg>pos): D2 (neg->out) & D3 (gnd->pos) conduct.
  fullWaveBridge: {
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
      // AC+ to D1 anode and D3 cathode
      { id: 'fw1', from: { componentId: 'vac1', terminalId: 'pos' }, to: { componentId: 'd1', terminalId: 'a' } },
      { id: 'fw2', from: { componentId: 'vac1', terminalId: 'pos' }, to: { componentId: 'd3', terminalId: 'b' } },
      // AC- to D2 anode and D4 cathode
      { id: 'fw3', from: { componentId: 'vac1', terminalId: 'neg' }, to: { componentId: 'd2', terminalId: 'a' } },
      { id: 'fw4', from: { componentId: 'vac1', terminalId: 'neg' }, to: { componentId: 'd4', terminalId: 'b' } },
      // DC+ output (D1 & D2 cathodes) -> RL top & probe P1
      { id: 'fw5', from: { componentId: 'd1', terminalId: 'b' }, to: { componentId: 'r1', terminalId: 'a' } },
      { id: 'fw6', from: { componentId: 'd2', terminalId: 'b' }, to: { componentId: 'r1', terminalId: 'a' } },
      { id: 'fw7', from: { componentId: 'r1', terminalId: 'a' }, to: { componentId: 'p1', terminalId: 'tip' } },
      // DC- return (D3 & D4 anodes) -> RL bottom -> GND
      { id: 'fw8', from: { componentId: 'd3', terminalId: 'a' }, to: { componentId: 'r1', terminalId: 'b' } },
      { id: 'fw9', from: { componentId: 'd4', terminalId: 'a' }, to: { componentId: 'r1', terminalId: 'b' } },
      { id: 'fw10', from: { componentId: 'r1', terminalId: 'b' }, to: { componentId: 'gnd1', terminalId: 'gnd' } },
    ],
  },

  // AC Signal Analysis & RC Low-Pass Filter Response (5Vp sine @ 1kHz, R=1k, C=0.159µF => fc ≈ 1kHz)
  acLowPass: {
    components: [
      { id: 'vac1', type: 'ac-source', label: 'VAC1', gx: 9, gy: 10, rotation: 0, params: { amplitudeVp: 5, frequencyHz: 1000, offsetV: 0, waveform: 'sine' } },
      { id: 'r1', type: 'resistor', label: 'R1', gx: 15, gy: 6, rotation: 0, params: { resistanceOhm: 1000 } },
      { id: 'c1', type: 'capacitor', label: 'C1', gx: 20, gy: 10, rotation: 90, params: { capacitanceUf: 0.159, initialVoltageV: 0 } },
      { id: 'p1', type: 'oscilloscope-probe', label: 'P1', gx: 23, gy: 7, rotation: 0, params: { channel: 'CH1' } },
      { id: 'gnd1', type: 'ground', label: 'GND', gx: 9, gy: 15, rotation: 0, params: {} },
    ],
    wires: [
      { id: 'w1', from: { componentId: 'vac1', terminalId: 'pos' }, to: { componentId: 'r1', terminalId: 'a' } },
      { id: 'w2', from: { componentId: 'r1', terminalId: 'b' }, to: { componentId: 'c1', terminalId: 'a' } },
      { id: 'w3', from: { componentId: 'c1', terminalId: 'b' }, to: { componentId: 'vac1', terminalId: 'neg' } },
      { id: 'w4', from: { componentId: 'c1', terminalId: 'a' }, to: { componentId: 'p1', terminalId: 'tip' } },
      { id: 'w5', from: { componentId: 'vac1', terminalId: 'neg' }, to: { componentId: 'gnd1', terminalId: 'gnd' } },
    ],
  },
};
