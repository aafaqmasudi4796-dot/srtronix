export type GateType = 'AND' | 'OR' | 'NOT' | 'NAND' | 'NOR' | 'XOR' | 'XNOR';

export type Bit = 0 | 1;

export interface GateMeta {
  type: GateType;
  label: string;
  expression: string;
  inputs: 1 | 2;
  description: string;
}

export const LOGIC_GATES: GateMeta[] = [
  { type: 'AND', label: 'AND Gate', expression: 'Y = A · B', inputs: 2, description: 'Outputs 1 only when ALL inputs are 1.' },
  { type: 'OR', label: 'OR Gate', expression: 'Y = A + B', inputs: 2, description: 'Outputs 1 when ANY input is 1.' },
  { type: 'NOT', label: 'NOT (Inverter)', expression: 'Y = Ā', inputs: 1, description: 'Outputs the logical complement of A.' },
  { type: 'NAND', label: 'NAND Gate (Universal)', expression: 'Y = ¬(A · B)', inputs: 2, description: 'Inverted AND — outputs 0 only when both inputs are 1.' },
  { type: 'NOR', label: 'NOR Gate (Universal)', expression: 'Y = ¬(A + B)', inputs: 2, description: 'Inverted OR — outputs 1 only when both inputs are 0.' },
  { type: 'XOR', label: 'XOR Gate', expression: 'Y = A ⊕ B', inputs: 2, description: 'Outputs 1 when inputs are DIFFERENT.' },
  { type: 'XNOR', label: 'XNOR Gate', expression: 'Y = ¬(A ⊕ B)', inputs: 2, description: 'Equivalence gate — outputs 1 when inputs MATCH.' },
];

export function evalGate(type: GateType, a: Bit, b: Bit = 0): Bit {
  switch (type) {
    case 'AND':
      return (a & b) as Bit;
    case 'OR':
      return (a | b) as Bit;
    case 'NOT':
      return (a ? 0 : 1) as Bit;
    case 'NAND':
      return (a & b ? 0 : 1) as Bit;
    case 'NOR':
      return (a | b ? 0 : 1) as Bit;
    case 'XOR':
      return (a ^ b) as Bit;
    case 'XNOR':
      return (a ^ b ? 0 : 1) as Bit;
  }
}

export function buildTruthTable(type: GateType): { a: Bit; b?: Bit; y: Bit }[] {
  if (type === 'NOT') {
    return [
      { a: 0, y: evalGate('NOT', 0) },
      { a: 1, y: evalGate('NOT', 1) },
    ];
  }
  const rows: { a: Bit; b: Bit; y: Bit }[] = [];
  for (const a of [0, 1] as Bit[]) {
    for (const b of [0, 1] as Bit[]) {
      rows.push({ a, b, y: evalGate(type, a, b) });
    }
  }
  return rows;
}

export interface SimplificationExample {
  id: string;
  lawName: string;
  lhsLabel: string;
  rhsLabel: string;
  evalLhs: (a: Bit, b: Bit) => Bit;
  evalRhs: (a: Bit, b: Bit) => Bit;
  explanation: string;
}

export const BOOLEAN_SIMPLIFICATIONS: SimplificationExample[] = [
  {
    id: 'demorgan-nand',
    lawName: "De Morgan's Law (Product)",
    lhsLabel: '¬(A · B)',
    rhsLabel: '¬A + ¬B',
    evalLhs: (a, b) => (a & b ? 0 : 1),
    evalRhs: (a, b) => (!a || !b ? 1 : 0),
    explanation: 'Pushing an inverter bubble across an AND gate turns it into an OR gate with inverted inputs.',
  },
  {
    id: 'demorgan-nor',
    lawName: "De Morgan's Law (Sum)",
    lhsLabel: '¬(A + B)',
    rhsLabel: '¬A · ¬B',
    evalLhs: (a, b) => (a | b ? 0 : 1),
    evalRhs: (a, b) => (!a && !b ? 1 : 0),
    explanation: 'Pushing an inverter bubble across an OR gate turns it into an AND gate with inverted inputs.',
  },
  {
    id: 'absorption',
    lawName: 'Absorption Law',
    lhsLabel: 'A + (A · B)',
    rhsLabel: 'A',
    evalLhs: (a, b) => (a | (a & b)) as Bit,
    evalRhs: (a) => a,
    explanation: 'When A is already 1, the A·B term is redundant — eliminating an entire gate.',
  },
  {
    id: 'redundancy',
    lawName: 'Complementary Reduction',
    lhsLabel: 'A + (¬A · B)',
    rhsLabel: 'A + B',
    evalLhs: (a, b) => (a | ((!a ? 1 : 0) & b)) as Bit,
    evalRhs: (a, b) => (a | b) as Bit,
    explanation: 'Since A covers all cases where A=1, the ¬A condition in ¬A·B drops out cleanly.',
  },
];

export function evalHalfAdder(a: Bit, b: Bit): { sum: Bit; carry: Bit } {
  return { sum: (a ^ b) as Bit, carry: (a & b) as Bit };
}

export function evalFullAdder(a: Bit, b: Bit, cin: Bit): { sum: Bit; cout: Bit } {
  const axb = (a ^ b) as Bit;
  return {
    sum: (axb ^ cin) as Bit,
    cout: ((a & b) | (cin & axb)) as Bit,
  };
}

export function evalMux2to1(d0: Bit, d1: Bit, sel: Bit): Bit {
  return sel === 0 ? d0 : d1;
}

export function evalDemux1to2(din: Bit, sel: Bit): { y0: Bit; y1: Bit } {
  return sel === 0 ? { y0: din, y1: 0 } : { y0: 0, y1: din };
}

export function evalSrLatch(
  prevQ: Bit,
  s: Bit,
  r: Bit
): { q: Bit; qBar: Bit; stateLabel: 'HOLD' | 'SET' | 'RESET' | 'INVALID' } {
  if (s === 0 && r === 0) return { q: prevQ, qBar: (prevQ ? 0 : 1) as Bit, stateLabel: 'HOLD' };
  if (s === 1 && r === 0) return { q: 1, qBar: 0, stateLabel: 'SET' };
  if (s === 0 && r === 1) return { q: 0, qBar: 1, stateLabel: 'RESET' };
  return { q: 0, qBar: 0, stateLabel: 'INVALID' };
}
