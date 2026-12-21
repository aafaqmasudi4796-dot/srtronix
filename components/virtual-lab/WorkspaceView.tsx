'use client';

import React, { useEffect, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  Bookmark,
  HardDrive,
  Info,
  LogOut,
  Trash2,
  User,
} from 'lucide-react';
import {
  buildSnapshotLaunchHref,
  deleteLabSnapshot,
  loadLabSnapshots,
  type SavedLabSnapshot,
} from '@/lib/virtual-lab/workspaceStorage';
import { formatFrequency, formatVoltage } from '@/lib/virtual-lab/signalEngine';
import { createSupabaseBrowserClient } from '@/lib/supabase/browser';

interface WorkspaceUser {
  email?: string;
}

const subscribeHydrated = () => () => {};
const getHydratedSnapshot = () => true;
const getServerHydratedSnapshot = () => false;

const snapshotListeners = new Set<() => void>();
let cachedRawSnapshots: string | null = null;
let cachedParsedSnapshots: SavedLabSnapshot[] = [];
const EMPTY_SNAPSHOTS: SavedLabSnapshot[] = [];

function notifySnapshotListeners() {
  cachedRawSnapshots = null;
  snapshotListeners.forEach((cb) => cb());
}

function subscribeSnapshots(callback: () => void) {
  snapshotListeners.add(callback);
  const onStorage = () => notifySnapshotListeners();
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', onStorage);
  }
  return () => {
    snapshotListeners.delete(callback);
    if (typeof window !== 'undefined') {
      window.removeEventListener('storage', onStorage);
    }
  };
}

function getClientSnapshots(): SavedLabSnapshot[] {
  if (typeof window === 'undefined') return EMPTY_SNAPSHOTS;
  const raw = window.localStorage.getItem('srtronix_virtual_lab_snapshots_v1');
  if (raw === cachedRawSnapshots) return cachedParsedSnapshots;
  cachedRawSnapshots = raw;
  cachedParsedSnapshots = loadLabSnapshots();
  return cachedParsedSnapshots;
}

export function WorkspaceView() {
  const router = useRouter();
  const loaded = useSyncExternalStore(
    subscribeHydrated,
    getHydratedSnapshot,
    getServerHydratedSnapshot
  );
  const snapshots = useSyncExternalStore(
    subscribeSnapshots,
    getClientSnapshots,
    () => EMPTY_SNAPSHOTS
  );
  const [user, setUser] = useState<WorkspaceUser | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    let active = true;
    try {
      const supabase = createSupabaseBrowserClient();
      supabase.auth
        .getUser()
        .then(({ data }) => {
          if (active && data?.user) {
            setUser({ email: data.user.email });
          }
        })
        .catch(() => {
          // Guest mode
        });
    } catch {
      // Guest mode
    }
    return () => {
      active = false;
    };
  }, []);

  const handleDelete = (id: string) => {
    deleteLabSnapshot(id);
    notifySnapshotListeners();
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      setUser(null);
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <div className="bg-white min-h-[calc(100vh-3.5rem)]">
      <div className="border-b border-slate-200 bg-slate-50/70">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1D4ED8] mb-2">
                <Bookmark className="h-3.5 w-3.5" />
                <span>Saved Configurations</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#081938]">
                My Workspace
              </h1>
              <p className="mt-2 max-w-2xl text-sm sm:text-base text-slate-600">
                Reload saved oscilloscope, function generator, and spectrum configurations directly into the Virtual Lab workbench.
              </p>
            </div>

            {user ? (
              <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-4 py-2.5">
                <User className="h-4 w-4 text-[#1D4ED8]" />
                <div className="text-xs">
                  <div className="font-semibold text-[#081938]">
                    {user.email || 'Authenticated User'}
                  </div>
                  <div className="text-slate-500">Supabase session active</div>
                </div>
                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={signingOut}
                  className="ml-2 inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-50 cursor-pointer"
                >
                  <LogOut className="h-3 w-3" />
                  <span>{signingOut ? '…' : 'Sign Out'}</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-600">
                <HardDrive className="h-4 w-4 text-slate-400" />
                <span>Local Browser Session (Guest)</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <div className="flex items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-xs sm:text-sm text-slate-700">
          <Info className="h-4 w-4 shrink-0 text-[#1D4ED8] mt-0.5" />
          <p>
            Saved snapshots are stored locally in your browser via <code className="font-mono text-xs">localStorage</code>. Public user account registration and cloud workspace sync are not yet enabled on this platform.
          </p>
        </div>

        {!loaded ? (
          <div className="rounded-lg border border-slate-200 p-8 text-center text-sm text-slate-500">
            Loading workspace…
          </div>
        ) : snapshots.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50/50 p-10 text-center space-y-3">
            <Bookmark className="h-7 w-7 mx-auto text-slate-400" />
            <h2 className="text-base font-bold text-[#081938]">
              No saved instrument snapshots yet
            </h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Open any instrument on the Dashboard and click <strong>Save to Workspace</strong> to store a configuration here for quick recall.
            </p>
            <Link
              href="/virtual-lab"
              className="mt-2 inline-flex items-center gap-2 rounded-md bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#081938] transition-colors"
            >
              <span>Open Virtual Lab Workbench</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : (
          <div className="overflow-hidden rounded-lg border border-slate-200 bg-white divide-y divide-slate-200">
            {snapshots.map((snap) => (
              <div
                key={snap.id}
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-4 sm:p-5 hover:bg-slate-50/70 transition-colors"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-sm text-[#081938]">
                      {snap.label}
                    </span>
                    <span className="rounded bg-blue-50 border border-blue-200/70 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#1D4ED8]">
                      {snap.instrument}
                    </span>
                  </div>
                  <div className="font-mono text-xs text-slate-500">
                    {snap.waveform.toUpperCase()} · {formatFrequency(snap.frequencyHz)} ·{' '}
                    {formatVoltage(snap.amplitudeVp)} peak · Offset{' '}
                    {snap.offsetV >= 0 ? '+' : ''}
                    {snap.offsetV.toFixed(1)} V
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    href={buildSnapshotLaunchHref(snap)}
                    className="inline-flex items-center gap-1.5 rounded-md bg-[#081938] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8] transition-colors"
                  >
                    <span>Load</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDelete(snap.id)}
                    aria-label={`Delete snapshot ${snap.label}`}
                    className="inline-flex items-center justify-center rounded-md border border-slate-200 p-2 text-slate-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
