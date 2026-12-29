export type DmmMode = 'DCV' | 'ACV' | 'DCI' | 'RES' | 'CONT' | 'DIODE';

export type DmmRange = 'AUTO' | '200m' | '2' | '20' | '200' | '1000';

export interface DmmTestTarget {
  id: string;
  label: string;
  category: 'Voltage Source' | 'Current Loop' | 'Resistance' | 'Semiconductor' | 'Open/Short';
  description: string;
  dcVoltageV: number;
  acVoltageVrms: number;
  dcCurrentA: number;
  resistanceOhm: number | null; // null = open / OL
  diodeForwardV: number | null; // forward drop if PN junction
  compatibleModes: DmmMode[];
}

export interface DmmMeasurementResult {
  displayValue: string;
  unit: string;
  rawValue: number | null;
  overload: boolean;
  continuityBeep: boolean;
  activeRangeLabel: string;
  statusNote: string;
  formulaNote: string;
}

export const DMM_MODE_META: Record<
  DmmMode,
  { label: string; shortLabel: string; unit: string; description: string }
> = {
  DCV: {
    label: 'DC Voltage',
    shortLabel: 'V⎓',
    unit: 'V',
    description: 'Measures steady DC potential difference relative to COM.',
  },
  ACV: {
    label: 'AC Voltage (True RMS)',
    shortLabel: 'V∼',
    unit: 'Vrms',
    description: 'Measures True-RMS alternating voltage (blocks DC offset).',
  },
  DCI: {
    label: 'DC Current',
    shortLabel: 'A⎓',
    unit: 'A',
    description: 'Measures series branch current passing through the meter shunt.',
  },
  RES: {
    label: 'Resistance',
    shortLabel: 'Ω',
    unit: 'Ω',
    description: 'Injects known test current to compute R = V / I (power off).',
  },
  CONT: {
    label: 'Continuity Test',
    shortLabel: ')))',
    unit: 'Ω',
    description: 'Audible tone triggers when measured resistance < 50 Ω.',
  },
  DIODE: {
    label: 'Diode Check',
    shortLabel: '→|−',
    unit: 'V',
    description: 'Measures forward voltage drop across a PN semiconductor junction.',
  },
};

