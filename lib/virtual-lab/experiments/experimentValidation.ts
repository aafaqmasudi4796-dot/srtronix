import type {
  CircuitComponentInstance,
  DcSolveResult,
  TransientSolveResult,
} from '@/lib/virtual-lab/circuits/types';
import type { ExperimentTheoryRow, LabExperimentDef } from './experimentTypes';

function param(components: CircuitComponentInstance[], id: string, key: string, fb = 0): number {
  const c = components.find((item) => item.id === id);
  const v = Number(c?.params[key]);
  return Number.isFinite(v) ? v : fb;
}

/**
 * Compute live Theoretical vs Simulated comparisons using exact analytical
 * electronics equations against real MNA / Trapezoidal solver results.
 */
export function computeTheoryComparison(
  exp: LabExperimentDef,
  components: CircuitComponentInstance[],
  dc: DcSolveResult | null,
  tr: TransientSolveResult | null
): ExperimentTheoryRow[] {
  if (exp.slug === 'ohms-law' && dc?.ok) {
    const v = param(components, 'v1', 'voltageV', 12);
    const r = param(components, 'r1', 'resistanceOhm', 240);
    return [
      {
        label: 'Loop Current (AM1)',
        simulated: (dc.branchResults.am1?.currentA ?? 0) * 1000,
        theoretical: (v / r) * 1000,
        unit: 'mA',
        formulaNote: 'I = V / R',
      },
      {
        label: 'Load Power (R1)',
        simulated: (dc.branchResults.r1?.powerW ?? 0) * 1000,
        theoretical: ((v * v) / r) * 1000,
        unit: 'mW',
        formulaNote: 'P = V² / R',
      },
    ];
  }

  if (exp.slug === 'series-parallel-resistors' && dc?.ok) {
    const v = param(components, 'v1', 'voltageV', 12);
    const r1 = param(components, 'r1', 'resistanceOhm', 1000);
    const r2 = param(components, 'r2', 'resistanceOhm', 2000);
    const iTheo = v / (r1 + r2);
    return [
      {
        label: 'Series Current',
        simulated: (dc.branchResults.r1?.currentA ?? 0) * 1000,
        theoretical: iTheo * 1000,
        unit: 'mA',
        formulaNote: 'I = V / (R1 + R2)',
      },
      {
        label: 'R1 Voltage Drop',
        simulated: dc.branchResults.r1?.voltageDropV ?? 0,
        theoretical: iTheo * r1,
        unit: 'V',
        formulaNote: 'V1 = I × R1',
      },
      {
        label: 'R2 Voltage Drop',
        simulated: dc.branchResults.r2?.voltageDropV ?? 0,
        theoretical: iTheo * r2,
        unit: 'V',
        formulaNote: 'V2 = I × R2',
      },
    ];
  }

  if (exp.slug === 'kirchhoffs-voltage-law' && dc?.ok) {
    const v = param(components, 'v1', 'voltageV', 12);
    const sumDrops =
      (dc.branchResults.r1?.voltageDropV ?? 0) +
      (dc.branchResults.r2?.voltageDropV ?? 0) +
      (dc.branchResults.r3?.voltageDropV ?? 0);
    return [
      {
        label: 'Sum of Drops (V1+V2+V3)',
        simulated: sumDrops,
        theoretical: v,
        unit: 'V',
        formulaNote: 'ΣV_drop = V_source (KVL)',
      },
    ];
  }

  if (exp.slug === 'kirchhoffs-current-law' && dc?.ok) {
    const v = param(components, 'v1', 'voltageV', 12);
    const r1 = param(components, 'r1', 'resistanceOhm', 1000);
    const r2 = param(components, 'r2', 'resistanceOhm', 2000);
    const r3 = param(components, 'r3', 'resistanceOhm', 4000);
    const sumI =
      ((dc.branchResults.r1?.currentA ?? 0) +
        (dc.branchResults.r2?.currentA ?? 0) +
        (dc.branchResults.r3?.currentA ?? 0)) *
      1000;
    return [
      {
        label: 'Total Branch Current',
        simulated: sumI,
        theoretical: (v / r1 + v / r2 + v / r3) * 1000,
        unit: 'mA',
        formulaNote: 'I_tot = I1 + I2 + I3 (KCL)',
      },
    ];
  }

  if (exp.slug === 'voltage-divider' && dc?.ok) {
    const v = param(components, 'v1', 'voltageV', 10);
    const r1 = param(components, 'r1', 'resistanceOhm', 1000);
    const r2 = param(components, 'r2', 'resistanceOhm', 1000);
    return [
      {
        label: 'Output Voltage (P1)',
        simulated: dc.branchResults.p1?.voltageDropV ?? 0,
        theoretical: (v * r2) / (r1 + r2),
        unit: 'V',
        formulaNote: 'Vout = Vin × R2/(R1+R2)',
      },
    ];
  }

  if (exp.slug === 'led-current-limiting' && dc?.ok) {
    const v = param(components, 'v1', 'voltageV', 5);
    const r = param(components, 'r1', 'resistanceOhm', 150);
    const vf = param(components, 'led1', 'forwardDropV', 2.0);
    const theoMa = Math.max(0, (v - vf) / r) * 1000;
    return [
      {
        label: 'LED Current',
        simulated: (dc.branchResults.led1?.currentA ?? 0) * 1000,
        theoretical: theoMa,
        unit: 'mA',
        formulaNote: 'I ≈ (Vs − Vf) / R',
      },
    ];
  }

  if (exp.slug === 'rc-charging-discharging' && tr?.ok && tr.samples.length > 0) {
    const v = param(components, 'v1', 'voltageV', 5);
    const r = param(components, 'r1', 'resistanceOhm', 1000);
    const c = param(components, 'c1', 'capacitanceUf', 10) * 1e-6;
    const tau = r * c;
    const sample = tr.samples.find((s) => s.t >= tau) ?? tr.samples[tr.samples.length - 1];
    const capV = Object.entries(sample.nodeVoltages)
      .filter(([k]) => Number(k) !== 0)
      .map(([, val]) => val)
      .find((val) => val >= 0 && val < v - 0.01) ?? 0;
    return [
      {
        label: `Vc at t = τ (${(tau * 1000).toFixed(1)} ms)`,
        simulated: capV,
        theoretical: v * (1 - Math.exp(-sample.t / tau)),
        unit: 'V',
        formulaNote: 'Vs(1 − e^(−t/τ))',
      },
    ];
  }

  if (exp.slug === 'rl-transient-response' && tr?.ok && tr.samples.length > 0) {
    const v = param(components, 'v1', 'voltageV', 10);
    const r = param(components, 'r1', 'resistanceOhm', 100);
    const l = param(components, 'l1', 'inductanceMh', 100) * 1e-3;
    const tau = l / r;
    const sample = tr.samples.find((s) => s.t >= tau) ?? tr.samples[tr.samples.length - 1];
    return [
      {
        label: `IL at t = τ (${(tau * 1000).toFixed(2)} ms)`,
        simulated: (sample.componentCurrents.l1 ?? 0) * 1000,
        theoretical: (v / r) * (1 - Math.exp(-sample.t / tau)) * 1000,
        unit: 'mA',
        formulaNote: '(V/R)(1 − e^(−t/τ))',
      },
    ];
  }

  if (exp.slug === 'diode-characteristics' && dc?.ok) {
    const v = param(components, 'v1', 'voltageV', 5);
    const r = param(components, 'r1', 'resistanceOhm', 330);
    const vf = param(components, 'd1', 'forwardDropV', 0.7);
    return [
      {
        label: 'Diode Current (AM1)',
        simulated: (dc.branchResults.am1?.currentA ?? 0) * 1000,
        theoretical: Math.max(0, (v - vf) / r) * 1000,
        unit: 'mA',
        formulaNote: 'I ≈ (Vs − Vf) / R',
      },
    ];
  }

  if (exp.slug === 'ac-signal-analysis-frequency-response' && tr?.ok && tr.samples.length > 10) {
    const amp = param(components, 'vac1', 'amplitudeVp', 5);
    const f = param(components, 'vac1', 'frequencyHz', 1000);
    const r = param(components, 'r1', 'resistanceOhm', 1000);
    const c = param(components, 'c1', 'capacitanceUf', 0.159) * 1e-6;
    const fc = 1 / (2 * Math.PI * r * c);
    const theoPeak = amp / Math.sqrt(1 + Math.pow(f / fc, 2));
    // Measure steady-state peak in last half of simulation
    const tail = tr.samples.slice(Math.floor(tr.samples.length * 0.5));
    const maxV = Math.max(
      ...tail.map((s) => {
        const vals = Object.entries(s.nodeVoltages)
          .filter(([k]) => Number(k) !== 0)
          .map(([, val]) => Math.abs(val));
        return vals.length >= 2 ? vals[vals.length - 1] : vals[0] ?? 0;
      })
    );
    return [
      {
        label: `Filter Output Peak (fc=${fc.toFixed(0)} Hz)`,
        simulated: maxV,
        theoretical: theoPeak,
        unit: 'Vp',
        formulaNote: 'Vin / √(1 + (f/fc)²)',
      },
    ];
  }

  return [];
}
