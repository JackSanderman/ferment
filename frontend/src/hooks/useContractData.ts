'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  fetchCultures,
  fetchKinds,
  fetchStats,
  IS_DEPLOYED,
  type Culture,
  type Stats,
} from '@/lib/contract';

const POLL_MS = 90_000;

export function useContractData() {
  const [cultures, setCultures] = useState<Culture[]>([]);
  const [kinds, setKinds] = useState<Record<string, string[]>>({});
  const [stats, setStats] = useState<Stats>({ cultures: 0, matured: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const aliveRef = useRef(true);
  const txInFlightRef = useRef(false);

  const setTxInFlight = useCallback((v: boolean) => {
    txInFlightRef.current = v;
  }, []);

  const load = useCallback(async (showLoading = false) => {
    if (!IS_DEPLOYED) {
      setLoading(false);
      setError('not-deployed');
      return;
    }
    if (showLoading) setLoading(true);
    try {
      const [list, st] = await Promise.all([fetchCultures(0), fetchStats()]);
      if (!aliveRef.current) return;
      setCultures(list);
      setStats(st);
      setError(null);
    } catch (e) {
      if (!aliveRef.current) return;
      setError(/not found|contract/i.test(String(e)) ? 'no-contract' : 'read-failed');
    } finally {
      if (aliveRef.current) setLoading(false);
    }
  }, []);

  const loadKinds = useCallback(async () => {
    if (!IS_DEPLOYED) return;
    try {
      const k = await fetchKinds();
      if (aliveRef.current) setKinds(k);
    } catch {
      /* kinds are also seeded statically as a fallback in the UI */
    }
  }, []);

  useEffect(() => {
    aliveRef.current = true;
    load(true);
    loadKinds();
    const id = setInterval(() => {
      if (!txInFlightRef.current) load(false);
    }, POLL_MS);
    return () => {
      aliveRef.current = false;
      clearInterval(id);
    };
  }, [load, loadKinds]);

  const derived = useMemo(() => {
    let alive = 0;
    let matured = 0;
    let spoiled = 0;
    for (const c of cultures) {
      if (c.status === 'MATURE') matured += 1;
      else if (c.status === 'SPOILED') spoiled += 1;
      else alive += 1;
    }
    return { alive, matured, spoiled };
  }, [cultures]);

  return { cultures, kinds, stats, derived, loading, error, reload: load, setTxInFlight };
}
