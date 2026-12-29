import { downloadTextFile } from '@/lib/virtual-lab/circuits/reportExport';
import type {
  CircuitComponentInstance,
  DcSolveResult,
} from '@/lib/virtual-lab/circuits/types';
import type { ExperimentTheoryRow, LabExperimentDef } from './experimentTypes';

export interface ExperimentReportPayload {
  experiment: LabExperimentDef;
  studentName: string;
  components: CircuitComponentInstance[];
  dcResult: DcSolveResult | null;
  comparisonRows: ExperimentTheoryRow[];
  observations: string;
  quizScore?: number;
  quizTotal?: number;
}

export function downloadExperimentMarkdownReport(payload: ExperimentReportPayload) {
  const { experiment, studentName, components, dcResult, comparisonRows, observations, quizScore, quizTotal } =
    payload;
  const dateStr = new Date().toLocaleString();

  const lines = [
    `# ${experiment.number}: ${experiment.title}`,
    ``,
    `**Platform:** SRTRONIX Virtual Lab`,
    `**Student:** ${studentName.trim() || '—'}`,
    `**Date:** ${dateStr}`,
    `**Difficulty:** ${experiment.difficulty} | **Est. Time:** ${experiment.durationMin} min`,
    ``,
    `> **Simulation Notice:** Browser-based mathematical simulation (Modified Nodal Analysis / Trapezoidal Rule). Not calibrated physical hardware measurements.`,
    ``,
    `## Objectives`,
    ...experiment.objectives.map((o) => `- ${o}`),
    ``,
    `## Theory`,
    experiment.theory,
    ``,
    `## Formulas`,
    ...experiment.formulas.map((f) => `- \`${f}\``),
    ``,
    `## Component Values`,
    `| Label | Type | Parameters |`,
    `| --- | --- | --- |`,
    ...components.map(
      (c) => `| ${c.label} | ${c.type} | ${Object.entries(c.params).map(([k, v]) => `${k}=${String(v)}`).join(', ') || '—'} |`
    ),
    ``,
  ];

  if (dcResult?.ok) {
    lines.push(`## DC Simulation Branch Results`);
    lines.push(`| Component | Voltage Drop (V) | Current (mA) | Power (mW) | State |`);
    lines.push(`| --- | --- | --- | --- | --- |`);
    for (const br of Object.values(dcResult.branchResults)) {
      lines.push(
        `| ${br.label} | ${br.voltageDropV.toFixed(4)} | ${(br.currentA * 1000).toFixed(4)} | ${(br.powerW * 1000).toFixed(4)} | ${br.stateLabel ?? '—'} |`
      );
    }
    lines.push(``);
  }

  if (comparisonRows.length > 0) {
    lines.push(`## Theoretical vs Simulated Comparison`);
    lines.push(`| Metric | Simulated | Theoretical | Error % | Formula |`);
    lines.push(`| --- | --- | --- | --- | --- |`);
    for (const row of comparisonRows) {
      const err =
        Math.abs(row.theoretical) > 1e-6
          ? `${((Math.abs(row.simulated - row.theoretical) / Math.abs(row.theoretical)) * 100).toFixed(3)}%`
          : '—';
      lines.push(
        `| ${row.label} | ${row.simulated.toFixed(4)} ${row.unit} | ${row.theoretical.toFixed(4)} ${row.unit} | ${err} | ${row.formulaNote} |`
      );
    }
    lines.push(``);
  }

  lines.push(`## Observations`);
  lines.push(observations.trim() || '_No observations recorded._');
  lines.push(``);
  lines.push(`## Quiz Score`);
  lines.push(
    typeof quizScore === 'number' && typeof quizTotal === 'number'
      ? `${quizScore} / ${quizTotal} (${Math.round((quizScore / Math.max(1, quizTotal)) * 100)}%)`
      : '_Not attempted yet._'
  );
  lines.push(``);
  lines.push(`## Conclusion`);
  lines.push(experiment.conclusion);

  downloadTextFile(`${experiment.slug}-report.md`, lines.join('\n'), 'text/markdown');
}

