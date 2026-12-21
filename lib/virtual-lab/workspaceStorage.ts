import type { InstrumentTab, WaveformType } from '@/lib/virtual-lab/signalEngine';

export interface SavedLabSnapshot {
  id: string;
  label: string;
  instrument: InstrumentTab;
  waveform: WaveformType;
  frequencyHz: number;
  amplitudeVp: number;
  offsetV: number;
  savedAt: string;
}

const STORAGE_KEY = 'srtronix_virtual_lab_snapshots_v1';

export function loadLabSnapshots(): SavedLabSnapshot[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is SavedLabSnapshot =>
        Boolean(item && typeof item.id === 'string' && typeof item.label === 'string')
    );
  } catch {
    return [];
  }
}

export function saveLabSnapshot(
  snapshot: Omit<SavedLabSnapshot, 'id' | 'savedAt'>
): SavedLabSnapshot[] {
  const next: SavedLabSnapshot = {
    ...snapshot,
    id: `snap-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    savedAt: new Date().toISOString(),
  };
  const current = loadLabSnapshots();
  const updated = [next, ...current].slice(0, 20);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }
  return updated;
}

export function deleteLabSnapshot(id: string): SavedLabSnapshot[] {
  const updated = loadLabSnapshots().filter((s) => s.id !== id);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage errors cleanly
    }
  }
  return updated;
}

export function buildSnapshotLaunchHref(snap: SavedLabSnapshot): string {
  const params = new URLSearchParams({
    instrument: snap.instrument,
    wave: snap.waveform,
    freq: String(snap.frequencyHz),
    amp: String(snap.instrument === 'oscilloscope' ? snap.amplitudeVp : snap.amplitudeVp * 2),
    offset: String(snap.offsetV),
  });
  return `/virtual-lab?${params.toString()}`;
}
