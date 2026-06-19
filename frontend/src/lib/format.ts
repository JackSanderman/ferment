import { KIND_META, type Kind } from './contract';

// Human label for the reading value (always a labeled quantity with units,
// never a generic score).
export function readingLabel(kind: Kind, reading: number): string {
  const unit = KIND_META[kind].unit;
  if (unit === 'pH x10') return `pH ${(reading / 10).toFixed(1)}`;
  if (unit === 'Brix') return `${reading} Bx`;
  if (unit === 'C') return `${reading} C`;
  return `${reading} ${unit}`;
}

export function readingUnitWord(kind: Kind): string {
  const unit = KIND_META[kind].unit;
  if (unit === 'pH x10') return 'acidity';
  if (unit === 'Brix') return 'sugar';
  if (unit === 'C') return 'core temp';
  return 'reading';
}

// Where the reading sits inside the kind's overall working range, as 0..1,
// for gauge fills and bloom intensity. This is presentation only.
export function readingFraction(kind: Kind, reading: number): number {
  const [lo, hi] = KIND_META[kind].clamp;
  if (hi === lo) return 0.5;
  const f = (reading - lo) / (hi - lo);
  return Math.max(0, Math.min(1, f));
}

// Stage progress 0..1 across the kind's stages.
export function stageFraction(stageIndex: number, total: number): number {
  if (total <= 1) return 1;
  return Math.max(0, Math.min(1, stageIndex / (total - 1)));
}

// A warm cellar tint for the must, shifting from pale to deep as the culture
// works. Returns rgb() strings tuned per kind family.
export function mustColor(kind: Kind, reading: number, status: string): { fill: string; haze: string } {
  if (status === 'SPOILED') return { fill: 'rgba(120, 70, 55, 0.78)', haze: 'rgba(160, 88, 64, 0.5)' };
  const f = readingFraction(kind, reading);
  switch (kind) {
    case 'SOURDOUGH':
      return { fill: `rgba(${214 - f * 40}, ${178 - f * 50}, ${120 - f * 40}, ${0.6 + f * 0.25})`, haze: 'rgba(236, 224, 203, 0.4)' };
    case 'WINE':
      return { fill: `rgba(${150 + f * 40}, ${40 + f * 20}, ${70 + f * 30}, ${0.55 + f * 0.3})`, haze: 'rgba(190, 90, 110, 0.4)' };
    case 'KOMBUCHA':
      return { fill: `rgba(${190 - f * 40}, ${140 - f * 30}, ${70 + f * 10}, ${0.55 + f * 0.25})`, haze: 'rgba(210, 170, 90, 0.4)' };
    case 'KEFIR':
      return { fill: `rgba(${236 - f * 20}, ${232 - f * 20}, ${220 - f * 25}, ${0.7 + f * 0.2})`, haze: 'rgba(245, 243, 235, 0.5)' };
    case 'COMPOST':
      return { fill: `rgba(${90 + f * 40}, ${70 + f * 30}, ${45 + f * 15}, ${0.7 + f * 0.2})`, haze: 'rgba(120, 95, 60, 0.45)' };
    default:
      return { fill: 'rgba(217, 138, 61, 0.6)', haze: 'rgba(236, 224, 203, 0.4)' };
  }
}

export function kindTagline(kind: Kind): string {
  switch (kind) {
    case 'SOURDOUGH':
      return 'wild flour starter';
    case 'WINE':
      return 'must turning to wine';
    case 'KOMBUCHA':
      return 'sweet tea and a SCOBY';
    case 'KEFIR':
      return 'grains setting milk';
    case 'COMPOST':
      return 'a heap learning to breathe';
    default:
      return '';
  }
}

export function statusWord(status: string): string {
  if (status === 'MATURE') return 'matured';
  if (status === 'SPOILED') return 'spoiled';
  return 'alive';
}

export function timeAgoLabel(created: string): string {
  // `created` is a sequence number from the contract, shown as the cellar entry.
  const n = Number(created);
  if (Number.isFinite(n) && n > 0) return `cellar entry no. ${n}`;
  return 'cellar entry';
}
