import { evaluateWaveform, type WaveformType } from '@/lib/virtual-lab/signalEngine';
import { buildCircuitGraph, terminalKey } from './circuitGraph';
import { solveMnaCircuit, type CompanionStamp } from './mnaSolver';
import type {
  CircuitComponentInstance,
  TransientConfig,
  TransientSample,
  TransientSolveResult,
  WireConnection,
} from './types';

function getNum(comp: CircuitComponentInstance, key: string, fallback: number): number {
  const v = Number(comp.params[key]);
  return Number.isFinite(v) ? v : fallback;
}

function evalSourceVoltage(
  comp: CircuitComponentInstance,
  t: number,
  config: TransientConfig
): number {
  if (comp.type === 'dc-source') {
    return getNum(comp, 'voltageV', 0);
  }
  if (config.useSignalGenerator) {
    const wf = config.genWaveform ?? 'sine';
    const freq = config.genFrequencyHz ?? 50;
    const amp = config.genAmplitudeVp ?? 5;
    const off = config.genOffsetV ?? 0;
    const duty = config.genDutyCycle ?? 50;
    return off + amp * evaluateWaveform(wf, 2 * Math.PI * freq * t, duty);
  }
  const wf = String(comp.params.waveform ?? 'sine') as WaveformType;
  const freq = Math.max(0.1, getNum(comp, 'frequencyHz', 50));
  const amp = getNum(comp, 'amplitudeVp', 10);
  const off = getNum(comp, 'offsetV', 0);
  return off + amp * evaluateWaveform(wf, 2 * Math.PI * freq * t, 50);
}

/**
 * Transient circuit solver supporting:
 * - Backward Euler (1st-order L-stable, O(dt)):
 *     Capacitor: gEq = C/dt,       iEq = gEq * V_{n-1}
 *     Inductor:  gEq = dt/L,       iEq = I_{n-1}
 * - Trapezoidal Rule (2nd-order A-stable, O(dt^2)):
 *     Capacitor: gEq = 2C/dt,      iEq = gEq * V_{n-1} + I_{n-1}
 *     Inductor:  gEq = dt/(2L),    iEq = I_{n-1} + gEq * V_{n-1}
 *
 * Step 0 strictly evaluates the true initial condition at t = 0 without
 * prematurely advancing reactive state variables by one time step.
 */
