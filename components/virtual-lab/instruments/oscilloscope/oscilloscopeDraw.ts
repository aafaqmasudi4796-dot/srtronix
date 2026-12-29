import {
  GRID_DIVS_X,
  GRID_DIVS_Y,
  clamp,
  computeTriggerLock,
  formatFrequency,
  formatTime,
  formatVoltage,
  sampleCoupledVoltage,
  type OscilloscopeSettings,
} from '@/lib/virtual-lab/signalEngine';

export interface CursorPoint {
  active: boolean;
  normX: number;
  normY: number;
  timeSec: number;
  voltageV: number;
}

export interface DualCursors {
  aX: number; // 0..1
  bX: number; // 0..1
  aY: number; // 0..1
  bY: number; // 0..1
}

export const DEFAULT_DUAL_CURSORS: DualCursors = {
  aX: 0.3,
  bX: 0.5,
  aY: 0.25,
  bY: 0.75,
};

export function getEffectiveTrigger(settings: OscilloscopeSettings) {
  const isCh2 = settings.triggerSource === 'ch2' && settings.ch2Enabled;
  return computeTriggerLock(
    isCh2 ? settings.ch2Waveform : settings.waveform,
    isCh2 ? settings.ch2AmplitudeVp : settings.amplitudeVp,
    isCh2 ? settings.ch2OffsetV : settings.offsetV,
    settings.triggerLevelV,
    settings.triggerSlope,
    isCh2 ? settings.ch2Coupling : settings.coupling,
    isCh2 ? settings.ch2DutyCycle : settings.dutyCycle
  );
}