export const DMM_TEST_TARGETS: DmmTestTarget[] = [
  {
    id: 'usb-5v',
    label: 'USB 5V Logic Rail',
    category: 'Voltage Source',
    description: 'Regulated 5.00 V DC supply rail with 18 mVrms ripple.',
    dcVoltageV: 5.012,
    acVoltageVrms: 0.018,
    dcCurrentA: 0.245,
    resistanceOhm: null,
    diodeForwardV: null,
    compatibleModes: ['DCV', 'ACV', 'DCI'],
  },
  {
    id: 'aa-cell',
    label: '1.5V Alkaline Cell',
    category: 'Voltage Source',
    description: 'Fresh single-cell AA battery (~1.54 V open circuit).',
    dcVoltageV: 1.542,
    acVoltageVrms: 0.0,
    dcCurrentA: 0.0,
    resistanceOhm: null,
    diodeForwardV: null,
    compatibleModes: ['DCV'],
  },
  {
    id: 'psu-live',
    label: 'Live DC Power Supply',
    category: 'Voltage Source',
    description: 'Reads live CV/CC voltage, current, load resistance & ripple straight from the DC Power Supply tab.',
    dcVoltageV: 12.0,
    acVoltageVrms: 0.001,
    dcCurrentA: 0.12,
    resistanceOhm: 100,
    diodeForwardV: null,
    compatibleModes: ['DCV', 'ACV', 'DCI', 'RES'],
  },
  {
    id: 'psu-12v',
    label: '12V Bench Rail (Live)',
    category: 'Voltage Source',
    description: 'DC power supply delivering 12.0 V into a 47 Ω load (255 mA).',
    dcVoltageV: 12.0,
    acVoltageVrms: 0.012,
    dcCurrentA: 12.0 / 47,
    resistanceOhm: null,
    diodeForwardV: null,
    compatibleModes: ['DCV', 'ACV', 'DCI'],
  },
  {
    id: 'ac-transformer',
    label: '12V AC Secondary',
    category: 'Voltage Source',
    description: 'Low-voltage transformer secondary (12.6 Vrms @ 50 Hz).',
    dcVoltageV: 0.0,
    acVoltageVrms: 12.6,
    dcCurrentA: 0.0,
    resistanceOhm: null,
    diodeForwardV: null,
    compatibleModes: ['DCV', 'ACV'],
  },
  {
    id: 'sig-gen-live',
    label: 'Live Function Generator',
    category: 'Voltage Source',
    description: 'Reads the live output currently configured in the Signal Generator.',
    dcVoltageV: 0,
    acVoltageVrms: 1.768,
    dcCurrentA: 0,
    resistanceOhm: null,
    diodeForwardV: null,
    compatibleModes: ['DCV', 'ACV'],
  },
  {
    id: 'led-loop',
    label: '5V LED Current Loop',
    category: 'Current Loop',
    description: 'Red LED (Vf = 2.0 V) in series with 220 Ω resistor on 5 V rail.',
    dcVoltageV: 5.0,
    acVoltageVrms: 0.0,
    dcCurrentA: (5.0 - 2.0) / 220, // ~13.64 mA
    resistanceOhm: 220,
    diodeForwardV: 1.98,
    compatibleModes: ['DCV', 'DCI', 'RES', 'DIODE'],
  },
  {
    id: 'res-330',
    label: '330 Ω Carbon Resistor',
    category: 'Resistance',
    description: 'Standard ±5% resistor measured out of circuit.',
    dcVoltageV: 0,
    acVoltageVrms: 0,
    dcCurrentA: 0,
    resistanceOhm: 331.4,
    diodeForwardV: null,
    compatibleModes: ['RES', 'CONT'],
  },
  {
    id: 'res-1k',
    label: '1.0 kΩ Metal Film Resistor',
    category: 'Resistance',
    description: 'Precision ±1% resistor measured out of circuit.',
    dcVoltageV: 0,
    acVoltageVrms: 0,
    dcCurrentA: 0,
    resistanceOhm: 998.6,
    diodeForwardV: null,
    compatibleModes: ['RES', 'CONT'],
  },
  {
    id: 'res-47k',
    label: '47 kΩ Pull-Up Resistor',
    category: 'Resistance',
    description: 'High-value logic pull-up resistor.',
    dcVoltageV: 0,
    acVoltageVrms: 0,
    dcCurrentA: 0,
    resistanceOhm: 46890,
    diodeForwardV: null,
    compatibleModes: ['RES', 'CONT'],
  },
  {
    id: 'jumper-short',
    label: 'PCB Trace / Jumper Wire',
    category: 'Open/Short',
    description: 'Low-impedance copper connection (~0.24 Ω lead + trace).',
    dcVoltageV: 0,
    acVoltageVrms: 0,
    dcCurrentA: 0,
    resistanceOhm: 0.24,
    diodeForwardV: 0.0,
    compatibleModes: ['RES', 'CONT', 'DIODE'],
  },
  {
    id: 'open-circuit',
    label: 'Open Probes (Air)',
    category: 'Open/Short',
    description: 'Probes not touching a circuit — infinite resistance.',
    dcVoltageV: 0,
    acVoltageVrms: 0,
    dcCurrentA: 0,
    resistanceOhm: null,
    diodeForwardV: null,
    compatibleModes: ['DCV', 'ACV', 'DCI', 'RES', 'CONT', 'DIODE'],
  },
  {
    id: 'si-diode',
    label: '1N4007 Silicon Diode (Forward)',
    category: 'Semiconductor',
    description: 'Typical silicon PN junction forward-biased at ~0.68 V.',
    dcVoltageV: 0,
    acVoltageVrms: 0,
    dcCurrentA: 0,
    resistanceOhm: null,
    diodeForwardV: 0.684,
    compatibleModes: ['DIODE', 'CONT', 'RES'],
  },
];

function getManualLimit(range: DmmRange): number {
  switch (range) {
    case '200m':
      return 0.2;
    case '2':
      return 2;
    case '20':
      return 20;
    case '200':
      return 200;
    case '1000':
      return 1000;
    default:
      return Infinity;
  }
}

export function formatOhm(ohms: number): { text: string; unit: string } {
  if (ohms >= 1_000_000) return { text: (ohms / 1_000_000).toFixed(3), unit: 'MΩ' };
  if (ohms >= 1_000) return { text: (ohms / 1_000).toFixed(3), unit: 'kΩ' };
  return { text: ohms.toFixed(2), unit: 'Ω' };
}

/**
 * Evaluate a realistic Digital Multimeter reading including range limits,
 * overload ('OL'), continuity threshold (< 50 Ω), and reversed probe polarity.
 */