export function runTransientSimulation(
  components: CircuitComponentInstance[],
  wires: WireConnection[],
  config: TransientConfig
): TransientSolveResult {
  const graph = buildCircuitGraph(components, wires);
  const nodeLabels: Record<number, string> = {};
  graph.nodeLabels.forEach((lbl, id) => {
    nodeLabels[id] = lbl;
  });

  if (components.length === 0) {
    return {
      ok: false,
      status: 'empty',
      method: config.method,
      dtSec: config.stepSec,
      durationSec: config.durationSec,
      samples: [],
      nodeLabels,
      diagnostics: [
        {
          severity: 'info',
          code: 'EMPTY',
          message: 'Add components or pick a starter circuit to run transient analysis.',
        },
      ],
    };
  }

  if (!graph.hasGround) {
    return {
      ok: false,
      status: 'no-ground',
      method: config.method,
      dtSec: config.stepSec,
      durationSec: config.durationSec,
      samples: [],
      nodeLabels,
      diagnostics: graph.diagnostics,
    };
  }

  const dt = Math.max(1e-7, config.stepSec);
  const duration = Math.max(dt * 2, config.durationSec);
  const totalSteps = Math.min(1200, Math.max(10, Math.round(duration / dt)));
  const actualDt = duration / totalSteps;
  const useTrap = config.method === 'trapezoidal';

  // Reactive element state variables at time t_{n-1}
  const capVoltages = new Map<string, number>();
  const capCurrents = new Map<string, number>();
  const indCurrents = new Map<string, number>();
  const indVoltages = new Map<string, number>();

  for (const comp of components) {
    if (comp.type === 'capacitor') {
      capVoltages.set(comp.id, getNum(comp, 'initialVoltageV', 0));
      capCurrents.set(comp.id, 0);
    } else if (comp.type === 'inductor') {
      indCurrents.set(comp.id, getNum(comp, 'initialCurrentMa', 0) / 1000);
      indVoltages.set(comp.id, 0);
    }
  }

  const samples: TransientSample[] = [];
  let semiStates = new Map<string, 'off' | 'fwd' | 'rev'>();

  for (let step = 0; step <= totalSteps; step++) {
    const t = step * actualDt;

    const vOverrides = new Map<string, number>();
    for (const comp of components) {
      if (comp.type === 'dc-source' || comp.type === 'ac-source') {
        vOverrides.set(comp.id, evalSourceVoltage(comp, t, config));
      }
    }

    const companions = new Map<string, CompanionStamp>();

    if (step === 0) {
      // Exact initial-condition solve at t = 0:
      // Hold capacitor voltage at V_0 (very stiff Norton source) and inductor current at I_0.
      const gHold = 1e6;
      for (const comp of components) {
        if (comp.type === 'capacitor') {
          const v0 = capVoltages.get(comp.id) ?? 0;
          companions.set(comp.id, { gEq: gHold, iEq: gHold * v0 });
        } else if (comp.type === 'inductor') {
          const i0 = indCurrents.get(comp.id) ?? 0;
          companions.set(comp.id, { gEq: 1e-9, iEq: i0 });
        }
      }
    } else {
      for (const comp of components) {
        if (comp.type === 'capacitor') {
          const capF = Math.max(1e-12, getNum(comp, 'capacitanceUf', 10) * 1e-6);
          const vPrev = capVoltages.get(comp.id) ?? 0;
          const iPrev = capCurrents.get(comp.id) ?? 0;
          if (useTrap) {
            const gEq = (2 * capF) / actualDt;
            companions.set(comp.id, { gEq, iEq: gEq * vPrev + iPrev });
          } else {
            const gEq = capF / actualDt;
            companions.set(comp.id, { gEq, iEq: gEq * vPrev });
          }
        } else if (comp.type === 'inductor') {
          const indH = Math.max(1e-9, getNum(comp, 'inductanceMh', 100) * 1e-3);
          const iPrev = indCurrents.get(comp.id) ?? 0;
          const vPrev = indVoltages.get(comp.id) ?? 0;
          if (useTrap) {
            const gEq = actualDt / (2 * indH);
            companions.set(comp.id, { gEq, iEq: iPrev + gEq * vPrev });
          } else {
            const gEq = actualDt / indH;
            companions.set(comp.id, { gEq, iEq: iPrev });
          }
        }
      }
    }

    const res = solveMnaCircuit(components, wires, graph, {
      voltageSourceValues: vOverrides,
      companions,
      initialSemiconductorStates: semiStates,
    });

    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        method: config.method,
        dtSec: actualDt,
        durationSec: duration,
        samples,
        nodeLabels,
        diagnostics: res.diagnostics,
      };
    }

    const nextSemi = new Map<string, 'off' | 'fwd' | 'rev'>();
    const componentCurrents: Record<string, number> = {};

    for (const comp of components) {
      const br = res.branchResults[comp.id];
      if (br) {
        componentCurrents[comp.id] = br.currentA;
      }

      if (comp.type === 'capacitor') {
        const na = graph.terminalToNode.get(terminalKey(comp.id, 'a')) ?? 0;
        const nb = graph.terminalToNode.get(terminalKey(comp.id, 'b')) ?? 0;
        const vc = (res.nodeVoltages[na] ?? 0) - (res.nodeVoltages[nb] ?? 0);
        capVoltages.set(comp.id, vc);
        capCurrents.set(comp.id, br?.currentA ?? 0);
      } else if (comp.type === 'inductor') {
        const na = graph.terminalToNode.get(terminalKey(comp.id, 'a')) ?? 0;
        const nb = graph.terminalToNode.get(terminalKey(comp.id, 'b')) ?? 0;
        const vL = (res.nodeVoltages[na] ?? 0) - (res.nodeVoltages[nb] ?? 0);
        const iL = br?.currentA ?? 0;
        indVoltages.set(comp.id, vL);
        indCurrents.set(comp.id, iL);
      } else if (br?.stateLabel === 'FORWARD ON' || br?.stateLabel?.startsWith('ON (')) {
        nextSemi.set(comp.id, 'fwd');
      } else if (br?.stateLabel === 'ZENER REG') {
        nextSemi.set(comp.id, 'rev');
      }
    }

    semiStates = nextSemi;

    samples.push({
      t,
      nodeVoltages: { ...res.nodeVoltages },
      componentCurrents,
    });
  }

  return {
    ok: true,
    status: 'solved',
    method: config.method,
    dtSec: actualDt,
    durationSec: duration,
    samples,
    nodeLabels,
    diagnostics: graph.diagnostics,
  };
}
