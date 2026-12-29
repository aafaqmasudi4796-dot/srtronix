export type WaveformType = 'sine' | 'square' | 'triangle' | 'sawtooth';

export type GeneratorWaveformType = WaveformType;

export type InstrumentTab =
  | 'oscilloscope'
  | 'generator'
  | 'spectrum'
  | 'multimeter'
  | 'power-supply';

export type CouplingMode = 'DC' | 'AC' | 'GND';

export type TriggerSlope = 'rising' | 'falling';

export type TriggerMode = 'auto' | 'normal' | 'single';

export type TriggerSource = 'ch1' | 'ch2';

export type SpectrumRbw = 'narrow' | 'medium' | 'wide';

export type FftWindowType = 'hann' | 'blackman' | 'rect';

export type SpectrumSourceMode =
  | 'synced'
  | 'oscilloscope'
  | 'single-tone'
  | 'multi-tone'
  | 'modulated';

export interface OscilloscopeSettings {
  waveform: WaveformType;
  frequencyHz: number;
  amplitudeVp: number;
  offsetV: number;
  dutyCycle: number; // 10..90 (% for square wave)
  coupling: CouplingMode;
  // Channel 2 (dual-channel support)
  ch2Enabled: boolean;
  ch2Waveform: WaveformType;
  ch2FrequencyHz: number;
  ch2AmplitudeVp: number;
  ch2OffsetV: number;
  ch2DutyCycle: number;
  ch2PhaseDeg: number; // 0..360
  ch2Coupling: CouplingMode;
  ch2VoltsPerDiv: number;
  // Trigger & Acquisition
  triggerLevelV: number;
  triggerSlope: TriggerSlope;
  triggerMode: TriggerMode;
  triggerSource: TriggerSource;
  // Scales & Display
  timePerDivSec: number;
  voltsPerDiv: number;
  cursorsEnabled: boolean;
  running: boolean;
}

export interface SignalGeneratorSettings {
  waveform: GeneratorWaveformType;
  frequencyHz: number;
  amplitudeVpp: number;
  offsetV: number;
  dutyCycle: number; // 10..90 (% for square wave)
  phaseDeg: number;  // 0..360 degrees
  active: boolean;
}

export interface SpectrumSettings {
  sourceMode: SpectrumSourceMode;
  centerFreqHz: number;
  spanHz: number;
  refLevelDbm: number;
  rbw: SpectrumRbw;
  windowType: FftWindowType;
  analysisMode: 'fft' | 'analytical';
  running: boolean;
  peakHold: boolean;
}

export interface SignalMeasurements {
  frequencyHz: number;
  periodSec: number;
  amplitudeVp: number;
  vpp: number;
  vrms: number;
  vmax: number;
  vmin: number;
  offsetV: number;
  dutyCycle: number;
}

export interface SpectrumPeak {
  frequencyHz: number;
  powerDbm: number;
  label: string;
}

export interface SpectrumTraceResult {
  bins: Float32Array;
  freqs: Float32Array;
  startFreqHz: number;
  stopFreqHz: number;
  minDbm: number;
  maxDbm: number;
  peakFrequencyHz: number;
  peakPowerDbm: number;
  peakBinIndex: number;
  detectedPeaks: SpectrumPeak[];
}

export const GRID_DIVS_X = 10;
export const GRID_DIVS_Y = 8;

/**
 * Simulated front-end attenuation applied before converting Vp into dBm (50 ohm)
 * so 0.2 Vp–10 Vp signals stay cleanly below 0 dBm without clipping harmonics.
 */
export const SIMULATED_INPUT_ATTEN_DB = 30;

export const TIME_DIV_STEPS: number[] = [
  0.00002, // 20 us/div
  0.00005, // 50 us/div
  0.0001,  // 100 us/div
  0.0002,  // 200 us/div
  0.0005,  // 500 us/div
  0.001,   // 1 ms/div
  0.002,   // 2 ms/div
  0.005,   // 5 ms/div
  0.01,    // 10 ms/div
  0.02,    // 20 ms/div
  0.05,    // 50 ms/div
];

export const VOLT_DIV_STEPS: number[] = [
  0.2, // 200 mV/div
  0.5, // 500 mV/div
  1,   // 1 V/div
  2,   // 2 V/div
  5,   // 5 V/div
  10,  // 10 V/div
];

export const SPECTRUM_SPAN_STEPS: number[] = [
  1000,   // 1 kHz
  2000,   // 2 kHz
  5000,   // 5 kHz
  10000,  // 10 kHz
  20000,  // 20 kHz
  50000,  // 50 kHz
  100000, // 100 kHz
];

export const SPECTRUM_REF_LEVEL_STEPS: number[] = [-20, -10, 0, 10];

