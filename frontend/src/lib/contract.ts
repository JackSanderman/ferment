import { createClient } from 'genlayer-js';
import { testnetBradbury } from 'genlayer-js/chains';

// Ferment intelligent contract on GenLayer Bradbury Testnet.
// PARENT/DEPLOY: overwrite CONTRACT_ADDRESS (and DEPLOY_TX) after deploy, then rebuild.
export const CONTRACT_ADDRESS = '0xfA31045B4AFe31059B8D0C7e25D366A4944A6B1A';
// Deploy transaction hash (typed string, not a literal, so wiring it never trips TS2367).
export const DEPLOY_TX: string = '0x8054e87976741095e4c84c5ce6c7545496017f10b8c355b6799b845766a55ef2';

// A string-typed zero so the comparison below never narrows to a literal.
const ZERO: string = '0x0000000000000000000000000000000000000000';
export const IS_DEPLOYED: boolean = CONTRACT_ADDRESS !== ZERO;

export const EXPLORER = 'https://explorer-bradbury.genlayer.com';
export const FAUCET = 'https://testnet-faucet.genlayer.foundation/';

export const BRADBURY_PARAMS = {
  chainId: '0x107D', // 4221
  chainName: 'GenLayer Bradbury Testnet',
  nativeCurrency: { name: 'GEN', symbol: 'GEN', decimals: 18 },
  rpcUrls: ['https://rpc-bradbury.genlayer.com'],
  blockExplorerUrls: ['https://explorer-bradbury.genlayer.com/'],
};

export const readClient = createClient({ chain: testnetBradbury });

export const makeWalletClient = (account: `0x${string}`) =>
  createClient({ chain: testnetBradbury, account });

export type WalletClient = ReturnType<typeof makeWalletClient>;

const ADDRESS = CONTRACT_ADDRESS as `0x${string}`;

export const shortAddr = (a: string, lead = 6, tail = 4): string => {
  const s = String(a ?? '');
  if (s.length <= lead + tail + 1) return s;
  return `${s.slice(0, lead)}\u2026${s.slice(-tail)}`;
};

// ---- closed sets mirrored from the contract ------------------------------

export const KINDS = ['SOURDOUGH', 'WINE', 'KOMBUCHA', 'KEFIR', 'COMPOST'] as const;
export type Kind = (typeof KINDS)[number];

export type Status = 'ALIVE' | 'MATURE' | 'SPOILED' | '';

export const LIMITS = {
  vesselNote: { min: 1, max: 120 },
  action: { min: 1, max: 160 },
} as const;

// Reading bands per kind, mirrored from the contract, used purely for the
// client-side stage gauge tint and bloom rendering (never authoritative).
export const KIND_META: Record<
  Kind,
  { unit: string; clamp: [number, number]; mature: [number, number]; ruinDir: 'below' | 'above'; ruin: number; bands: [number, number][] }
> = {
  SOURDOUGH: { unit: 'pH x10', clamp: [15, 75], mature: [33, 39], ruinDir: 'below', ruin: 27, bands: [[50, 60], [44, 52], [40, 46], [36, 42], [33, 39]] },
  WINE: { unit: 'Brix', clamp: [-2, 40], mature: [0, 4], ruinDir: 'above', ruin: 30, bands: [[20, 26], [12, 20], [6, 13], [2, 7], [0, 3]] },
  KOMBUCHA: { unit: 'pH x10', clamp: [12, 55], mature: [25, 30], ruinDir: 'below', ruin: 22, bands: [[38, 46], [34, 40], [30, 36], [27, 32], [25, 30]] },
  KEFIR: { unit: 'pH x10', clamp: [25, 75], mature: [40, 46], ruinDir: 'below', ruin: 36, bands: [[60, 68], [52, 60], [48, 54], [44, 49], [40, 46]] },
  COMPOST: { unit: 'C', clamp: [5, 95], mature: [22, 34], ruinDir: 'above', ruin: 78, bands: [[18, 30], [35, 50], [55, 70], [35, 50], [22, 34]] },
};

export interface HistoryEntry {
  action: string;
  note: string;
  stage: string;
  reading: number;
}

export interface Culture {
  id: string;
  kind: Kind;
  vessel_note: string;
  author: string;
  status: Status;
  created: string;
  stage: string;
  stage_index: number;
  reading: number;
  unit: string;
  history: HistoryEntry[];
}