export function drawOscilloscopeCanvas(
  canvas: HTMLCanvasElement,
  settings: OscilloscopeSettings,
  freeRunPhaseSec: number,
  hoverCursor: CursorPoint | null,
  dualCursors: DualCursors
): { triggered: boolean } {
  const ctx = canvas.getContext('2d');
  if (!ctx) return { triggered: false };

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (width === 0 || height === 0) return { triggered: false };

  const targetW = Math.round(width * dpr);
  const targetH = Math.round(height * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }

  ctx.save();
  ctx.scale(dpr, dpr);

  const pad = 10;
  const plotW = width - pad * 2;
  const plotH = height - pad * 2;
  const midY = pad + plotH / 2;
  const midX = pad + plotW / 2;

  // Phosphor screen background
  const bgGrad = ctx.createRadialGradient(midX, midY, plotW * 0.05, midX, midY, plotW * 0.72);
  bgGrad.addColorStop(0, '#071A30');
  bgGrad.addColorStop(1, '#020813');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Graticule grid
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(74, 126, 184, 0.16)';
  ctx.beginPath();
  for (let i = 0; i <= GRID_DIVS_X; i++) {
    const x = pad + (plotW * i) / GRID_DIVS_X;
    ctx.moveTo(x, pad);
    ctx.lineTo(x, pad + plotH);
  }
  for (let j = 0; j <= GRID_DIVS_Y; j++) {
    const y = pad + (plotH * j) / GRID_DIVS_Y;
    ctx.moveTo(pad, y);
    ctx.lineTo(pad + plotW, y);
  }
  ctx.stroke();

  // Center axes
  ctx.strokeStyle = 'rgba(125, 180, 235, 0.35)';
  ctx.beginPath();
  ctx.moveTo(pad, midY);
  ctx.lineTo(pad + plotW, midY);
  ctx.moveTo(midX, pad);
  ctx.lineTo(midX, pad + plotH);
  ctx.stroke();

  // Sub-division ticks
  ctx.strokeStyle = 'rgba(148, 200, 255, 0.42)';
  ctx.beginPath();
  for (let i = 0; i <= GRID_DIVS_X * 5; i++) {
    const x = pad + (plotW * i) / (GRID_DIVS_X * 5);
    ctx.moveTo(x, midY - 3);
    ctx.lineTo(x, midY + 3);
  }
  for (let j = 0; j <= GRID_DIVS_Y * 5; j++) {
    const y = pad + (plotH * j) / (GRID_DIVS_Y * 5);
    ctx.moveTo(midX - 3, y);
    ctx.lineTo(midX + 3, y);
  }
  ctx.stroke();

  const ch1PxPerVolt = plotH / (GRID_DIVS_Y * settings.voltsPerDiv);
  const ch2PxPerVolt = plotH / (GRID_DIVS_Y * settings.ch2VoltsPerDiv);
  const trigIsCh2 = settings.triggerSource === 'ch2' && settings.ch2Enabled;
  const trigPxPerVolt = trigIsCh2 ? ch2PxPerVolt : ch1PxPerVolt;

  const trigger = getEffectiveTrigger(settings);
  const showTraces =
    settings.triggerMode !== 'normal' || trigger.triggered;

  // Trigger level reference line & arrow
  const trigY = clamp(midY - settings.triggerLevelV * trigPxPerVolt, pad, pad + plotH);
  ctx.save();
  ctx.strokeStyle = trigger.triggered
    ? 'rgba(245, 158, 11, 0.42)'
    : 'rgba(244, 63, 94, 0.38)';
  ctx.lineWidth = 1;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(pad, trigY);
  ctx.lineTo(pad + plotW, trigY);
  ctx.stroke();
  ctx.restore();

  // Draggable trigger level tag ("T")
  ctx.fillStyle = trigger.triggered ? '#F59E0B' : '#F43F5E';
  ctx.beginPath();
  ctx.moveTo(pad + plotW, trigY - 7);
  ctx.lineTo(pad + plotW - 14, trigY - 7);
  ctx.lineTo(pad + plotW - 21, trigY);
  ctx.lineTo(pad + plotW - 14, trigY + 7);
  ctx.lineTo(pad + plotW, trigY + 7);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#061022';
  ctx.font = 'bold 9.5px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('T', pad + plotW - 7.5, trigY + 0.5);

  // GND reference markers
  ctx.fillStyle = '#38BDF8';
  ctx.beginPath();
  ctx.moveTo(pad, midY - 5);
  ctx.lineTo(pad + 10, midY - 5);
  ctx.lineTo(pad + 14, midY);
  ctx.lineTo(pad + 10, midY + 5);
  ctx.lineTo(pad, midY + 5);
  ctx.closePath();
  ctx.fill();

  if (settings.ch2Enabled) {
    ctx.fillStyle = '#34D399';
    ctx.beginPath();
    ctx.moveTo(pad, midY - 12);
    ctx.lineTo(pad + 7, midY - 12);
    ctx.lineTo(pad + 11, midY - 8);
    ctx.lineTo(pad + 7, midY - 4);
    ctx.lineTo(pad, midY - 4);
    ctx.closePath();
    ctx.fill();
  }

  // Border frame
  ctx.strokeStyle = 'rgba(74, 126, 184, 0.45)';
  ctx.lineWidth = 1;
  ctx.strokeRect(pad, pad, plotW, plotH);

  // Clip waveform plot area
  ctx.save();
  ctx.beginPath();
  ctx.rect(pad, pad, plotW, plotH);
  ctx.clip();

  const totalTimeSec = GRID_DIVS_X * settings.timePerDivSec;
  const sampleCount = Math.max(480, Math.min(1600, Math.round(plotW * 2.2)));

  if (!showTraces) {
    // Normal mode awaiting valid trigger
    ctx.fillStyle = 'rgba(244, 63, 94, 0.85)';
    ctx.font = 'bold 12px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('NORMAL TRIG — WAITING FOR TRIGGER EDGE', midX, midY - 18);
  } else {
    const ch1Omega = 2 * Math.PI * settings.frequencyHz;
    const ch2Omega = 2 * Math.PI * settings.ch2FrequencyHz;
    const refTimeOffset = trigger.triggered
      ? totalTimeSec / 2
      : -freeRunPhaseSec;

    const ch1PhaseBase =
      trigger.triggered && !trigIsCh2
        ? trigger.phaseAtZeroRad - ch1Omega * refTimeOffset
        : trigger.triggered && trigIsCh2
        ? (trigger.phaseAtZeroRad / ch2Omega) * ch1Omega - ch1Omega * refTimeOffset
        : ch1Omega * freeRunPhaseSec;

    const ch2PhaseBase =
      (trigger.triggered && trigIsCh2
        ? trigger.phaseAtZeroRad - ch2Omega * refTimeOffset
        : trigger.triggered && !trigIsCh2
        ? (trigger.phaseAtZeroRad / ch1Omega) * ch2Omega - ch2Omega * refTimeOffset
        : ch2Omega * freeRunPhaseSec) +
      (settings.ch2PhaseDeg * Math.PI) / 180;

    // Trigger diamond when locked
    if (trigger.triggered) {
      ctx.fillStyle = '#F59E0B';
      ctx.beginPath();
      ctx.moveTo(midX, trigY - 4);
      ctx.lineTo(midX + 4, trigY);
      ctx.lineTo(midX, trigY + 4);
      ctx.lineTo(midX - 4, trigY);
      ctx.closePath();
      ctx.fill();
    }

    // Draw CH2 behind CH1 when enabled
    if (settings.ch2Enabled) {
      const traceCh2 = () => {
        ctx.beginPath();
        for (let i = 0; i <= sampleCount; i++) {
          const frac = i / sampleCount;
          const t = frac * totalTimeSec;
          const volts = sampleCoupledVoltage(
            settings.ch2Waveform,
            ch2Omega * t + ch2PhaseBase,
            settings.ch2AmplitudeVp,
            settings.ch2OffsetV,
            settings.ch2Coupling,
            settings.ch2DutyCycle
          );
          const x = pad + frac * plotW;
          const y = midY - volts * ch2PxPerVolt;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
      };

      ctx.strokeStyle = 'rgba(52, 211, 153, 0.2)';
      ctx.lineWidth = 5.5;
      ctx.lineJoin = 'round';
      traceCh2();
      ctx.stroke();

      ctx.strokeStyle = '#34D399';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#10B981';
      ctx.shadowBlur = 8;
      traceCh2();
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    // Draw CH1
    const traceCh1 = () => {
      ctx.beginPath();
      for (let i = 0; i <= sampleCount; i++) {
        const frac = i / sampleCount;
        const t = frac * totalTimeSec;
        const volts = sampleCoupledVoltage(
          settings.waveform,
          ch1Omega * t + ch1PhaseBase,
          settings.amplitudeVp,
          settings.offsetV,
          settings.coupling,
          settings.dutyCycle
        );
        const x = pad + frac * plotW;
        const y = midY - volts * ch1PxPerVolt;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
    };

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
    ctx.lineWidth = 6.5;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    traceCh1();
    ctx.stroke();

    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 2.2;
    ctx.shadowColor = '#0EA5E9';
    ctx.shadowBlur = 10;
    traceCh1();
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#BAE6FD';
    ctx.lineWidth = 0.9;
    traceCh1();
    ctx.stroke();
  }

  // Dual A/B Measurement Cursors (ΔT & ΔV)
  if (settings.cursorsEnabled) {
    const ax = pad + dualCursors.aX * plotW;
    const bx = pad + dualCursors.bX * plotW;
    const ay = pad + dualCursors.aY * plotH;
    const by = pad + dualCursors.bY * plotH;

    ctx.save();
    ctx.lineWidth = 1.25;
    ctx.setLineDash([4, 3]);

    // Cursor A (Cyan)
    ctx.strokeStyle = '#60A5FA';
    ctx.beginPath();
    ctx.moveTo(ax, pad);
    ctx.lineTo(ax, pad + plotH);
    ctx.moveTo(pad, ay);
    ctx.lineTo(pad + plotW, ay);
    ctx.stroke();

    // Cursor B (Amber)
    ctx.strokeStyle = '#FBBF24';
    ctx.beginPath();
    ctx.moveTo(bx, pad);
    ctx.lineTo(bx, pad + plotH);
    ctx.moveTo(pad, by);
    ctx.lineTo(pad + plotW, by);
    ctx.stroke();
    ctx.restore();

    // Labels on cursors
    ctx.font = 'bold 9.5px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = '#60A5FA';
    ctx.textAlign = 'center';
    ctx.fillText('A', ax, pad + 10);
    ctx.textAlign = 'left';
    ctx.fillText('A', pad + 4, ay - 5);

    ctx.fillStyle = '#FBBF24';
    ctx.textAlign = 'center';
    ctx.fillText('B', bx, pad + 10);
    ctx.textAlign = 'left';
    ctx.fillText('B', pad + 4, by - 5);

    // Compact delta overlay
    const dT = Math.abs(dualCursors.bX - dualCursors.aX) * totalTimeSec;
    const dV = Math.abs(dualCursors.aY - dualCursors.bY) * (GRID_DIVS_Y * settings.voltsPerDiv);
    const dV2 = Math.abs(dualCursors.aY - dualCursors.bY) * (GRID_DIVS_Y * settings.ch2VoltsPerDiv);
    const freqStr = dT > 1e-9 ? formatFrequency(1 / dT) : '—';
    const boxText = settings.ch2Enabled
      ? `ΔT=${formatTime(dT)}  1/ΔT=${freqStr}  ΔV1=${formatVoltage(dV)}  ΔV2=${formatVoltage(dV2)}`
      : `ΔT=${formatTime(dT)}  1/ΔT=${freqStr}  ΔV(CH1)=${formatVoltage(dV)}`;
    ctx.font = 'bold 10px ui-monospace, SFMono-Regular, Menlo, monospace';
    const bw = ctx.measureText(boxText).width + 14;
    const bx0 = pad + 8;
    const by0 = pad + plotH - 26;
    ctx.fillStyle = 'rgba(2, 8, 19, 0.9)';
    ctx.strokeStyle = 'rgba(96, 165, 250, 0.6)';
    ctx.fillRect(bx0, by0, bw, 19);
    ctx.strokeRect(bx0, by0, bw, 19);
    ctx.fillStyle = '#E0F2FE';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(boxText, bx0 + 7, by0 + 10);
  }

  // Hover readout crosshair
  if (hoverCursor && hoverCursor.active) {
    const cx = pad + hoverCursor.normX * plotW;
    const cy = pad + hoverCursor.normY * plotH;

    ctx.save();
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.35)';
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 3]);
    ctx.beginPath();
    ctx.moveTo(cx, pad);
    ctx.lineTo(cx, pad + plotH);
    ctx.moveTo(pad, cy);
    ctx.lineTo(pad + plotW, cy);
    ctx.stroke();
    ctx.restore();

    const text = `t=${formatTime(hoverCursor.timeSec)}  V=${formatVoltage(hoverCursor.voltageV)}`;
    ctx.font = 'bold 10.5px ui-monospace, SFMono-Regular, Menlo, monospace';
    const tw = ctx.measureText(text).width + 12;
    const lx = clamp(cx + 10, pad + 4, pad + plotW - tw - 4);
    const ly = clamp(cy - 24, pad + 4, pad + plotH - 22);
    ctx.fillStyle = 'rgba(6, 16, 34, 0.92)';
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)';
    ctx.fillRect(lx, ly, tw, 18);
    ctx.strokeRect(lx, ly, tw, 18);
    ctx.fillStyle = '#E0F2FE';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, lx + 6, ly + 9.5);
  }

  ctx.restore();
  ctx.restore();

  return { triggered: trigger.triggered };
}
