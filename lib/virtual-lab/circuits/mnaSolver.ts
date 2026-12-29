import { buildCircuitGraph, terminalKey } from './circuitGraph';
import type {
  CircuitComponentInstance,
  CircuitGraph,
  ComponentResult,
  DcSolveResult,
  DiagnosticMessage,
  WireConnection,
} from './types';

export interface CompanionStamp {
  /** Equivalent parallel conductance (S) */
  gEq: number;
  /** Equivalent current source flowing from terminal a -> b (A) */
  iEq: number;
}

export interface SolveStepOverrides {
  /** Dynamic source voltages for AC / Signal Generator transient steps */
  voltageSourceValues?: Map<string, number>;
  /** Backward Euler companion models for capacitors & inductors */
  companions?: Map<string, CompanionStamp>;
  /** Previous iteration diode/LED/Zener states for warm-start convergence */
  initialSemiconductorStates?: Map<string, 'off' | 'fwd' | 'rev'>;
}

type SemiconductorState = 'off' | 'fwd' | 'rev';

const R_OPEN = 1e9; // 1 GΩ for open switches / voltmeters / reverse-biased junctions
const R_CLOSED_SWITCH = 1e-3; // 1 mΩ for closed switch / DC inductor ESR
const R_ON_DIODE = 1.0; // 1 Ω linearized forward slope resistance
const R_ON_ZENER = 2.0; // 2 Ω linearized Zener breakdown slope
const R_LEAK_STABILIZER = 1e12; // Tiny Gmin shunt only for floating disconnected nodes

/**
 * Solve linear system A * x = b using Gaussian elimination with partial pivoting.
 * Returns null if matrix is singular or ill-conditioned.
 */
export function solveLinearSystem(A: number[][], b: number[]): number[] | null {
  const n = b.length;
  if (n === 0) return [];
  const mat = A.map((row, i) => [...row, b[i]]);

  for (let col = 0; col < n; col++) {
    let pivotRow = col;
    let maxVal = Math.abs(mat[col][col]);
    for (let r = col + 1; r < n; r++) {
      const v = Math.abs(mat[r][col]);
      if (v > maxVal) {
        maxVal = v;
        pivotRow = r;
      }
    }

    if (maxVal < 1e-12 || !Number.isFinite(maxVal)) {
      return null;
    }

    if (pivotRow !== col) {
      const tmp = mat[col];
      mat[col] = mat[pivotRow];
      mat[pivotRow] = tmp;
    }

    const pivot = mat[col][col];
    for (let r = col + 1; r < n; r++) {
      const factor = mat[r][col] / pivot;
      if (factor === 0) continue;
      for (let c = col; c <= n; c++) {
        mat[r][c] -= factor * mat[col][c];
      }
    }
  }

  const x = new Array<number>(n).fill(0);
  for (let r = n - 1; r >= 0; r--) {
    let sum = mat[r][n];
    for (let c = r + 1; c < n; c++) {
      sum -= mat[r][c] * x[c];
    }
    const val = sum / mat[r][r];
    if (!Number.isFinite(val)) return null;
    x[r] = val;
  }
  return x;
}

function getNum(comp: CircuitComponentInstance, key: string, fallback: number): number {
  const v = Number(comp.params[key]);
  return Number.isFinite(v) ? v : fallback;
}

/**
 * Core Modified Nodal Analysis solver (used directly for DC and inside each transient step).
 */