export interface Stats {
  cultures: number;
  matured: number;
}

// ---- resilient reads -----------------------------------------------------

export async function withRpcRetry<T>(fn: () => Promise<T>, tries = 4): Promise<T> {
  let last: unknown;
  for (let i = 0; i < tries; i++) {
    try {
      return await fn();
    } catch (e) {
      last = e;
      if (!/rate limit|429|timeout|network|fetch|too many|not found/i.test(String(e))) throw e;
      await new Promise((r) => setTimeout(r, 2500 * 2 ** i));
    }
  }
  throw last;
}

function toRecord<T>(value: unknown): T {
  if (value instanceof Map) {
    const obj: Record<string, unknown> = {};
    for (const [k, v] of value.entries()) obj[String(k)] = normalize(v);
    return obj as T;
  }
  return value as T;
}

function normalize(value: unknown): unknown {
  if (value instanceof Map) return toRecord(value);
  if (Array.isArray(value)) return value.map(normalize);
  if (typeof value === 'bigint') return value.toString();
  return value;
}

function num(v: unknown): number {
  if (typeof v === 'number') return v;
  if (typeof v === 'bigint') return Number(v);
  const n = Number(String(v ?? '0'));
  return Number.isFinite(n) ? n : 0;
}

function str(v: unknown): string {
  return String(v ?? '');
}

export function asKind(v: unknown): Kind {
  const s = str(v).toUpperCase();
  return (KINDS as readonly string[]).includes(s) ? (s as Kind) : 'SOURDOUGH';
}

function asStatus(v: unknown): Status {
  const s = str(v).toUpperCase();
  return s === 'ALIVE' || s === 'MATURE' || s === 'SPOILED' ? (s as Status) : '';
}

function asHistory(raw: unknown): HistoryEntry {
  const r = toRecord<Record<string, unknown>>(raw);
  return {
    action: str(r.action),
    note: str(r.note),
    stage: str(r.stage),
    reading: num(r.reading),
  };
}

export function asCulture(raw: unknown): Culture {
  const r = toRecord<Record<string, unknown>>(raw);
  const hist = Array.isArray(r.history) ? (normalize(r.history) as unknown[]).map(asHistory) : [];
  return {
    id: str(r.id),
    kind: asKind(r.kind),
    vessel_note: str(r.vessel_note),
    author: str(r.author),
    status: asStatus(r.status),
    created: str(r.created),
    stage: str(r.stage),
    stage_index: num(r.stage_index),
    reading: num(r.reading),
    unit: str(r.unit),
    history: hist,
  };
}

export async function fetchCultures(start = 0): Promise<Culture[]> {
  const raw = await withRpcRetry(() =>
    readClient.readContract({ address: ADDRESS, functionName: 'get_cultures', args: [BigInt(start)] }),
  );
  const arr = (normalize(raw) as unknown[]) ?? [];
  return arr.map(asCulture);
}

export async function fetchCulture(cultureId: string): Promise<Culture | null> {
  const raw = await withRpcRetry(() =>
    readClient.readContract({ address: ADDRESS, functionName: 'get_culture', args: [cultureId] }),
  );
  const r = toRecord<Record<string, unknown>>(normalize(raw));
  if (!r || !r.id) return null;
  return asCulture(r);
}

export async function fetchKinds(): Promise<Record<string, string[]>> {
  const raw = await withRpcRetry(() =>
    readClient.readContract({ address: ADDRESS, functionName: 'get_kinds', args: [] }),
  );
  const r = toRecord<Record<string, unknown>>(normalize(raw));
  const out: Record<string, string[]> = {};
  for (const k of Object.keys(r)) {
    const v = r[k];
    out[k] = Array.isArray(v) ? (v as unknown[]).map(str) : [];
  }
  return out;
}

export async function fetchStats(): Promise<Stats> {
  const raw = await withRpcRetry(() =>
    readClient.readContract({ address: ADDRESS, functionName: 'get_stats', args: [] }),
  );
  const r = toRecord<Record<string, unknown>>(normalize(raw));
  return { cultures: num(r.cultures), matured: num(r.matured) };
}

// ---- writes --------------------------------------------------------------

export function pitchCulture(client: WalletClient, kind: Kind, vesselNote: string) {
  return client.writeContract({
    address: ADDRESS,
    functionName: 'pitch_culture',
    args: [kind, vesselNote],
    value: 0n,
  });
}