export function evaluateMultimeter(
  mode: DmmMode,
  range: DmmRange,
  target: DmmTestTarget,
  reversedProbes = false,
  customResistorOhm?: number | null,
  liveGen?: { active: boolean; dcOffsetV: number; acRmsV: number },
  livePsu?: { outputOn: boolean; vOutV: number; iOutA: number; rippleMvpp: number; loadOhm: number | null; mode: 'OFF' | 'CV' | 'CC' }
): DmmMeasurementResult {
  const polarity = reversedProbes ? -1 : 1;

  // Apply live generator or live DC Power Supply values when selected
  let dcV = target.dcVoltageV;
  let acV = target.acVoltageVrms;
  let dcI = target.dcCurrentA;
  let res = target.resistanceOhm;
  const diodeV = target.diodeForwardV;

  if (target.id === 'sig-gen-live' && liveGen) {
    dcV = liveGen.active ? liveGen.dcOffsetV : 0;
    acV = liveGen.active ? liveGen.acRmsV : 0;
  } else if (target.id === 'psu-live' && livePsu) {
    dcV = livePsu.outputOn ? livePsu.vOutV : 0;
    acV = livePsu.outputOn ? livePsu.rippleMvpp / (1000 * 2 * Math.SQRT2) : 0;
    dcI = livePsu.outputOn ? livePsu.iOutA : 0;
    res = livePsu.loadOhm;
  } else if (customResistorOhm !== undefined && customResistorOhm !== null) {
    res = Math.max(0.05, customResistorOhm);
  }

  if (mode === 'DCV') {
    const val = dcV * polarity;
    const limit = getManualLimit(range);
    if (range !== 'AUTO' && Math.abs(val) > limit) {
      return {
        displayValue: 'OL',
        unit: 'V',
        rawValue: val,
        overload: true,
        continuityBeep: false,
        activeRangeLabel: `${range} V`,
        statusNote: 'Input exceeds selected manual range. Switch to a higher range or AUTO.',
        formulaNote: 'DCV measures mean potential V(red) − V(black).',
      };
    }

    if (range === '200m' || (range === 'AUTO' && Math.abs(val) < 0.2 && Math.abs(val) > 0)) {
      return {
        displayValue: (val * 1000).toFixed(1),
        unit: 'mV',
        rawValue: val,
        overload: false,
        continuityBeep: false,
        activeRangeLabel: range === 'AUTO' ? 'AUTO (200 mV)' : '200 mV',
        statusNote: reversedProbes ? 'Negative polarity: probes swapped.' : 'DC coupled measurement.',
        formulaNote: 'DCV measures mean potential V(red) − V(black).',
      };
    }

    const activeRange =
      range === 'AUTO'
        ? Math.abs(val) < 2
          ? 'AUTO (2 V)'
          : Math.abs(val) < 20
          ? 'AUTO (20 V)'
          : 'AUTO (200 V)'
        : `${range} V`;

    return {
      displayValue: val.toFixed(Math.abs(val) < 20 ? 3 : 2),
      unit: 'V',
      rawValue: val,
      overload: false,
      continuityBeep: false,
      activeRangeLabel: activeRange,
      statusNote: reversedProbes ? 'Negative reading confirms reversed probe polarity.' : 'High-impedance 10 MΩ input.',
      formulaNote: 'DCV measures mean potential V(red) − V(black).',
    };
  }

  if (mode === 'ACV') {
    const val = Math.max(0, acV);
    const limit = getManualLimit(range);
    if (range !== 'AUTO' && val > limit) {
      return {
        displayValue: 'OL',
        unit: 'Vrms',
        rawValue: val,
        overload: true,
        continuityBeep: false,
        activeRangeLabel: `${range} V`,
        statusNote: 'AC RMS voltage exceeds selected range.',
        formulaNote: 'Vrms = √(1/T ∫ v_ac²(t) dt) · DC offset is blocked.',
      };
    }

    if (range === '200m' || (range === 'AUTO' && val < 0.2 && val > 0)) {
      return {
        displayValue: (val * 1000).toFixed(1),
        unit: 'mVrms',
        rawValue: val,
        overload: false,
        continuityBeep: false,
        activeRangeLabel: range === 'AUTO' ? 'AUTO (200 mV)' : '200 mV',
        statusNote: 'True-RMS AC coupled reading.',
        formulaNote: 'Vrms = Vp / √2 for a pure sine wave.',
      };
    }

    return {
      displayValue: val.toFixed(3),
      unit: 'Vrms',
      rawValue: val,
      overload: false,
      continuityBeep: false,
      activeRangeLabel: range === 'AUTO' ? 'AUTO (20 V)' : `${range} V`,
      statusNote: val === 0 ? 'Pure DC or no AC component detected.' : 'True-RMS AC coupled reading.',
      formulaNote: 'Vrms = Vp / √2 for a pure sine wave.',
    };
  }

  if (mode === 'DCI') {
    const val = dcI * polarity;
    const limit = getManualLimit(range);
    if (range !== 'AUTO' && Math.abs(val) > limit) {
      return {
        displayValue: 'OL',
        unit: 'A',
        rawValue: val,
        overload: true,
        continuityBeep: false,
        activeRangeLabel: `${range} A`,
        statusNote: 'Current exceeds selected manual range. Switch to a higher range or AUTO.',
        formulaNote: 'I = V / R (always connect ammeter in series).',
      };
    }

    if (Math.abs(val) < 0.0001) {
      return {
        displayValue: '0.00',
        unit: 'mA',
        rawValue: 0,
        overload: false,
        continuityBeep: false,
        activeRangeLabel: range === 'AUTO' ? 'AUTO (200 mA)' : `${range} A`,
        statusNote: 'No series current flowing through shunt. Connect DMM in series with a live load.',
        formulaNote: 'I = V / R (always connect ammeter in series).',
      };
    }

    if (range === '200m' || (range === 'AUTO' && Math.abs(val) < 0.2)) {
      return {
        displayValue: (val * 1000).toFixed(2),
        unit: 'mA',
        rawValue: val,
        overload: false,
        continuityBeep: false,
        activeRangeLabel: range === 'AUTO' ? 'AUTO (200 mA)' : '200 mA',
        statusNote: reversedProbes ? 'Current flowing COM → mA.' : 'Series branch current.',
        formulaNote: 'I = V / R.',
      };
    }

    return {
      displayValue: val.toFixed(3),
      unit: 'A',
      rawValue: val,
      overload: false,
      continuityBeep: false,
      activeRangeLabel: range === 'AUTO' ? 'AUTO (10 A)' : `${range} A`,
      statusNote: 'High-current shunt path active.',
      formulaNote: 'I = V / R (Pshunt = I² · Rshunt).',
    };
  }

  if (mode === 'RES') {
    if (res === null) {
      return {
        displayValue: 'OL',
        unit: 'Ω',
        rawValue: null,
        overload: true,
        continuityBeep: false,
        activeRangeLabel: 'AUTO (20 MΩ)',
        statusNote: 'Open circuit or powered node — isolate power before measuring resistance.',
        formulaNote: 'R = Vtest / Itest (always measure unpowered components).',
      };
    }
    const fmt = formatOhm(res);
    return {
      displayValue: fmt.text,
      unit: fmt.unit,
      rawValue: res,
      overload: false,
      continuityBeep: false,
      activeRangeLabel: res < 200 ? 'AUTO (200 Ω)' : res < 2000 ? 'AUTO (2 kΩ)' : 'AUTO (200 kΩ)',
      statusNote: 'Two-wire resistance measurement (power disconnected).',
      formulaNote: 'R = Vtest / Itest.',
    };
  }

  if (mode === 'CONT') {
    if (res === null || res > 2000) {
      return {
        displayValue: 'OL',
        unit: 'Ω',
        rawValue: res,
        overload: true,
        continuityBeep: false,
        activeRangeLabel: 'CONT (<50 Ω)',
        statusNote: 'No continuity — path is open or high impedance.',
        formulaNote: 'Buzzer sounds when R < 50 Ω.',
      };
    }
    const beep = res < 50;
    return {
      displayValue: res.toFixed(2),
      unit: 'Ω',
      rawValue: res,
      overload: false,
      continuityBeep: beep,
      activeRangeLabel: 'CONT (<50 Ω)',
      statusNote: beep ? 'CONTINUITY OK — low-resistance path detected.' : 'High resistance — buzzer silent (> 50 Ω).',
      formulaNote: 'Buzzer threshold: R < 50 Ω.',
    };
  }

  // DIODE mode
  if (diodeV === null || reversedProbes) {
    return {
      displayValue: 'OL',
      unit: 'V',
      rawValue: null,
      overload: true,
      continuityBeep: false,
      activeRangeLabel: 'DIODE (3.0 V)',
      statusNote: reversedProbes && diodeV !== null
        ? 'Reverse-biased junction blocks current (expected for a good diode).'
        : 'Open or non-semiconductor path.',
      formulaNote: 'Typical forward drop: Si ≈ 0.6–0.7 V · LED ≈ 1.8–3.2 V.',
    };
  }

  return {
    displayValue: diodeV.toFixed(3),
    unit: 'V',
    rawValue: diodeV,
    overload: false,
    continuityBeep: diodeV < 0.05,
    activeRangeLabel: 'DIODE (3.0 V)',
    statusNote:
      diodeV < 0.05
        ? 'Shorted junction / zero-ohm path detected!'
        : `Forward voltage drop ≈ ${diodeV.toFixed(2)} V (healthy junction).`,
    formulaNote: 'Typical forward drop: Si ≈ 0.6–0.7 V · LED ≈ 1.8–3.2 V.',
  };
}