export function solveMnaCircuit(
  components: CircuitComponentInstance[],
  wires: WireConnection[],
  graph?: CircuitGraph,
  overrides?: SolveStepOverrides
): DcSolveResult {
  const resolvedGraph = graph ?? buildCircuitGraph(components, wires);
  const diagnostics: DiagnosticMessage[] = [...resolvedGraph.diagnostics];

  if (components.length === 0) {
    return {
      ok: false,
      status: 'empty',
      nodeVoltages: {},
      branchResults: {},
      totalSourcePowerW: 0,
      totalDissipatedPowerW: 0,
      kclMaxErrorA: 0,
      iterations: 0,
      matrixSize: 0,
      diagnostics: [
        {
          severity: 'info',
          code: 'EMPTY',
          message: 'Add components or load a starter circuit to run a simulation.',
        },
      ],
    };
  }

  if (!resolvedGraph.hasGround) {
    return {
      ok: false,
      status: 'no-ground',
      nodeVoltages: {},
      branchResults: {},
      totalSourcePowerW: 0,
      totalDissipatedPowerW: 0,
      kclMaxErrorA: 0,
      iterations: 0,
      matrixSize: 0,
      diagnostics,
    };
  }

  const nodeIndex = new Map<number, number>();
  const nonGroundNodes = resolvedGraph.nodeIds.filter((id) => id !== 0);
  nonGroundNodes.forEach((id, idx) => nodeIndex.set(id, idx));
  const numNodes = nonGroundNodes.length;

  // Identify voltage-source branches (V sources, AC sources, ideal ammeters)
  const vSources: { comp: CircuitComponentInstance; pos: number; neg: number; voltage: number }[] = [];
  for (const comp of components) {
    if (comp.type === 'dc-source' || comp.type === 'ac-source') {
      const pos = resolvedGraph.terminalToNode.get(terminalKey(comp.id, 'pos')) ?? -1;
      const neg = resolvedGraph.terminalToNode.get(terminalKey(comp.id, 'neg')) ?? -1;
      if (pos < 0 || neg < 0) continue;
      if (pos === neg) {
        diagnostics.push({
          severity: 'error',
          code: 'SHORTED_SOURCE',
          componentId: comp.id,
          message: `${comp.label} positive and negative terminals are shorted together!`,
          suggestion: 'Place a resistive load between the source terminals.',
        });
        return {
          ok: false,
          status: 'singular',
          nodeVoltages: {},
          branchResults: {},
          totalSourcePowerW: 0,
          totalDissipatedPowerW: 0,
          kclMaxErrorA: 0,
          iterations: 0,
          matrixSize: 0,
          diagnostics,
        };
      }
      const voltage =
        overrides?.voltageSourceValues?.get(comp.id) ??
        (comp.type === 'dc-source'
          ? getNum(comp, 'voltageV', 0)
          : getNum(comp, 'offsetV', 0));
      vSources.push({ comp, pos, neg, voltage });
    } else if (comp.type === 'ammeter') {
      const pos = resolvedGraph.terminalToNode.get(terminalKey(comp.id, 'pos')) ?? -1;
      const neg = resolvedGraph.terminalToNode.get(terminalKey(comp.id, 'neg')) ?? -1;
      if (pos >= 0 && neg >= 0 && pos !== neg) {
        vSources.push({ comp, pos, neg, voltage: 0 });
      }
    }
  }

  const numVs = vSources.length;
  const size = numNodes + numVs;

  // Semiconductor piecewise-linear states
  const semiStates = new Map<string, SemiconductorState>();
  for (const comp of components) {
    if (comp.type === 'diode' || comp.type === 'led' || comp.type === 'zener') {
      semiStates.set(
        comp.id,
        overrides?.initialSemiconductorStates?.get(comp.id) ?? 'off'
      );
    }
  }

  // BJT active-region state (off / active / sat)
  const bjtStates = new Map<string, 'off' | 'active' | 'sat'>();
  for (const comp of components) {
    if (comp.type === 'npn' || comp.type === 'pnp') {
      bjtStates.set(comp.id, 'off');
    }
  }

  const hasNonLinear = semiStates.size > 0 || bjtStates.size > 0;
  const maxIterations = hasNonLinear ? 30 : 1;

  let lastX: number[] | null = null;
  let iterations = 0;

  for (let iter = 0; iter < maxIterations; iter++) {
    iterations = iter + 1;
    const A = Array.from({ length: size }, () => new Array<number>(size).fill(0));
    const b = new Array<number>(size).fill(0);

    const stampG = (n1: number, n2: number, g: number) => {
      if (n1 < 0 || n2 < 0 || g === 0) return;
      const i1 = nodeIndex.get(n1);
      const i2 = nodeIndex.get(n2);
      if (i1 !== undefined) A[i1][i1] += g;
      if (i2 !== undefined) A[i2][i2] += g;
      if (i1 !== undefined && i2 !== undefined) {
        A[i1][i2] -= g;
        A[i2][i1] -= g;
      }
    };

    /** Stamp independent current flowing FROM nFrom TO nTo */
    const stampI = (nFrom: number, nTo: number, amps: number) => {
      if (amps === 0) return;
      const iFrom = nodeIndex.get(nFrom);
      const iTo = nodeIndex.get(nTo);
      if (iFrom !== undefined) b[iFrom] -= amps;
      if (iTo !== undefined) b[iTo] += amps;
    };

    // Tiny Gmin shunt on every non-ground node to prevent singular isolated floating nodes
    for (let i = 0; i < numNodes; i++) {
      A[i][i] += 1 / R_LEAK_STABILIZER;
    }

    // Stamp components
    for (const comp of components) {
      const node = (tid: string) =>
        resolvedGraph.terminalToNode.get(terminalKey(comp.id, tid)) ?? -1;

      if (comp.type === 'resistor') {
        const r = Math.max(0.01, getNum(comp, 'resistanceOhm', 1000));
        stampG(node('a'), node('b'), 1 / r);
      } else if (comp.type === 'potentiometer') {
        const total = Math.max(1, getNum(comp, 'resistanceOhm', 10000));
        const pct = Math.min(99, Math.max(1, getNum(comp, 'wiperPct', 50))) / 100;
        stampG(node('a'), node('w'), 1 / (total * pct));
        stampG(node('w'), node('b'), 1 / (total * (1 - pct)));
      } else if (comp.type === 'capacitor') {
        const companion = overrides?.companions?.get(comp.id);
        if (companion) {
          stampG(node('a'), node('b'), companion.gEq);
          // Companion current iEq flows a -> b in Norton model, i.e. subtract at a, add at b
          stampI(node('b'), node('a'), companion.iEq);
        } else {
          stampG(node('a'), node('b'), 1 / R_OPEN);
        }
      } else if (comp.type === 'inductor') {
        const companion = overrides?.companions?.get(comp.id);
        if (companion) {
          stampG(node('a'), node('b'), companion.gEq);
          stampI(node('a'), node('b'), companion.iEq);
        } else {
          stampG(node('a'), node('b'), 1 / R_CLOSED_SWITCH);
        }
      } else if (comp.type === 'spst-switch') {
        const closed = Boolean(comp.params.closed);
        stampG(node('a'), node('b'), 1 / (closed ? R_CLOSED_SWITCH : R_OPEN));
      } else if (comp.type === 'spdt-switch') {
        const pos = String(comp.params.position ?? 'a');
        stampG(node('com'), node('a'), 1 / (pos === 'a' ? R_CLOSED_SWITCH : R_OPEN));
        stampG(node('com'), node('b'), 1 / (pos === 'b' ? R_CLOSED_SWITCH : R_OPEN));
      } else if (comp.type === 'voltmeter') {
        stampG(node('pos'), node('neg'), 1 / R_OPEN);
      } else if (comp.type === 'current-source') {
        const amps = getNum(comp, 'currentMa', 0) / 1000;
        stampI(node('in'), node('out'), amps);
      } else if (comp.type === 'diode' || comp.type === 'led' || comp.type === 'zener') {
        const st = semiStates.get(comp.id) ?? 'off';
        const vf = getNum(comp, 'forwardDropV', comp.type === 'led' ? 2.0 : 0.7);
        const vz = getNum(comp, 'zenerVoltageV', 5.1);
        const na = node('a');
        const nb = node('b');

        if (st === 'fwd') {
          const g = 1 / R_ON_DIODE;
          stampG(na, nb, g);
          // Model: i = (Va - Vb - Vf) / Ron  => inject current g*Vf from b to a (adds to a, subtracts from b)
          stampI(nb, na, g * vf);
        } else if (st === 'rev' && comp.type === 'zener') {
          const g = 1 / R_ON_ZENER;
          stampG(na, nb, g);
          // Reverse breakdown: Vb - Va >= Vz
          stampI(na, nb, g * vz);
        } else {
          stampG(na, nb, 1 / R_OPEN);
        }
      } else if (comp.type === 'npn' || comp.type === 'pnp') {
        const st = bjtStates.get(comp.id) ?? 'off';
        const beta = Math.max(10, getNum(comp, 'beta', 100));
        const nb = node('b');
        const nc = node('c');
        const ne = node('e');
        if (st === 'off') {
          stampG(nb, ne, 1 / R_OPEN);
          stampG(nc, ne, 1 / R_OPEN);
        } else {
          const gbe = 1 / 100; // 100 ohm base-emitter dynamic resistance
          stampG(nb, ne, gbe);
          if (comp.type === 'npn') {
            stampI(ne, nb, gbe * 0.7);
            if (st === 'sat') {
              stampG(nc, ne, 1 / 2.0);
              stampI(ne, nc, (1 / 2.0) * 0.2);
            } else {
              // Exact linearized transconductance stamp: Ic = gm*(Vb - Ve - 0.7)
              const gm = beta * gbe;
              const icIdx = nodeIndex.get(nc);
              const ibIdx = nodeIndex.get(nb);
              const ieIdx = nodeIndex.get(ne);
              stampG(nc, ne, 1 / 1e5);
              if (icIdx !== undefined) {
                if (ibIdx !== undefined) A[icIdx][ibIdx] += gm;
                if (ieIdx !== undefined) A[icIdx][ieIdx] -= gm;
                b[icIdx] += gm * 0.7;
              }
              if (ieIdx !== undefined) {
                if (ibIdx !== undefined) A[ieIdx][ibIdx] -= gm;
                if (ieIdx !== undefined) A[ieIdx][ieIdx] += gm;
                b[ieIdx] -= gm * 0.7;
              }
            }
          } else {
            stampI(nb, ne, gbe * 0.7);
            if (st === 'sat') {
              stampG(ne, nc, 1 / 2.0);
              stampI(nc, ne, (1 / 2.0) * 0.2);
            } else {
              const gm = beta * gbe;
              const icIdx = nodeIndex.get(nc);
              const ibIdx = nodeIndex.get(nb);
              const ieIdx = nodeIndex.get(ne);
              stampG(ne, nc, 1 / 1e5);
              if (icIdx !== undefined) {
                if (ieIdx !== undefined) A[icIdx][ieIdx] -= gm;
                if (ibIdx !== undefined) A[icIdx][ibIdx] += gm;
                b[icIdx] -= gm * 0.7;
              }
              if (ieIdx !== undefined) {
                if (ieIdx !== undefined) A[ieIdx][ieIdx] += gm;
                if (ibIdx !== undefined) A[ieIdx][ibIdx] -= gm;
                b[ieIdx] += gm * 0.7;
              }
            }
          }
        }
      }
    }

    // Stamp voltage sources (MNA rows numNodes + k)
    vSources.forEach((vs, k) => {
      const row = numNodes + k;
      const ip = nodeIndex.get(vs.pos);
      const ineg = nodeIndex.get(vs.neg);
      if (ip !== undefined) {
        A[ip][row] += 1;
        A[row][ip] += 1;
      }
      if (ineg !== undefined) {
        A[ineg][row] -= 1;
        A[row][ineg] -= 1;
      }
      b[row] = vs.voltage;
    });

    const x = solveLinearSystem(A, b);
    if (!x) {
      diagnostics.push({
        severity: 'error',
        code: 'SINGULAR_MATRIX',
        message: 'Circuit matrix is singular and cannot be solved uniquely.',
        suggestion:
          'Check for parallel voltage sources with different voltages, a shorted voltage source, or an isolated subcircuit without a path to GND.',
      });
      return {
        ok: false,
        status: 'singular',
        nodeVoltages: {},
        branchResults: {},
        totalSourcePowerW: 0,
        totalDissipatedPowerW: 0,
        kclMaxErrorA: 0,
        iterations,
        matrixSize: size,
        diagnostics,
      };
    }

    lastX = x;
    if (!hasNonLinear) break;

    // Check semiconductor state convergence
    let changed = false;
    const vAt = (n: number) => (n === 0 ? 0 : x[nodeIndex.get(n)!] ?? 0);

    for (const comp of components) {
      if (comp.type === 'diode' || comp.type === 'led' || comp.type === 'zener') {
        const na = resolvedGraph.terminalToNode.get(terminalKey(comp.id, 'a')) ?? 0;
        const nb = resolvedGraph.terminalToNode.get(terminalKey(comp.id, 'b')) ?? 0;
        const vab = vAt(na) - vAt(nb);
        const vf = getNum(comp, 'forwardDropV', comp.type === 'led' ? 2.0 : 0.7);
        const vz = getNum(comp, 'zenerVoltageV', 5.1);
        const curState = semiStates.get(comp.id) ?? 'off';
        let nextState: SemiconductorState = curState;

        if (curState === 'off') {
          if (vab > vf) nextState = 'fwd';
          else if (comp.type === 'zener' && -vab > vz) nextState = 'rev';
        } else if (curState === 'fwd') {
          if (vab < vf - 1e-4) nextState = 'off';
        } else if (curState === 'rev') {
          if (-vab < vz - 1e-4) nextState = 'off';
        }

        if (nextState !== curState) {
          semiStates.set(comp.id, nextState);
          changed = true;
        }
      } else if (comp.type === 'npn' || comp.type === 'pnp') {
        const nb = resolvedGraph.terminalToNode.get(terminalKey(comp.id, 'b')) ?? 0;
        const nc = resolvedGraph.terminalToNode.get(terminalKey(comp.id, 'c')) ?? 0;
        const ne = resolvedGraph.terminalToNode.get(terminalKey(comp.id, 'e')) ?? 0;
        const vbe = comp.type === 'npn' ? vAt(nb) - vAt(ne) : vAt(ne) - vAt(nb);
        const vce = comp.type === 'npn' ? vAt(nc) - vAt(ne) : vAt(ne) - vAt(nc);
        const cur = bjtStates.get(comp.id) ?? 'off';
        const beta = Math.max(10, getNum(comp, 'beta', 100));
        let next: 'off' | 'active' | 'sat' = cur;
        if (vbe < 0.65) {
          next = 'off';
        } else if (cur === 'sat') {
          // Stay saturated unless collector current drops below active demand (hysteresis prevents active<->sat chatter)
          const ib = Math.max(0, (vbe - 0.7) / 100);
          const icSat = Math.max(0, (vce - 0.2) / 2.0);
          next = icSat < beta * ib ? 'sat' : 'active';
        } else if (vce < 0.25) {
          next = 'sat';
        } else {
          next = 'active';
        }
        if (next !== cur) {
          bjtStates.set(comp.id, next);
          changed = true;
        }
      }
    }

    if (!changed && iter > 0) break;
  }

  if (!lastX) {
    return {
      ok: false,
      status: 'singular',
      nodeVoltages: {},
      branchResults: {},
      totalSourcePowerW: 0,
      totalDissipatedPowerW: 0,
      kclMaxErrorA: 0,
      iterations,
      matrixSize: size,
      diagnostics,
    };
  }

  // Extract node voltages
  const nodeVoltages: Record<number, number> = { 0: 0 };
  nonGroundNodes.forEach((id, idx) => {
    nodeVoltages[id] = Math.abs(lastX![idx]) < 1e-12 ? 0 : lastX![idx];
  });

  const vSourceCurrents = new Map<string, number>();
  vSources.forEach((vs, k) => {
    // MNA convention: positive current enters + terminal, so delivered = -x[row]
    vSourceCurrents.set(vs.comp.id, lastX![numNodes + k]);
  });

  // Compute branch results, power, and KCL residuals
  const branchResults: Record<string, ComponentResult> = {};
  const kclSum = new Map<number, number>();
  const addKcl = (n: number, ampsLeaving: number) => {
    if (n === 0) return;
    kclSum.set(n, (kclSum.get(n) ?? 0) + ampsLeaving);
  };

  let totalSourcePowerW = 0;
  let totalDissipatedPowerW = 0;

  for (const comp of components) {
    const n = (tid: string) => resolvedGraph.terminalToNode.get(terminalKey(comp.id, tid)) ?? 0;
    const v = (tid: string) => nodeVoltages[n(tid)] ?? 0;

    if (comp.type === 'resistor') {
      const r = Math.max(0.01, getNum(comp, 'resistanceOhm', 1000));
      const vd = v('a') - v('b');
      const cur = vd / r;
      const p = vd * cur;
      addKcl(n('a'), cur);
      addKcl(n('b'), -cur);
      totalDissipatedPowerW += Math.abs(p);
      branchResults[comp.id] = { componentId: comp.id, label: comp.label, type: comp.type, voltageDropV: vd, currentA: cur, powerW: p };
    } else if (comp.type === 'potentiometer') {
      const total = Math.max(1, getNum(comp, 'resistanceOhm', 10000));
      const pct = Math.min(99, Math.max(1, getNum(comp, 'wiperPct', 50))) / 100;
      const i1 = (v('a') - v('w')) / (total * pct);
      const i2 = (v('w') - v('b')) / (total * (1 - pct));
      const p = Math.abs((v('a') - v('w')) * i1) + Math.abs((v('w') - v('b')) * i2);
      addKcl(n('a'), i1);
      addKcl(n('w'), i2 - i1);
      addKcl(n('b'), -i2);
      totalDissipatedPowerW += p;
      branchResults[comp.id] = {
        componentId: comp.id,
        label: comp.label,
        type: comp.type,
        voltageDropV: v('a') - v('b'),
        currentA: i1,
        powerW: p,
        stateLabel: `${Math.round(pct * 100)}% wiper`,
      };
    } else if (comp.type === 'capacitor') {
      const companion = overrides?.companions?.get(comp.id);
      const vd = v('a') - v('b');
      const cur = companion ? companion.gEq * vd - companion.iEq : vd / R_OPEN;
      addKcl(n('a'), cur);
      addKcl(n('b'), -cur);
      branchResults[comp.id] = {
        componentId: comp.id,
        label: comp.label,
        type: comp.type,
        voltageDropV: vd,
        currentA: cur,
        powerW: vd * cur,
        stateLabel: companion ? 'Transient' : 'DC Open',
      };
    } else if (comp.type === 'inductor') {
      const companion = overrides?.companions?.get(comp.id);
      const vd = v('a') - v('b');
      const cur = companion ? companion.gEq * vd + companion.iEq : vd / R_CLOSED_SWITCH;
      addKcl(n('a'), cur);
      addKcl(n('b'), -cur);
      branchResults[comp.id] = {
        componentId: comp.id,
        label: comp.label,
        type: comp.type,
        voltageDropV: vd,
        currentA: cur,
        powerW: vd * cur,
        stateLabel: companion ? 'Transient' : 'DC Short',
      };
    } else if (comp.type === 'spst-switch') {
      const closed = Boolean(comp.params.closed);
      const vd = v('a') - v('b');
      const cur = vd / (closed ? R_CLOSED_SWITCH : R_OPEN);
      addKcl(n('a'), cur);
      addKcl(n('b'), -cur);
      branchResults[comp.id] = {
        componentId: comp.id,
        label: comp.label,
        type: comp.type,
        voltageDropV: vd,
        currentA: cur,
        powerW: Math.abs(vd * cur),
        stateLabel: closed ? 'CLOSED' : 'OPEN',
      };
    } else if (comp.type === 'spdt-switch') {
      const pos = String(comp.params.position ?? 'a');
      const activeTerm = pos === 'a' ? 'a' : 'b';
      const vd = v('com') - v(activeTerm);
      const cur = vd / R_CLOSED_SWITCH;
      addKcl(n('com'), cur);
      addKcl(n(activeTerm), -cur);
      branchResults[comp.id] = {
        componentId: comp.id,
        label: comp.label,
        type: comp.type,
        voltageDropV: vd,
        currentA: cur,
        powerW: Math.abs(vd * cur),
        stateLabel: `Throw ${pos.toUpperCase()}`,
      };
    } else if (comp.type === 'dc-source' || comp.type === 'ac-source') {
      const vd = v('pos') - v('neg');
      const iBranch = vSourceCurrents.get(comp.id) ?? 0;
      const delivered = -iBranch * vd;
      addKcl(n('pos'), iBranch);
      addKcl(n('neg'), -iBranch);
      if (delivered > 0) totalSourcePowerW += delivered;
      else totalDissipatedPowerW += Math.abs(delivered);
      branchResults[comp.id] = {
        componentId: comp.id,
        label: comp.label,
        type: comp.type,
        voltageDropV: vd,
        currentA: -iBranch, // Positive when delivering out of + terminal
        powerW: delivered,
        stateLabel: 'Source',
      };
    } else if (comp.type === 'current-source') {
      const amps = getNum(comp, 'currentMa', 0) / 1000;
      const vd = v('out') - v('in');
      const delivered = amps * vd;
      addKcl(n('out'), -amps);
      addKcl(n('in'), amps);
      if (delivered > 0) totalSourcePowerW += delivered;
      else totalDissipatedPowerW += Math.abs(delivered);
      branchResults[comp.id] = {
        componentId: comp.id,
        label: comp.label,
        type: comp.type,
        voltageDropV: vd,
        currentA: amps,
        powerW: delivered,
        stateLabel: 'Source',
      };
    } else if (comp.type === 'diode' || comp.type === 'led' || comp.type === 'zener') {
      const st = semiStates.get(comp.id) ?? 'off';
      const vf = getNum(comp, 'forwardDropV', comp.type === 'led' ? 2.0 : 0.7);
      const vz = getNum(comp, 'zenerVoltageV', 5.1);
      const vd = v('a') - v('b');
      let cur = 0;
      if (st === 'fwd') cur = Math.max(0, (vd - vf) / R_ON_DIODE);
      else if (st === 'rev' && comp.type === 'zener') cur = -Math.max(0, (-vd - vz) / R_ON_ZENER);
      else cur = vd / R_OPEN;
      addKcl(n('a'), cur);
      addKcl(n('b'), -cur);
      totalDissipatedPowerW += Math.abs(vd * cur);
      branchResults[comp.id] = {
        componentId: comp.id,
        label: comp.label,
        type: comp.type,
        voltageDropV: vd,
        currentA: cur,
        powerW: Math.abs(vd * cur),
        stateLabel:
          st === 'fwd'
            ? comp.type === 'led'
              ? `ON (${(cur * 1000).toFixed(1)} mA)`
              : 'FORWARD ON'
            : st === 'rev'
            ? 'ZENER REG'
            : 'OFF',
      };
    } else if (comp.type === 'npn' || comp.type === 'pnp') {
      const st = bjtStates.get(comp.id) ?? 'off';
      const vce = comp.type === 'npn' ? v('c') - v('e') : v('e') - v('c');
      const vbe = comp.type === 'npn' ? v('b') - v('e') : v('e') - v('b');
      const ib = st === 'off' ? 0 : Math.max(0, (vbe - 0.7) / 100);
      const ic =
        st === 'off'
          ? 0
          : st === 'sat'
          ? Math.max(0, (vce - 0.2) / 2.0)
          : getNum(comp, 'beta', 100) * ib;
      addKcl(n('b'), comp.type === 'npn' ? ib : -ib);
      addKcl(n('c'), comp.type === 'npn' ? ic : -ic);
      addKcl(n('e'), comp.type === 'npn' ? -(ic + ib) : ic + ib);
      totalDissipatedPowerW += Math.abs(vce * ic) + Math.abs(vbe * ib);
      branchResults[comp.id] = {
        componentId: comp.id,
        label: comp.label,
        type: comp.type,
        voltageDropV: vce,
        currentA: ic,
        powerW: Math.abs(vce * ic),
        stateLabel: st.toUpperCase(),
      };
    } else if (comp.type === 'ammeter') {
      const iBranch = vSourceCurrents.get(comp.id) ?? 0;
      addKcl(n('pos'), iBranch);
      addKcl(n('neg'), -iBranch);
      branchResults[comp.id] = {
        componentId: comp.id,
        label: comp.label,
        type: comp.type,
        voltageDropV: 0,
        currentA: iBranch,
        powerW: 0,
        stateLabel: 'Series Sense',
      };
    } else if (comp.type === 'voltmeter') {
      branchResults[comp.id] = {
        componentId: comp.id,
        label: comp.label,
        type: comp.type,
        voltageDropV: v('pos') - v('neg'),
        currentA: (v('pos') - v('neg')) / R_OPEN,
        powerW: 0,
        stateLabel: 'High-Z Sense',
      };
    } else if (comp.type === 'oscilloscope-probe') {
      branchResults[comp.id] = {
        componentId: comp.id,
        label: comp.label,
        type: comp.type,
        voltageDropV: v('tip'),
        currentA: 0,
        powerW: 0,
        stateLabel: String(comp.params.channel ?? 'CH1'),
      };
    }
  }

  let kclMaxErrorA = 0;
  for (const err of kclSum.values()) {
    kclMaxErrorA = Math.max(kclMaxErrorA, Math.abs(err));
  }

  return {
    ok: true,
    status: 'solved',
    nodeVoltages,
    branchResults,
    totalSourcePowerW,
    totalDissipatedPowerW,
    kclMaxErrorA,
    iterations,
    matrixSize: size,
    diagnostics,
  };
}
