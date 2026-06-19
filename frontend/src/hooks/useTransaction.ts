'use client';

import { useCallback, useRef, useState } from 'react';
import {
  makeWalletClient,
  pollUntilDecided,
  friendlyError,
  type LeaderDraft,
  type WalletClient,
} from '@/lib/contract';

export type TxPhase = 'idle' | 'wallet' | 'submitted' | 'consensus' | 'confirmed' | 'error';

export interface TxState {
  phase: TxPhase;
  hash: `0x${string}` | null;
  liveStatus: string;
  draft: LeaderDraft | null;
  error: string | null;
}

const INITIAL: TxState = { phase: 'idle', hash: null, liveStatus: '', draft: null, error: null };

export function useTransaction(account: `0x${string}` | null) {
  const [tx, setTx] = useState<TxState>(INITIAL);
  const busyRef = useRef(false);

  const reset = useCallback(() => {
    busyRef.current = false;
    setTx(INITIAL);
  }, []);

  const run = useCallback(
    async (
      send: (client: WalletClient) => Promise<unknown>,
      hooks?: { onStart?: () => void; onSettled?: (status: string) => void },
    ): Promise<{ status: string } | null> => {
      if (!account || busyRef.current) return null;
      busyRef.current = true;
      hooks?.onStart?.();
      setTx({ phase: 'wallet', hash: null, liveStatus: '', draft: null, error: null });
      try {
        const client = makeWalletClient(account);
        const hash = (await send(client)) as `0x${string}`;
        setTx((s) => ({ ...s, phase: 'submitted', hash }));
        setTx((s) => ({ ...s, phase: 'consensus', liveStatus: 'PROPOSING' }));
        const { status, draft } = await pollUntilDecided(client, hash, (status, draft) => {
          setTx((s) => ({ ...s, liveStatus: status, draft: draft ?? s.draft }));
        });
        if (status === 'ACCEPTED' || status === 'FINALIZED') {
          setTx((s) => ({ ...s, phase: 'confirmed', liveStatus: status }));
        } else if (status === 'UNDETERMINED') {
          setTx((s) => ({ ...s, phase: 'error', error: 'The validators could not agree on this tending. Try a clearer action.' }));
        } else {
          setTx((s) => ({ ...s, phase: 'error', error: 'The tending did not settle in time. It may still land, check back shortly.' }));
        }
        hooks?.onSettled?.(status);
        busyRef.current = false;
        return { status };
      } catch (e) {
        setTx((s) => ({ ...s, phase: 'error', error: friendlyError(e) }));
        busyRef.current = false;
        return null;
      }
    },
    [account],
  );

  return { tx, run, reset };
}
