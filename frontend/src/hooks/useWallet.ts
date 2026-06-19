'use client';

import { useCallback, useEffect, useState } from 'react';
import { BRADBURY_PARAMS } from '@/lib/contract';

type Eth = {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
  on?: (event: string, handler: (...args: unknown[]) => void) => void;
  removeListener?: (event: string, handler: (...args: unknown[]) => void) => void;
};

declare global {
  interface Window {
    ethereum?: Eth;
  }
}

export interface WalletState {
  address: `0x${string}` | null;
  chainId: string | null;
  connecting: boolean;
  hasProvider: boolean;
  error: string | null;
}

const TARGET_CHAIN = BRADBURY_PARAMS.chainId.toLowerCase();

export function useWallet() {
  const [state, setState] = useState<WalletState>({
    address: null,
    chainId: null,
    connecting: false,
    hasProvider: false,
    error: null,
  });

  useEffect(() => {
    setState((s) => ({ ...s, hasProvider: typeof window !== 'undefined' && !!window.ethereum }));
  }, []);

  const refreshChain = useCallback(async () => {
    if (!window.ethereum) return;
    try {
      const cid = (await window.ethereum.request({ method: 'eth_chainId' })) as string;
      setState((s) => ({ ...s, chainId: cid }));
    } catch {
      /* ignore */
    }
  }, []);

  const connect = useCallback(async () => {
    if (!window.ethereum) {
      setState((s) => ({ ...s, error: 'No wallet detected. Install MetaMask to tend a culture.' }));
      return;
    }
    setState((s) => ({ ...s, connecting: true, error: null }));
    try {
      const accounts = (await window.ethereum.request({ method: 'eth_requestAccounts' })) as string[];
      try {
        await window.ethereum.request({
          method: 'wallet_addEthereumChain',
          params: [BRADBURY_PARAMS],
        });
      } catch {
        /* chain may already be present */
      }
      try {
        await window.ethereum.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: BRADBURY_PARAMS.chainId }],
        });
      } catch {
        /* user may decline switch */
      }
      const cid = (await window.ethereum.request({ method: 'eth_chainId' })) as string;
      setState((s) => ({
        ...s,
        address: (accounts?.[0] as `0x${string}`) ?? null,
        chainId: cid,
        connecting: false,
        error: null,
      }));
    } catch (e) {
      const msg = String((e as { message?: string })?.message ?? e ?? '');
      setState((s) => ({
        ...s,
        connecting: false,
        error: /4001|reject|denied/i.test(msg) ? 'You declined the connection.' : 'Could not connect the wallet.',
      }));
    }
  }, []);

  const disconnect = useCallback(() => {
    setState((s) => ({ ...s, address: null }));
  }, []);

  useEffect(() => {
    if (!window.ethereum?.on) return;
    const onAccounts = (...args: unknown[]) => {
      const accts = args[0] as string[];
      setState((s) => ({ ...s, address: (accts?.[0] as `0x${string}`) ?? null }));
    };
    const onChain = (...args: unknown[]) => {
      setState((s) => ({ ...s, chainId: (args[0] as string) ?? null }));
    };
    window.ethereum.on('accountsChanged', onAccounts);
    window.ethereum.on('chainChanged', onChain);
    return () => {
      window.ethereum?.removeListener?.('accountsChanged', onAccounts);
      window.ethereum?.removeListener?.('chainChanged', onChain);
    };
  }, []);

  const onTargetChain = (state.chainId ?? '').toLowerCase() === TARGET_CHAIN;

  return { ...state, onTargetChain, connect, disconnect, refreshChain };
}
