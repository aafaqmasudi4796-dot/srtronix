import type {
  CircuitDocument,
  DcSolveResult,
  TransientSolveResult,
} from './types';

function formatParamSummary(params: Record<string, number | string | boolean>): string {
  const entries = Object.entries(params);
  if (entries.length === 0) return '—';
  return entries.map(([k, v]) => `${k}: ${String(v)}`).join(', ');
}

export function buildMarkdownReport(
  doc: CircuitDocument,
  dcResult: DcSolveResult | null,
  transientResult: TransientSolveResult | null,
  observations = ''
): string {
  const lines: string[] = [
    `# SRTRONIX Virtual Lab — Circuit Simulation Report`,
    ``,
    `**Circuit:** ${doc.name}`,
    `**Generated:** ${new Date().toLocaleString()}`,
    `**Simulation Notice:** Browser-based mathematical simulation (Modified Nodal Analysis / Backward Euler). Not calibrated hardware measurements.`,
    ``,
    `## 1. Component Bill of Materials`,
    `| Label | Type | Parameters |`,
    `| --- | --- | --- |`,
    ...doc.components.map(
      (c) => `| ${c.label} | ${c.type} | ${formatParamSummary(c.params)} |`
    ),
    ``,
  ];

  if (dcResult && dcResult.ok) {
    lines.push(`## 2. DC Nodal Analysis Results`);
    lines.push(`- **Matrix Size:** ${dcResult.matrixSize} × ${dcResult.matrixSize}`);
    lines.push(`- **Iterations:** ${dcResult.iterations}`);
    lines.push(`- **Total Source Power:** ${(dcResult.totalSourcePowerW * 1000).toFixed(3)} mW`);
    lines.push(`- **Total Dissipated Power:** ${(dcResult.totalDissipatedPowerW * 1000).toFixed(3)} mW`);
    lines.push(`- **Max KCL Residual:** ${dcResult.kclMaxErrorA.toExponential(2)} A`);
    lines.push(``);
    lines.push(`### Node Voltages`);
    lines.push(`| Node | Voltage (V) |`);
    lines.push(`| --- | --- |`);
    for (const [nodeId, v] of Object.entries(dcResult.nodeVoltages)) {
      const label = Number(nodeId) === 0 ? 'GND (0)' : `N${nodeId}`;
      lines.push(`| ${label} | ${v.toFixed(4)} |`);
    }
    lines.push(``);
    lines.push(`### Branch Currents & Power`);
    lines.push(`| Component | Voltage Drop (V) | Current (mA) | Power (mW) | State |`);
    lines.push(`| --- | --- | --- | --- | --- |`);
    for (const br of Object.values(dcResult.branchResults)) {
      lines.push(
        `| ${br.label} | ${br.voltageDropV.toFixed(4)} | ${(br.currentA * 1000).toFixed(4)} | ${(
          br.powerW * 1000
        ).toFixed(4)} | ${br.stateLabel ?? '—'} |`
      );
    }
    lines.push(``);
  }

  if (transientResult && transientResult.ok) {
    lines.push(`## 3. Transient Simulation Configuration`);
    lines.push(`- **Integration Method:** Backward Euler`);
    lines.push(`- **Duration:** ${(transientResult.durationSec * 1000).toFixed(3)} ms`);
    lines.push(`- **Time Step (dt):** ${(transientResult.dtSec * 1000).toFixed(4)} ms`);
    lines.push(`- **Samples Captured:** ${transientResult.samples.length}`);
    lines.push(``);
  }

  lines.push(`## 4. Observations & Conclusion`);
  lines.push(observations.trim() || '_Record your experimental observations and conclusions here._');
  return lines.join('\n');
}

