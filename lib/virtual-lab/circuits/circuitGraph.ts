import { getComponentDef } from './componentCatalog';
import type {
  CircuitComponentInstance,
  CircuitGraph,
  DiagnosticMessage,
  RotationDeg,
  WireConnection,
} from './types';

export function terminalKey(componentId: string, terminalId: string): string {
  return `${componentId}:${terminalId}`;
}

export function rotateOffset(
  dx: number,
  dy: number,
  rotation: RotationDeg
): { dx: number; dy: number } {
  switch (rotation) {
    case 90:
      return { dx: -dy, dy: dx };
    case 180:
      return { dx: -dx, dy: -dy };
    case 270:
      return { dx: dy, dy: -dx };
    default:
      return { dx, dy };
  }
}

export function getTerminalGridPos(
  comp: CircuitComponentInstance,
  terminalId: string
): { gx: number; gy: number } | null {
  const def = getComponentDef(comp.type);
  const term = def.terminals.find((t) => t.id === terminalId);
  if (!term) return null;
  const rot = rotateOffset(term.dx, term.dy, comp.rotation);
  return { gx: comp.gx + rot.dx, gy: comp.gy + rot.dy };
}

class UnionFind {
  private parent = new Map<string, string>();

  make(key: string) {
    if (!this.parent.has(key)) this.parent.set(key, key);
  }

  find(key: string): string {
    this.make(key);
    let root = key;
    while (this.parent.get(root) !== root) {
      root = this.parent.get(root)!;
    }
    let cur = key;
    while (cur !== root) {
      const next = this.parent.get(cur)!;
      this.parent.set(cur, root);
      cur = next;
    }
    return root;
  }

  union(a: string, b: string) {
    const ra = this.find(a);
    const rb = this.find(b);
    if (ra !== rb) this.parent.set(ra, rb);
  }
}

/**
 * Identify electrical nodes across all components using explicit wires AND
 * coincident terminal coordinates. Assigns ground node ID = 0.
 */
export function buildCircuitGraph(
  components: CircuitComponentInstance[],
  wires: WireConnection[]
): CircuitGraph {
  const diagnostics: DiagnosticMessage[] = [];
  const uf = new UnionFind();
  const compById = new Map<string, CircuitComponentInstance>();
  const posToFirstKey = new Map<string, string>();
  const keyToCoords = new Map<string, { gx: number; gy: number }>();

  for (const comp of components) {
    compById.set(comp.id, comp);
    const def = getComponentDef(comp.type);
    for (const term of def.terminals) {
      const key = terminalKey(comp.id, term.id);
      uf.make(key);
      const pos = getTerminalGridPos(comp, term.id);
      if (pos) {
        keyToCoords.set(key, pos);
        const posKey = `${pos.gx},${pos.gy}`;
        const existing = posToFirstKey.get(posKey);
        if (existing) {
          uf.union(existing, key);
        } else {
          posToFirstKey.set(posKey, key);
        }
      }
    }
  }

  // Merge explicitly wired terminals
  for (const wire of wires) {
    const aComp = compById.get(wire.from.componentId);
    const bComp = compById.get(wire.to.componentId);
    if (!aComp || !bComp) continue;
    const ka = terminalKey(wire.from.componentId, wire.from.terminalId);
    const kb = terminalKey(wire.to.componentId, wire.to.terminalId);
    uf.union(ka, kb);
  }

  // Find ground roots
  const groundKeys: string[] = [];
  for (const comp of components) {
    if (comp.type === 'ground') {
      groundKeys.push(terminalKey(comp.id, 'gnd'));
    }
  }
  const hasGround = groundKeys.length > 0;
  const groundRoots = new Set(groundKeys.map((k) => uf.find(k)));

  // Map roots -> compact integer node IDs (0 = GND)
  const rootToNode = new Map<string, number>();
  let nextNodeId = 1;
  const terminalToNode = new Map<string, number>();
  const nodeCoords = new Map<number, { gx: number; gy: number }>();
  const nodeTerminalCounts = new Map<number, number>();

  for (const comp of components) {
    const def = getComponentDef(comp.type);
    for (const term of def.terminals) {
      const key = terminalKey(comp.id, term.id);
      const root = uf.find(key);
      let nodeId: number;
      if (groundRoots.has(root)) {
        nodeId = 0;
      } else {
        const existing = rootToNode.get(root);
        if (existing !== undefined) {
          nodeId = existing;
        } else {
          nodeId = nextNodeId++;
          rootToNode.set(root, nodeId);
        }
      }
      terminalToNode.set(key, nodeId);
      nodeTerminalCounts.set(nodeId, (nodeTerminalCounts.get(nodeId) ?? 0) + 1);
      if (!nodeCoords.has(nodeId)) {
        const c = keyToCoords.get(key);
        if (c) nodeCoords.set(nodeId, c);
      }
    }
  }

  const nodeIds = Array.from(nodeTerminalCounts.keys()).sort((a, b) => a - b);
  const nodeLabels = new Map<number, string>();
  for (const id of nodeIds) {
    nodeLabels.set(id, id === 0 ? 'GND' : `N${id}`);
  }

  if (components.length === 0) {
    return {
      terminalToNode,
      nodeIds,
      hasGround: false,
      nodeLabels,
      diagnostics,
      nodeCoords,
    };
  }

  if (!hasGround) {
    diagnostics.push({
      severity: 'error',
      code: 'NO_GROUND',
      message: 'No Ground (0 V) reference found in the circuit.',
      suggestion: 'Place a Ground component and connect it to the negative/return node.',
    });
  }

  // Flag floating terminals (single connection) except single-terminal probes/ground
  for (const comp of components) {
    if (comp.type === 'ground' || comp.type === 'oscilloscope-probe') continue;
    const def = getComponentDef(comp.type);
    for (const term of def.terminals) {
      const node = terminalToNode.get(terminalKey(comp.id, term.id));
      if (node !== undefined && (nodeTerminalCounts.get(node) ?? 0) < 2) {
        diagnostics.push({
          severity: 'warning',
          code: 'FLOATING_TERMINAL',
          componentId: comp.id,
          message: `${comp.label} terminal "${term.label}" is unconnected (open circuit).`,
          suggestion: 'Draw a wire from this terminal to close the electrical path.',
        });
      }
    }
  }

  return {
    terminalToNode,
    nodeIds,
    hasGround,
    nodeLabels,
    diagnostics,
    nodeCoords,
  };
}