export const DEFAULT_OSCILLOSCOPE_SETTINGS: OscilloscopeSettings = {
  waveform: 'sine',
  frequencyHz: 1000,
  amplitudeVp: 2.5,
  offsetV: 0,
  dutyCycle: 50,
  coupling: 'DC',
  ch2Enabled: false,
  ch2Waveform: 'square',
  ch2FrequencyHz: 1000,
  ch2AmplitudeVp: 1.5,
  ch2OffsetV: 0,
  ch2DutyCycle: 50,
  ch2PhaseDeg: 90,
  ch2Coupling: 'DC',
  ch2VoltsPerDiv: 1,
  triggerLevelV: 0,
  triggerSlope: 'rising',
  triggerMode: 'auto',
  triggerSource: 'ch1',
  timePerDivSec: 0.0005, // 500 us/div -> 5 ms window -> 5 cycles at 1 kHz
  voltsPerDiv: 1,        // 1 V/div -> +-4V vertical range
  cursorsEnabled: false,
  running: true,
};

export const DEFAULT_GENERATOR_SETTINGS: SignalGeneratorSettings = {
  waveform: 'sine',
  frequencyHz: 1000,
  amplitudeVpp: 5.0,
  offsetV: 0.0,
  dutyCycle: 50,
  phaseDeg: 0,
  active: true,
};

export const DEFAULT_SPECTRUM_SETTINGS: SpectrumSettings = {
  sourceMode: 'synced',
  centerFreqHz: 5000,
  spanHz: 10000,
  refLevelDbm: 0,
  rbw: 'medium',
  windowType: 'hann',
  analysisMode: 'fft',
  running: true,
  peakHold: true,
};

export const WAVEFORM_OPTIONS: {
  id: WaveformType;
  label: string;
  shortLabel: string;
  description: string;
}[] = [
  {
    id: 'sine',
    label: 'Sine',
    shortLabel: 'SIN',
    description: 'Pure single-frequency oscillation with smooth harmonic motion.',
  },
  {
    id: 'square',
    label: 'Square',
    shortLabel: 'SQR',
    description: 'Rapid switching between high and low levels with adjustable duty cycle.',
  },
  {
    id: 'triangle',
    label: 'Triangle',
    shortLabel: 'TRI',
    description: 'Linear rise and fall slopes with gentler odd-harmonic content.',
  },
  {
    id: 'sawtooth',
    label: 'Sawtooth',
    shortLabel: 'SAW',
    description: 'Steady linear ramp with sharp reset containing even and odd harmonics.',
  },
];

export const GENERATOR_WAVEFORM_OPTIONS: {
  id: GeneratorWaveformType;
  label: string;
  shortLabel: string;
  description: string;
}[] = WAVEFORM_OPTIONS;

/**
 * Evaluate a normalized periodic waveform in range [-1, 1] at phase in radians.
 * Optional dutyCycle (10–90%) applies to square waves.
 */
export function evaluateWaveform(
  type: WaveformType,
  phaseRad: number,
  dutyCycle = 50
): number {
  const twoPi = Math.PI * 2;
  const norm = ((phaseRad % twoPi) + twoPi) % twoPi;
  const cycle = norm / twoPi; // [0, 1)

  switch (type) {
    case 'sine':
      return Math.sin(norm);
    case 'square': {
      const dutyFrac = clamp(dutyCycle, 10, 90) / 100;
      return cycle < dutyFrac ? 1 : -1;
    }
    case 'triangle':
      if (cycle < 0.25) return cycle * 4;
      if (cycle < 0.75) return 2 - cycle * 4;
      return cycle * 4 - 4;
    case 'sawtooth':
      return cycle * 2 - 1;
    default:
      return Math.sin(norm);
  }
}

/**
 * Sample instantaneous voltage honoring coupling mode (DC, AC, GND).
 */
export function sampleCoupledVoltage(
  type: WaveformType,
  phaseRad: number,
  amplitudeVp: number,
  offsetV: number,
  coupling: CouplingMode,
  dutyCycle = 50
): number {
  if (coupling === 'GND') return 0;
  const waveVal = amplitudeVp * evaluateWaveform(type, phaseRad, dutyCycle);
  if (coupling === 'AC') {
    // Remove DC mean of asymmetric square wave as well as explicit DC offset
    const squareMean =
      type === 'square'
        ? amplitudeVp * (2 * (clamp(dutyCycle, 10, 90) / 100) - 1)
        : 0;
    return waveVal - squareMean;
  }
  return offsetV + waveVal;
}

/**
 * Calculate effective trigger state and locked horizontal phase offset (in radians)
 * so the oscilloscope waveform stabilizes at the trigger edge when level is in range.
 */
