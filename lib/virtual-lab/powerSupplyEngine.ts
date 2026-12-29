export type PsuLoadMode = 'resistor' | 'open' | 'short' | 'led-strip' | 'motor';

export interface PowerSupplySettings {
  voltageSetV: number;  // 0..30 V
  currentLimitA: number; // 0.05..5.0 A
  outputOn: boolean;
  loadMode: PsuLoadMode;
  loadResistanceOhm: number; // 1..1000 Ω
}

export interface PowerSupplyReading {
  mode: 'OFF' | 'CV' | 'CC';
  vOutV: number;
  iOutA: number;
  powerW: number;
  effectiveLoadOhm: number | null;
  rippleMvpp: number;
  efficiencyPct: number;
  thermalNote: string;
}

export const DEFAULT_PSU_SETTINGS: PowerSupplySettings = {
  voltageSetV: 12.0,
  currentLimitA: 1.5,
  outputOn: true,
  loadMode: 'resistor',
  loadResistanceOhm: 100,
};

export const PSU_LOAD_PRESETS: {
  id: PsuLoadMode;
  label: string;
  description: string;
  defaultResistance?: number;
}[] = [
  { id: 'resistor', label: 'Variable Resistor', description: 'Ohmic load (1 Ω – 1000 Ω).' },
  { id: 'open', label: 'Open Circuit', description: 'No load attached (I = 0 A).', defaultResistance: Infinity },
  { id: 'short', label: 'Short Circuit', description: '0.15 Ω fault — tests CC protection!', defaultResistance: 0.15 },
  { id: 'led-strip', label: '12V LED Load (24 Ω)', description: 'Approx. 500 mA @ 12 V.', defaultResistance: 24 },
  { id: 'motor', label: 'DC Motor (10 Ω)', description: 'Heavy startup load — observe CV→CC.', defaultResistance: 10 },
];

/**
 * Compute real Constant-Voltage (CV) / Constant-Current (CC) bench supply regulation:
 *   I_ideal = V_set / R_load
 *   If I_ideal <= I_limit -> CV mode: V_out = V_set, I_out = I_ideal
 *   Else                 -> CC mode: I_out = I_limit, V_out = I_limit * R_load
 */
export function calculatePowerSupplyOutput(
  settings: PowerSupplySettings
): PowerSupplyReading {
  if (!settings.outputOn) {
    return {
      mode: 'OFF',
      vOutV: 0,
      iOutA: 0,
      powerW: 0,
      effectiveLoadOhm:
        settings.loadMode === 'open'
          ? null
          : settings.loadMode === 'short'
          ? 0.15
          : settings.loadMode === 'led-strip'
          ? 24
          : settings.loadMode === 'motor'
          ? 10
          : settings.loadResistanceOhm,
      rippleMvpp: 0,
      efficiencyPct: 0,
      thermalNote: 'Output relay open (safe standby).',
    };
  }

  let rLoad: number | null;
  if (settings.loadMode === 'open') rLoad = null;
  else if (settings.loadMode === 'short') rLoad = 0.15;
  else if (settings.loadMode === 'led-strip') rLoad = 24;
  else if (settings.loadMode === 'motor') rLoad = 10;
  else rLoad = Math.max(0.5, settings.loadResistanceOhm);

  const vSet = Math.max(0, Math.min(30, settings.voltageSetV));
  const iLim = Math.max(0.05, Math.min(5, settings.currentLimitA));

  if (rLoad === null) {
    return {
      mode: 'CV',
      vOutV: vSet,
      iOutA: 0,
      powerW: 0,
      effectiveLoadOhm: null,
      rippleMvpp: 0.4,
      efficiencyPct: 0,
      thermalNote: 'No load current — regulator idling cool.',
    };
  }

  const iDemand = vSet / rLoad;
  const isCurrentLimited = iDemand > iLim + 1e-6;
  const iOutA = isCurrentLimited ? iLim : iDemand;
  const vOutV = isCurrentLimited ? iLim * rLoad : vSet;
  const powerW = vOutV * iOutA;

  // Simulated linear regulator dissipation estimate (assuming ~35 V raw internal bus)
  const internalBusV = 35;
  const pLossW = Math.max(0.5, (internalBusV - vOutV) * iOutA);
  const efficiencyPct = powerW > 0 ? Math.round((powerW / (powerW + pLossW)) * 100) : 0;
  const rippleMvpp = Number((0.4 + iOutA * 1.15 + (isCurrentLimited ? 1.8 : 0)).toFixed(2));

  const thermalNote = isCurrentLimited
    ? `Current limiting active! Output clamped to ${iLim.toFixed(2)} A to protect the load.`
    : pLossW > 60
    ? 'High pass-transistor dissipation — fan cooling active (sim.).'
    : 'Operating steadily in Constant Voltage (CV) mode.';

  return {
    mode: isCurrentLimited ? 'CC' : 'CV',
    vOutV,
    iOutA,
    powerW,
    effectiveLoadOhm: rLoad,
    rippleMvpp,
    efficiencyPct,
    thermalNote,
  };
}
