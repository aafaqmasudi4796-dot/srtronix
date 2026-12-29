import type { CircuitDocument } from './types';

const STORAGE_KEY = 'srtronix_virtual_lab_circuits_v1';

export function loadSavedCircuits(): CircuitDocument[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (c): c is CircuitDocument =>
        Boolean(c && typeof c.id === 'string' && typeof c.name === 'string' && Array.isArray(c.components))
    );
  } catch {
    return [];
  }
}

export function saveCircuitProject(doc: CircuitDocument): CircuitDocument[] {
  const existing = loadSavedCircuits().filter((c) => c.id !== doc.id);
  const next = [{ ...doc, updatedAt: new Date().toISOString() }, ...existing].slice(0, 25);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Quota ignored gracefully
    }
  }
  return next;
}

export function deleteSavedCircuit(id: string): CircuitDocument[] {
  const next = loadSavedCircuits().filter((c) => c.id !== id);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore
    }
  }
  return next;
}