export function computeTriggerLock(
  waveform: WaveformType,
  amplitudeVp: number,
  offsetV: number,
  triggerLevelV: number,
  slope: TriggerSlope,
  coupling: CouplingMode,
  dutyCycle = 50
): { triggered: boolean; phaseAtZeroRad: number } {
  if (coupling === 'GND' || amplitudeVp <= 0.001) {
    return { triggered: false, phaseAtZeroRad: 0 };
  }

  const squareMean =
    coupling === 'AC' && waveform === 'square'
      ? amplitudeVp * (2 * (clamp(dutyCycle, 10, 90) / 100) - 1)
      : 0;
  const effectiveOffset = coupling === 'AC' ? -squareMean : offsetV;
  const vmin = effectiveOffset - amplitudeVp;
  const vmax = effectiveOffset + amplitudeVp;

  if (triggerLevelV < vmin || triggerLevelV > vmax) {
    return { triggered: false, phaseAtZeroRad: 0 };
  }

  // Normalized level in [-1, 1]
  const targetNorm = clamp((triggerLevelV - effectiveOffset) / amplitudeVp, -0.999, 0.999);
  const twoPi = Math.PI * 2;
  const dutyFrac = clamp(dutyCycle, 10, 90) / 100;

  let cycle = 0;
  if (waveform === 'sine') {
    const a = Math.asin(targetNorm); // [-pi/2, pi/2]
    if (slope === 'rising') {
      cycle = ((a % twoPi) + twoPi) % twoPi / twoPi;
    } else {
      cycle = (Math.PI - a) / twoPi;
    }
  } else if (waveform === 'square') {
    cycle = slope === 'rising' ? 0 : dutyFrac;
  } else if (waveform === 'triangle') {
    if (slope === 'rising') {
      cycle = targetNorm >= 0 ? targetNorm / 4 : 1 + targetNorm / 4;
    } else {
      cycle = (2 - targetNorm) / 4;
    }
  } else {
    // sawtooth
    cycle = slope === 'rising' ? (targetNorm + 1) / 2 : 0;
  }

  return { triggered: true, phaseAtZeroRad: cycle * twoPi };
}

/**
 * Calculate RMS value for an AC waveform centered at zero (supports PWM duty cycle).
 */
export function calculateAcRms(
  type: WaveformType,
  amplitudeVp: number,
  dutyCycle = 50
): number {
  switch (type) {
    case 'sine':
      return amplitudeVp / Math.SQRT2;
    case 'square': {
      // Total RMS of +-Vp square wave is Vp; AC RMS removes DC mean
      const d = clamp(dutyCycle, 10, 90) / 100;
      const mean = 2 * d - 1;
      return amplitudeVp * Math.sqrt(Math.max(0, 1 - mean * mean));
    }
    case 'triangle':
    case 'sawtooth':
      return amplitudeVp / Math.sqrt(3);
    default:
      return amplitudeVp / Math.SQRT2;
  }
}

/**
 * Calculate complete waveform readout parameters honoring coupling & duty cycle.
 */
export function calculateMeasurements(
  waveform: WaveformType,
  frequencyHz: number,
  amplitudeVp: number,
  offsetV = 0,
  coupling: CouplingMode = 'DC',
  dutyCycle = 50
): SignalMeasurements {
  const safeFreq = Math.max(0.001, frequencyHz);
  const safeDuty = waveform === 'square' ? clamp(dutyCycle, 10, 90) : 50;

  if (coupling === 'GND') {
    return {
      frequencyHz: safeFreq,
      periodSec: 1 / safeFreq,
      amplitudeVp: 0,
      vpp: 0,
      vrms: 0,
      vmax: 0,
      vmin: 0,
      offsetV: 0,
      dutyCycle: safeDuty,
    };
  }

  const safeAmp = Math.max(0, amplitudeVp);
  const squareMean =
    waveform === 'square' ? safeAmp * (2 * (safeDuty / 100) - 1) : 0;
  const effectiveOffset = coupling === 'AC' ? -squareMean : offsetV;
  const acRms = calculateAcRms(waveform, safeAmp, safeDuty);
  const dcComponent = coupling === 'AC' ? 0 : offsetV + squareMean;
  const totalRms = Math.sqrt(acRms * acRms + dcComponent * dcComponent);

  return {
    frequencyHz: safeFreq,
    periodSec: 1 / safeFreq,
    amplitudeVp: safeAmp,
    vpp: safeAmp * 2,
    vrms: totalRms,
    vmax: effectiveOffset + safeAmp,
    vmin: effectiveOffset - safeAmp,
    offsetV: coupling === 'AC' ? 0 : offsetV,
    dutyCycle: safeDuty,
  };
}