export function downloadTextFile(filename: string, content: string, mimeType = 'text/markdown') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function openPrintableReport(
  doc: CircuitDocument,
  dcResult: DcSolveResult | null,
  transientResult: TransientSolveResult | null,
  observations = ''
) {
  const win = window.open('', '_blank', 'width=900,height=720');
  if (!win) return;

  const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  const compRows = doc.components
    .map(
      (c) =>
        `<tr><td><strong>${esc(c.label)}</strong></td><td>${esc(c.type)}</td><td>${esc(
          formatParamSummary(c.params)
        )}</td></tr>`
    )
    .join('');

  const nodeRows =
    dcResult && dcResult.ok
      ? Object.entries(dcResult.nodeVoltages)
          .map(
            ([id, v]) =>
              `<tr><td>${Number(id) === 0 ? 'GND (0)' : `N${id}`}</td><td>${v.toFixed(4)} V</td></tr>`
          )
          .join('')
      : '';

  const branchRows =
    dcResult && dcResult.ok
      ? Object.values(dcResult.branchResults)
          .map(
            (b) =>
              `<tr><td>${esc(b.label)}</td><td>${b.voltageDropV.toFixed(4)} V</td><td>${(
                b.currentA * 1000
              ).toFixed(4)} mA</td><td>${(b.powerW * 1000).toFixed(4)} mW</td><td>${esc(
                b.stateLabel ?? '—'
              )}</td></tr>`
          )
          .join('')
      : '';

  win.document.write(`<!doctype html><html><head><title>${esc(
    doc.name
  )} — SRTRONIX Circuit Report</title><style>
    body { font-family: system-ui, -apple-system, sans-serif; color: #081938; padding: 32px; max-width: 820px; margin: auto; }
    h1 { font-size: 22px; margin-bottom: 4px; }
    .meta { font-size: 12px; color: #475569; margin-bottom: 18px; border-bottom: 2px solid #081938; padding-bottom: 10px; }
    .notice { background: #f0f9ff; border: 1px solid #bae6fd; padding: 8px 12px; font-size: 11px; margin-bottom: 18px; border-radius: 6px; }
    h2 { font-size: 15px; margin-top: 22px; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; margin-top: 8px; }
    th, td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; }
    th { background: #f1f5f9; }
    @media print { button { display: none; } }
  </style></head><body>
    <button onclick="window.print()" style="float:right;padding:6px 14px;background:#081938;color:#fff;border:none;border-radius:6px;cursor:pointer;">Print / Save PDF</button>
    <h1>${esc(doc.name)}</h1>
    <div class="meta">SRTRONIX Virtual Lab · Circuit Simulation Report · ${esc(
      new Date().toLocaleString()
    )}</div>
    <div class="notice"><strong>Simulation Notice:</strong> Results are produced by a mathematical MNA / Backward Euler browser solver and are not calibrated physical hardware measurements.</div>
    <h2>1. Components</h2>
    <table><thead><tr><th>Label</th><th>Type</th><th>Parameters</th></tr></thead><tbody>${compRows}</tbody></table>
    ${
      dcResult && dcResult.ok
        ? `<h2>2. DC Nodal Voltages</h2><table><thead><tr><th>Node</th><th>Voltage</th></tr></thead><tbody>${nodeRows}</tbody></table>
           <h2>3. Branch Currents &amp; Power</h2><table><thead><tr><th>Component</th><th>Voltage Drop</th><th>Current</th><th>Power</th><th>State</th></tr></thead><tbody>${branchRows}</tbody></table>
           <p style="font-size:12px;"><strong>Total Source Power:</strong> ${(
             dcResult.totalSourcePowerW * 1000
           ).toFixed(3)} mW · <strong>Total Dissipated Power:</strong> ${(
             dcResult.totalDissipatedPowerW * 1000
           ).toFixed(3)} mW · <strong>Max KCL Residual:</strong> ${dcResult.kclMaxErrorA.toExponential(
             2
           )} A</p>`
        : ''
    }
    ${
      transientResult && transientResult.ok
        ? `<h2>4. Transient Analysis Summary</h2><p style="font-size:12px;">Method: Backward Euler · Duration: ${(
            transientResult.durationSec * 1000
          ).toFixed(3)} ms · Time step: ${(transientResult.dtSec * 1000).toFixed(4)} ms · Samples: ${
            transientResult.samples.length
          }</p>`
        : ''
    }
    <h2>Observations &amp; Conclusion</h2>
    <p style="font-size:13px;white-space:pre-wrap;">${esc(
      observations.trim() || 'No written observations recorded.'
    )}</p>
  </body></html>`);
  win.document.close();
}
