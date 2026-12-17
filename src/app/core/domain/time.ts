import { IsoDate } from './models';

const DAY = 1440;

/** `"08:05"` → 485. Retorna `null` para vazio ou inválido. */
export function parseHHmm(value: string | null | undefined): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(value?.trim() ?? '');
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h > 23 || min > 59) return null;
  return h * 60 + min;
}

/** Horário de relógio: 1058 → `"17:38"`. Passa da meia-noite com módulo. */
export function formatClock(minutes: number | null): string {
  if (minutes === null) return '';
  const m = ((Math.round(minutes) % DAY) + DAY) % DAY;
  return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
}

/** Duração: 528 → `"8:48"`; com `signed`, 12 → `"+0:12"` e -65 → `"−1:05"`. */
export function formatDuration(minutes: number, signed = false): string {
  const abs = Math.abs(Math.round(minutes));
  const body = `${Math.floor(abs / 60)}:${pad(abs % 60)}`;
  if (!signed) return minutes < 0 ? `−${body}` : body;
  if (abs === 0) return `±${body}`;
  return `${minutes > 0 ? '+' : '−'}${body}`;
}

/** Minutos entre dois horários; saída menor que a entrada cruza a meia-noite. */
export function span(start: number, end: number): number {
  return end >= start ? end - start : end + DAY - start;
}

function pad(n: number): string {
  return n.toString().padStart(2, '0');
}

// ---- Datas locais (sem fuso: tudo ao meio-dia para escapar do horário de verão) ----

export function toIsoDate(d: Date): IsoDate {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function fromIsoDate(iso: IsoDate): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d, 12);
}

export function isIsoDate(value: unknown): value is IsoDate {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !isNaN(fromIsoDate(value).getTime());
}

export function today(): IsoDate {
  return toIsoDate(new Date());
}

export function nowMinutes(): number {
  const d = new Date();
  return d.getHours() * 60 + d.getMinutes();
}

export function addDays(iso: IsoDate, days: number): IsoDate {
  const d = fromIsoDate(iso);
  d.setDate(d.getDate() + days);
  return toIsoDate(d);
}

/** 0 = domingo … 6 = sábado. */
export function weekday(iso: IsoDate): number {
  return fromIsoDate(iso).getDay();
}

/** Primeiro dia da semana de `iso` (`weekStart`: 1 = segunda, 0 = domingo). */
export function startOfWeek(iso: IsoDate, weekStart = 1): IsoDate {
  return addDays(iso, -((weekday(iso) - weekStart + 7) % 7));
}

export function startOfMonth(iso: IsoDate): IsoDate {
  return `${iso.slice(0, 7)}-01`;
}

export function endOfMonth(iso: IsoDate): IsoDate {
  const d = fromIsoDate(startOfMonth(iso));
  d.setMonth(d.getMonth() + 1, 0);
  return toIsoDate(d);
}

export function addMonths(iso: IsoDate, months: number): IsoDate {
  const d = fromIsoDate(startOfMonth(iso));
  d.setMonth(d.getMonth() + months);
  return toIsoDate(d);
}

/** Todas as datas de `from` a `to`, inclusive. */
export function dateRange(from: IsoDate, to: IsoDate): IsoDate[] {
  const out: IsoDate[] = [];
  for (let d = from; d <= to; d = addDays(d, 1)) out.push(d);
  return out;
}