/**
 * Automatically select ideal horizontal (time/div) and vertical (V/div) scales
 * so roughly 2.5–3 cycles fill the screen horizontally and ~60–75% vertically.
 */
export function calculateAutoSet(
  frequencyHz: number,
  amplitudeVp: number,
  offsetV = 0
): Pick<OscilloscopeSettings, 'timePerDivSec' | 'voltsPerDiv'> {
  const period = 1 / Math.max(1, frequencyHz);
  const targetTotalTime = period * 3.0;
  const targetTimePerDiv = targetTotalTime / GRID_DIVS_X;

  let chosenTime = TIME_DIV_STEPS[TIME_DIV_STEPS.length - 1];
  for (const step of TIME_DIV_STEPS) {
    if (step >= targetTimePerDiv * 0.85) {
      chosenTime = step;
      break;
    }
  }

  const maxExcursion = Math.max(0.2, Math.abs(amplitudeVp) + Math.abs(offsetV));
  const targetVoltsPerDiv = maxExcursion / 2.8;

  let chosenVolts = VOLT_DIV_STEPS[VOLT_DIV_STEPS.length - 1];
  for (const step of VOLT_DIV_STEPS) {
    if (step >= targetVoltsPerDiv) {
      chosenVolts = step;
      break;
    }
  }

  return {
    timePerDivSec: chosenTime,
    voltsPerDiv: chosenVolts,
  };
}

/**
 * Convert peak voltage (assuming 50 ohm termination with simulated 30 dB
 * front-end attenuator) into simulated dBm.
 */
export function voltsPeakToDbm(vp: number): number {
  const vrms = Math.max(1e-6, vp / Math.SQRT2);
  const powerWatts = (vrms * vrms) / 50;
  return 10 * Math.log10(powerWatts * 1000) - SIMULATED_INPUT_ATTEN_DB;
}

/**
 * Iterative Radix-2 Cooley-Tukey FFT (in-place). `re` and `im` lengths must be a power of 2.
 */
export function computeRadix2Fft(re: Float64Array, im: Float64Array): void {
  const n = re.length;
  // Bit-reversal permutation
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    while (j & bit) {
      j ^= bit;
      bit >>= 1;
    }
    j ^= bit;
    if (i < j) {
      const tr = re[i];
      re[i] = re[j];
      re[j] = tr;
      const ti = im[i];
      im[i] = im[j];
      im[j] = ti;
    }
  }

  // Butterfly stages
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (-2 * Math.PI) / len;
    const wlenRe = Math.cos(ang);
    const wlenIm = Math.sin(ang);
    const half = len >> 1;
    for (let i = 0; i < n; i += len) {
      let wRe = 1;
      let wIm = 0;
      for (let j = 0; j < half; j++) {
        const uRe = re[i + j];
        const uIm = im[i + j];
        const vRe = re[i + j + half] * wRe - im[i + j + half] * wIm;
        const vIm = re[i + j + half] * wIm + im[i + j + half] * wRe;
        re[i + j] = uRe + vRe;
        re[i + j + half] = uRe - vRe;
        im[i + j] = uIm + vIm;
        im[i + j + half] = uIm - vIm;
        const nextWRe = wRe * wlenRe - wIm * wlenIm;
        wIm = wRe * wlenIm + wIm * wlenRe;
        wRe = nextWRe;
      }
    }
  }
}

/**
 * Analytical Fourier harmonic peaks (also accounts for square-wave duty cycle!).
 */