export function openPrintableExperimentReport(payload: ExperimentReportPayload) {
  const win = window.open('', '_blank', 'width=920,height=740');
  if (!win) return;
  const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  const compRows = payload.components
    .map(
      (c) =>
        `<tr><td><strong>${esc(c.label)}</strong></td><td>${esc(c.type)}</td><td>${esc(
          Object.entries(c.params)
            .map(([k, v]) => `${k}=${String(v)}`)
            .join(', ') || '—'
        )}</td></tr>`
    )
    .join('');

  const compTheory = payload.comparisonRows
    .map((r) => {
      const err =
        Math.abs(r.theoretical) > 1e-6
          ? `${((Math.abs(r.simulated - r.theoretical) / Math.abs(r.theoretical)) * 100).toFixed(3)}%`
          : '—';
      return `<tr><td>${esc(r.label)}</td><td>${r.simulated.toFixed(4)} ${esc(r.unit)}</td><td>${r.theoretical.toFixed(4)} ${esc(r.unit)}</td><td>${err}</td><td>${esc(r.formulaNote)}</td></tr>`;
    })
    .join('');

  win.document.write(`<!doctype html><html><head><title>${esc(
    `${payload.experiment.number} — ${payload.experiment.title}`
  )}</title><style>
    body { font-family: system-ui, -apple-system, sans-serif; color: #081938; padding: 32px; max-width: 820px; margin: auto; line-height: 1.45; }
    h1 { font-size: 22px; margin: 0 0 6px; }
    .meta { font-size: 12px; color: #475569; border-bottom: 2px solid #081938; padding-bottom: 10px; margin-bottom: 16px; }
    .notice { background: #f0f9ff; border: 1px solid #bae6fd; padding: 8px 12px; font-size: 11px; border-radius: 6px; margin-bottom: 16px; }
    h2 { font-size: 14px; text-transform: uppercase; letter-spacing: 0.04em; margin-top: 20px; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; margin-top: 8px; }
    th, td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; }
    th { background: #f1f5f9; }
    @media print { button { display: none; } }
  </style></head><body>
    <button onclick="window.print()" style="float:right;padding:6px 14px;background:#081938;color:#fff;border:none;border-radius:6px;cursor:pointer;">Print / Save PDF</button>
    <h1>${esc(payload.experiment.number)}: ${esc(payload.experiment.title)}</h1>
    <div class="meta"><strong>Student:</strong> ${esc(payload.studentName.trim() || '—')} · <strong>Date:</strong> ${esc(
      new Date().toLocaleString()
    )} · <strong>Difficulty:</strong> ${esc(payload.experiment.difficulty)}</div>
    <div class="notice"><strong>Simulation Notice:</strong> Values generated by MNA / Trapezoidal numerical simulation for educational use only.</div>
    <h2>Objectives</h2><ul>${payload.experiment.objectives.map((o) => `<li>${esc(o)}</li>`).join('')}</ul>
    <h2>Theory</h2><p style="font-size:13px;">${esc(payload.experiment.theory)}</p>
    <h2>Component Values</h2><table><thead><tr><th>Label</th><th>Type</th><th>Parameters</th></tr></thead><tbody>${compRows}</tbody></table>
    ${
      compTheory
        ? `<h2>Theoretical vs Simulated Comparison</h2><table><thead><tr><th>Metric</th><th>Simulated</th><th>Theoretical</th><th>Error %</th><th>Formula</th></tr></thead><tbody>${compTheory}</tbody></table>`
        : ''
    }
    <h2>Observations</h2><p style="font-size:13px;white-space:pre-wrap;">${esc(
      payload.observations.trim() || 'No observations recorded.'
    )}</p>
    <h2>Quiz Score</h2><p style="font-size:13px;">${
      typeof payload.quizScore === 'number' && typeof payload.quizTotal === 'number'
        ? `${payload.quizScore} / ${payload.quizTotal}`
        : 'Not attempted yet.'
    }</p>
    <h2>Conclusion</h2><p style="font-size:13px;">${esc(payload.experiment.conclusion)}</p>
  </body></html>`);
  win.document.close();
}