export function tendCulture(client: WalletClient, cultureId: string, action: string) {
  return client.writeContract({
    address: ADDRESS,
    functionName: 'tend',
    args: [cultureId, action],
    value: 0n,
  });
}

// ---- transaction polling -------------------------------------------------

const STATUS_NAME: Record<string, string> = {
  '1': 'PENDING',
  '2': 'PROPOSING',
  '3': 'COMMITTING',
  '4': 'REVEALING',
  '5': 'ACCEPTED',
  '6': 'UNDETERMINED',
  '7': 'FINALIZED',
  '8': 'CANCELED',
  '12': 'VALIDATORS_TIMEOUT',
  '13': 'LEADER_TIMEOUT',
};

export const statusName = (s: unknown): string =>
  STATUS_NAME[String(s)] ?? String(s ?? 'PENDING').toUpperCase();

// LEADER_TIMEOUT / VALIDATORS_TIMEOUT are intentionally absent: the network
// rotates the leader and retries, so keep polling through them.
const TERMINAL = new Set(['ACCEPTED', 'FINALIZED', 'UNDETERMINED', 'CANCELED']);

export interface LeaderDraft {
  reading?: number;
  note?: string;
  advance?: boolean;
}

function pick(obj: unknown, key: string): unknown {
  if (obj instanceof Map) return obj.get(key);
  if (obj && typeof obj === 'object') return (obj as Record<string, unknown>)[key];
  return undefined;
}

export function extractLeaderDraft(tx: unknown): LeaderDraft | null {
  try {
    const receipts = pick(pick(tx, 'consensus_data'), 'leader_receipt');
    const first = Array.isArray(receipts) ? receipts[0] : receipts;
    const b64 = pick(pick(first, 'eq_outputs'), '0');
    if (typeof b64 !== 'string' || b64.length === 0) return null;
    const text = atob(b64);
    for (let i = text.length - 1; i >= 0; i--) {
      if (text[i] !== '{') continue;
      try {
        const obj = JSON.parse(text.slice(i)) as Record<string, unknown>;
        if (obj && typeof obj === 'object' && 'reading' in obj) {
          return {
            reading: num(obj.reading),
            note: str(obj.note),
            advance: Boolean(obj.advance),
          };
        }
      } catch {
        /* keep scanning toward the start for a parseable object */
      }
    }
    return null;
  } catch {
    return null;
  }
}

export async function pollUntilDecided(
  client: WalletClient,
  hash: `0x${string}`,
  onUpdate?: (status: string, draft: LeaderDraft | null) => void,
): Promise<{ status: string; draft: LeaderDraft | null }> {
  let draft: LeaderDraft | null = null;
  for (let i = 0; i < 150; i++) {
    const tx = await client
      .getTransaction({ hash } as Parameters<typeof client.getTransaction>[0])
      .catch(() => null);
    const status = statusName(tx ? (tx as { status?: unknown }).status : 'PENDING');
    draft = extractLeaderDraft(tx) ?? draft;
    onUpdate?.(status, draft);
    if (TERMINAL.has(status)) return { status, draft };
    await new Promise((r) => setTimeout(r, 8000));
  }
  return { status: 'TIMEOUT', draft };
}

// ---- friendly error mapping ----------------------------------------------

export function friendlyError(e: unknown): string {
  const msg = String((e as { message?: string })?.message ?? e ?? '');
  if (/LackOfFundForMaxFee|insufficient funds|max fee/i.test(msg))
    return 'Not enough GEN to cover the fee reserve for an AI tending. Claim testnet GEN from the faucet and try again.';
  if (/reject|denied|4001|user rejected/i.test(msg)) return 'You waved off the signature, nothing was sent to the cellar.';
  if (/rate limit|429|too many/i.test(msg)) return 'The cellar is busy and rate limiting reads. Wait a moment and retry.';
  if (/timeout/i.test(msg)) return 'The network is congested. Your tending is still settling, check back shortly.';
  if (/not found/i.test(msg)) return 'No contract found at the configured address yet. It may still be propagating.';
  if (/execution reverted|reverted/i.test(msg)) return 'The cellar refused that action. Check the culture is still alive and the note length.';
  return msg.slice(0, 200) || 'Something went sideways. Please retry.';
}