export function getSimulatedSignalComponents(
  sourceMode: SpectrumSourceMode,
  waveform: WaveformType,
  fundamentalHz: number,
  amplitudeVp: number,
  dutyCycle = 50
): SpectrumPeak[] {
  if (
    (sourceMode === 'synced' || sourceMode === 'oscilloscope') &&
    amplitudeVp <= 0.0001
  ) {
    return [];
  }

  const safeAmp = Math.max(0.05, amplitudeVp);
  const peaks: SpectrumPeak[] = [];

  if (sourceMode === 'single-tone') {
    const carrierDbm = clamp(voltsPeakToDbm(safeAmp), -65, -3);
    peaks.push({ frequencyHz: fundamentalHz, powerDbm: carrierDbm, label: 'Carrier' });
    peaks.push({ frequencyHz: fundamentalHz * 2, powerDbm: carrierDbm - 44, label: 'H2' });
    peaks.push({ frequencyHz: fundamentalHz * 3, powerDbm: carrierDbm - 52, label: 'H3' });
    return peaks;
  }

  if (sourceMode === 'multi-tone') {
    const baseDbm = clamp(voltsPeakToDbm(safeAmp), -60, -6);
    const ratios = [
      { mult: 1, delta: 0, label: 'F1' },
      { mult: 2.35, delta: -8, label: 'F2' },
      { mult: 3.8, delta: -14, label: 'F3' },
      { mult: 5.5, delta: -21, label: 'F4' },
      { mult: 7.2, delta: -28, label: 'F5' },
    ];
    for (const r of ratios) {
      peaks.push({
        frequencyHz: fundamentalHz * r.mult,
        powerDbm: baseDbm + r.delta,
        label: r.label,
      });
    }
    return peaks;
  }

  if (sourceMode === 'modulated') {
    const carrierDbm = clamp(voltsPeakToDbm(safeAmp), -60, -4);
    const modOffset = Math.max(400, fundamentalHz * 0.45);
    peaks.push({ frequencyHz: fundamentalHz, powerDbm: carrierDbm, label: 'fc' });
    peaks.push({
      frequencyHz: Math.max(50, fundamentalHz - modOffset),
      powerDbm: carrierDbm - 12,
      label: 'LSB1',
    });
    peaks.push({
      frequencyHz: fundamentalHz + modOffset,
      powerDbm: carrierDbm - 12,
      label: 'USB1',
    });
    peaks.push({
      frequencyHz: Math.max(50, fundamentalHz - modOffset * 2),
      powerDbm: carrierDbm - 26,
      label: 'LSB2',
    });
    peaks.push({
      frequencyHz: fundamentalHz + modOffset * 2,
      powerDbm: carrierDbm - 26,
      label: 'USB2',
    });
    return peaks;
  }

  // Exact relative Fourier coefficients for time-domain waveforms (including PWM duty cycle!)
  const d = clamp(dutyCycle, 10, 90) / 100;
  const fundamentalDbm = clamp(voltsPeakToDbm(safeAmp), -65, -4);
  const maxHarmonics = 9;
  const sinPiD = Math.max(0.05, Math.abs(Math.sin(Math.PI * d)));

  for (let n = 1; n <= maxHarmonics; n++) {
    let relAmp = 0;
    if (waveform === 'sine') {
      relAmp = n === 1 ? 1 : n === 2 ? 0.008 : n === 3 ? 0.004 : 0;
    } else if (waveform === 'square') {
      if (Math.abs(d - 0.5) < 0.01) {
        relAmp = n % 2 === 1 ? 1 / n : 0.005 / n;
      } else {
        // Exact pulse-train Fourier ratio: |sin(n*pi*d) / (n * sin(pi*d))|
        const raw = Math.abs(Math.sin(n * Math.PI * d)) / (n * sinPiD);
        relAmp = raw > 0.005 ? raw : 0.003 / n;
      }
    } else if (waveform === 'triangle') {
      relAmp = n % 2 === 1 ? 1 / (n * n) : 0.004 / n;
    } else {
      relAmp = 1 / n;
    }

    if (relAmp <= 0) continue;
    const powerDbm = clamp(fundamentalDbm + 20 * Math.log10(relAmp), -92, -2);
    peaks.push({
      frequencyHz: fundamentalHz * n,
      powerDbm,
      label: n === 1 ? 'f₀' : `${n}f₀`,
    });
  }

  return peaks;
}

/**
 * Generate a simulated spectrum analyser trace supporting RBW bandwidths,
 * exact harmonic synthesis (including PWM duty cycle), and animated noise floor.
 */
export function generateSpectrumTrace(
  settings: SpectrumSettings,
  waveform: WaveformType,
  fundamentalHz: number,
  amplitudeVp: number,
  numBins: number,
  phaseTick: number,
  dutyCycle = 50
): SpectrumTraceResult {
  if (settings.analysisMode === 'fft') {
    return generateFftSpectrumTrace(
      settings,
      waveform,
      fundamentalHz,
      amplitudeVp,
      numBins,
      phaseTick,
      dutyCycle
    );
  }
  return generateAnalyticalSpectrumTrace(
    settings,
    waveform,
    fundamentalHz,
    amplitudeVp,
    numBins,
    phaseTick,
    dutyCycle
  );
}

/**
 * Real windowed Radix-2 Cooley-Tukey FFT over a sampled time-domain buffer.
 * Supports Hann, Blackman, and Rectangular windows with coherent-gain compensation
 * and accurate 50 ohm attenuated dBm magnitude conversion.
 */
export function generateFftSpectrumTrace(
  settings: SpectrumSettings,
  waveform: WaveformType,
  fundamentalHz: number,
  amplitudeVp: number,
  numBins: number,
  phaseTick: number,
  dutyCycle = 50
): SpectrumTraceResult {
  const minDbm = settings.refLevelDbm - 100;
  const maxDbm = settings.refLevelDbm;
  const halfSpan = settings.spanHz / 2;
  const startFreqHz = Math.max(0, settings.centerFreqHz - halfSpan);
  const stopFreqHz = startFreqHz + settings.spanHz;

  // Choose FFT length by RBW (more samples => narrower frequency bin width!)
  const fftSize =
    settings.rbw === 'narrow' ? 2048 : settings.rbw === 'wide' ? 512 : 1024;
  // Choose sample rate so Nyquist comfortably exceeds stopFreqHz
  const sampleRate = Math.max(stopFreqHz * 2.15, fundamentalHz * 12, 2000);
  const re = new Float64Array(fftSize);
  const im = new Float64Array(fftSize);

  const isOutputOff =
    (settings.sourceMode === 'synced' || settings.sourceMode === 'oscilloscope') &&
    amplitudeVp <= 0.0001;

  // Build window weights & compute coherent gain
  const window = new Float64Array(fftSize);
  let windowSum = 0;
  for (let n = 0; n < fftSize; n++) {
    let w = 1;
    if (settings.windowType === 'hann') {
      w = 0.5 * (1 - Math.cos((2 * Math.PI * n) / (fftSize - 1)));
    } else if (settings.windowType === 'blackman') {
      w =
        0.42 -
        0.5 * Math.cos((2 * Math.PI * n) / (fftSize - 1)) +
        0.08 * Math.cos((4 * Math.PI * n) / (fftSize - 1));
    }
    window[n] = w;
    windowSum += w;
  }
  const coherentGain = windowSum / fftSize;

  // Deterministic tiny thermal noise floor (~ -86 dBm scaled by RBW)
  const noiseFloorDbm =
    settings.refLevelDbm - 86 + (settings.rbw === 'narrow' ? -5 : settings.rbw === 'wide' ? 6 : 0);
  const noiseVrms = Math.sqrt(Math.pow(10, (noiseFloorDbm + SIMULATED_INPUT_ATTEN_DB) / 10) * 0.05);
  const modOffset = Math.max(400, fundamentalHz * 0.45);
  const phaseJitter = phaseTick * 0.37;

  for (let n = 0; n < fftSize; n++) {
    const t = n / sampleRate;
    let v = 0;

    if (!isOutputOff) {
      if (settings.sourceMode === 'single-tone') {
        v =
          amplitudeVp * Math.sin(2 * Math.PI * fundamentalHz * t + phaseJitter) +
          amplitudeVp * 0.006 * Math.sin(2 * Math.PI * fundamentalHz * 2 * t);
      } else if (settings.sourceMode === 'multi-tone') {
        v =
          amplitudeVp * 0.72 * Math.sin(2 * Math.PI * fundamentalHz * t + phaseJitter) +
          amplitudeVp * 0.29 * Math.sin(2 * Math.PI * fundamentalHz * 2.35 * t) +
          amplitudeVp * 0.145 * Math.sin(2 * Math.PI * fundamentalHz * 3.8 * t) +
          amplitudeVp * 0.065 * Math.sin(2 * Math.PI * fundamentalHz * 5.5 * t);
      } else if (settings.sourceMode === 'modulated') {
        // Double-sideband AM signal: fc * (1 + m * cos(2*pi*fm*t))
        const carrier = Math.sin(2 * Math.PI * fundamentalHz * t + phaseJitter);
        const mod = 1 + 0.5 * Math.cos(2 * Math.PI * modOffset * t);
        v = amplitudeVp * 0.72 * mod * carrier;
      } else {
        // Exact time-domain waveform from Signal Generator or Oscilloscope
        v = amplitudeVp * evaluateWaveform(waveform, 2 * Math.PI * fundamentalHz * t + phaseJitter, dutyCycle);
        // Remove DC mean for AC spectrum clarity
        if (waveform === 'square') {
          const d = clamp(dutyCycle, 10, 90) / 100;
          v -= amplitudeVp * (2 * d - 1);
        }
      }
    }

    // Add tiny deterministic pseudo-random noise
    const pseudo =
      Math.sin(n * 12.9898 + phaseTick * 4.13) * 43758.5453;
    const white = (pseudo - Math.floor(pseudo)) * 2 - 1;
    re[n] = (v + white * noiseVrms * 1.8) * window[n];
    im[n] = 0;
  }

  computeRadix2Fft(re, im);

  // Convert single-sided FFT bins [1..fftSize/2] to dBm
  const halfBins = fftSize >> 1;
  const binResHz = sampleRate / fftSize;
  const fftDbm = new Float32Array(halfBins);

  for (let k = 0; k < halfBins; k++) {
    const mag = Math.hypot(re[k], im[k]);
    // Single-sided peak amplitude scaling (DC & Nyquist aren't doubled)
    const scale = k === 0 ? 1 : 2;
    const vp = (scale * mag) / (fftSize * coherentGain);
    const vrms = Math.max(1e-7, vp / Math.SQRT2);
    const powerMw = (vrms * vrms) / 50 * 1000;
    const dbm = 10 * Math.log10(powerMw) - SIMULATED_INPUT_ATTEN_DB;
    fftDbm[k] = clamp(dbm, minDbm, maxDbm);
  }

  // Resample/max-hold each display bin across its frequency interval so sharp FFT peaks never vanish
  const bins = new Float32Array(numBins);
  const freqs = new Float32Array(numBins);
  let peakBinIndex = 0;
  let peakPowerDbm = minDbm;
  let peakFrequencyHz = startFreqHz;

  for (let i = 0; i < numBins; i++) {
    const f0 = startFreqHz + (i / numBins) * settings.spanHz;
    const f1 = startFreqHz + ((i + 1) / numBins) * settings.spanHz;
    const fMid = (f0 + f1) / 2;
    freqs[i] = fMid;

    const kStart = Math.max(1, Math.floor(f0 / binResHz));
    const kEnd = Math.min(halfBins - 1, Math.ceil(f1 / binResHz));
    let val = minDbm;

    if (kStart <= kEnd) {
      for (let k = kStart; k <= kEnd; k++) {
        if (fftDbm[k] > val) val = fftDbm[k];
      }
    } else {
      // Linear interpolation when zoomed inside a single FFT bin
      const fk = clamp(fMid / binResHz, 1, halfBins - 2);
      const lo = Math.floor(fk);
      const frac = fk - lo;
      val = fftDbm[lo] * (1 - frac) + fftDbm[lo + 1] * frac;
    }

    bins[i] = clamp(val, minDbm, maxDbm);
    if (bins[i] > peakPowerDbm) {
      peakPowerDbm = bins[i];
      peakBinIndex = i;
      peakFrequencyHz = fMid;
    }
  }

  // Detect local spectral peaks directly from the FFT trace
  const peaks: SpectrumPeak[] = [];
  const thresholdDbm = noiseFloorDbm + 14;
  for (let i = 2; i < numBins - 2; i++) {
    const v = bins[i];
    if (
      v > thresholdDbm &&
      v >= bins[i - 1] &&
      v >= bins[i + 1] &&
      v > bins[i - 2] &&
      v > bins[i + 2]
    ) {
      // Avoid duplicate adjacent peaks within ~1.5% span
      const last = peaks[peaks.length - 1];
      if (!last || Math.abs(freqs[i] - last.frequencyHz) > settings.spanHz * 0.02) {
        peaks.push({
          frequencyHz: freqs[i],
          powerDbm: v,
          label: `P${peaks.length + 1}`,
        });
      } else if (v > last.powerDbm) {
        last.frequencyHz = freqs[i];
        last.powerDbm = v;
      }
    }
  }

  // Sort strongest first and tag fundamental/harmonics cleanly
  const sortedPeaks = peaks
    .sort((a, b) => b.powerDbm - a.powerDbm)
    .slice(0, 6)
    .map((p, idx) => {
      if (isSyncedOrOsc(settings.sourceMode) && fundamentalHz > 0) {
        const ratio = p.frequencyHz / fundamentalHz;
        const nearestInt = Math.round(ratio);
        if (nearestInt >= 1 && nearestInt <= 12 && Math.abs(ratio - nearestInt) < 0.08) {
          return {
            ...p,
            label: nearestInt === 1 ? 'f₀' : `${nearestInt}f₀`,
          };
        }
      }
      return { ...p, label: `P${idx + 1}` };
    });

  return {
    bins,
    freqs,
    startFreqHz,
    stopFreqHz,
    minDbm,
    maxDbm,
    peakFrequencyHz,
    peakPowerDbm,
    peakBinIndex,
    detectedPeaks: sortedPeaks,
  };
}

function isSyncedOrOsc(mode: SpectrumSourceMode): boolean {
  return mode === 'synced' || mode === 'oscilloscope';
}

/**
 * Analytical Fourier harmonic trace (preserved as toggleable reference mode).
 */
export function generateAnalyticalSpectrumTrace(
  settings: SpectrumSettings,
  waveform: WaveformType,
  fundamentalHz: number,
  amplitudeVp: number,
  numBins: number,
  phaseTick: number,
  dutyCycle = 50
): SpectrumTraceResult {
  const minDbm = settings.refLevelDbm - 100;
  const maxDbm = settings.refLevelDbm;
  const halfSpan = settings.spanHz / 2;
  const startFreqHz = Math.max(0, settings.centerFreqHz - halfSpan);
  const stopFreqHz = startFreqHz + settings.spanHz;

  const bins = new Float32Array(numBins);
  const freqs = new Float32Array(numBins);

  const components = getSimulatedSignalComponents(
    settings.sourceMode,
    waveform,
    fundamentalHz,
    amplitudeVp,
    dutyCycle
  );

  // RBW controls both Gaussian resolution lobe width and noise floor (narrower RBW = lower noise floor!)
  const rbwFactor =
    settings.rbw === 'narrow' ? 0.006 : settings.rbw === 'wide' ? 0.022 : 0.011;
  const rbwNoiseDeltaDb =
    settings.rbw === 'narrow' ? -6 : settings.rbw === 'wide' ? 7 : 0;

  const rbwSigma = Math.max(10, settings.spanHz * rbwFactor);
  const baseNoiseFloor = settings.refLevelDbm - 86 + rbwNoiseDeltaDb;

  let peakBinIndex = 0;
  let peakPowerDbm = minDbm;
  let peakFrequencyHz = startFreqHz;

  for (let i = 0; i < numBins; i++) {
    const f = startFreqHz + (i / (numBins - 1)) * settings.spanHz;
    freqs[i] = f;

    const ripple =
      Math.sin(i * 0.73 + phaseTick * 1.9) * 1.5 +
      Math.sin(i * 1.91 - phaseTick * 2.7) * 1.3 +
      Math.cos(i * 3.17 + phaseTick * 3.4) * 1.0;
    let linearMw = Math.pow(10, (baseNoiseFloor + ripple) / 10);

    for (let c = 0; c < components.length; c++) {
      const comp = components[c];
      const df = f - comp.frequencyHz;
      if (Math.abs(df) > rbwSigma * 6) continue;

      const lobeDb = -0.5 * Math.pow(df / rbwSigma, 2) * 8.68589;
      const jitter = Math.sin(phaseTick * 1.5 + c * 2.1) * 0.22;
      const compDbm = comp.powerDbm + jitter + lobeDb;
      if (compDbm > minDbm - 12) {
        linearMw += Math.pow(10, compDbm / 10);
      }
    }

    const dbm = clamp(10 * Math.log10(linearMw), minDbm, maxDbm);
    bins[i] = dbm;

    if (dbm > peakPowerDbm) {
      peakPowerDbm = dbm;
      peakBinIndex = i;
      peakFrequencyHz = f;
    }
  }

  const visiblePeaks = components
    .filter((p) => p.frequencyHz >= startFreqHz && p.frequencyHz <= stopFreqHz)
    .sort((a, b) => b.powerDbm - a.powerDbm)
    .slice(0, 6);

  return {
    bins,
    freqs,
    startFreqHz,
    stopFreqHz,
    minDbm,
    maxDbm,
    peakFrequencyHz,
    peakPowerDbm,
    peakBinIndex,
    detectedPeaks: visiblePeaks,
  };
}

export function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

export function formatFrequency(hz: number): string {
  if (!Number.isFinite(hz) || hz < 0) return '0 Hz';
  if (hz >= 1_000_000) return `${(hz / 1_000_000).toFixed(2)} MHz`;
  if (hz >= 1_000) {
    const khz = hz / 1_000;
    return `${khz >= 100 ? khz.toFixed(1) : khz >= 10 ? khz.toFixed(2) : khz.toFixed(3)} kHz`;
  }
  return `${hz >= 100 ? hz.toFixed(0) : hz.toFixed(1)} Hz`;
}

export function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return '—';
  if (sec >= 1) return `${sec.toFixed(2)} s`;
  if (sec >= 1e-3) return `${(sec * 1e3).toFixed(2)} ms`;
  if (sec >= 1e-6) return `${(sec * 1e6).toFixed(1)} µs`;
  return `${(sec * 1e9).toFixed(0)} ns`;
}

export function formatTimePerDiv(sec: number): string {
  if (sec >= 1) return `${sec} s/div`;
  if (sec >= 1e-3) {
    const ms = sec * 1e3;
    return `${Number.isInteger(ms) ? ms : ms.toFixed(1)} ms/div`;
  }
  const us = sec * 1e6;
  return `${Math.round(us)} µs/div`;
}

export function formatVoltsPerDiv(v: number): string {
  if (v < 1) return `${Math.round(v * 1000)} mV/div`;
  return `${v} V/div`;
}

export function formatVoltage(v: number): string {
  const abs = Math.abs(v);
  if (abs < 0.001) return '0.00 V';
  if (abs < 1) return `${(v * 1000).toFixed(0)} mV`;
  return `${v.toFixed(2)} V`;
}

export function formatSpanLabel(hz: number): string {
  if (hz >= 1000) return `${hz / 1000} kHz`;
  return `${hz} Hz`;
}
