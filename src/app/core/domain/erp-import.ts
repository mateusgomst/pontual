import { DayKind, DayRecord, IsoDate, Period } from './models';
import { parseHHmm } from './time';

/** Um dia lido do Demonstrativo de Ponto: as 4 batidas (entrada, saída, entrada, saída). */
export interface ErpDay {
  punches: (number | null)[];
  holiday: boolean;
}

export interface ErpData {
  days: Map<IsoDate, ErpDay>;
  /** Abonos (ex.: "Híbrido" = home office) convertidos em tipo de dia. */
  abonos: Map<IsoDate, DayKind>;
}

const DATE = /^(\d{2})\/(\d{2})\/(\d{4})$/;

function toIso(br: string): IsoDate | null {
  const m = DATE.exec(br);
  return m ? `${m[3]}-${m[2]}-${m[1]}` : null;
}

function abonoKind(type: string): DayKind {
  if (/atestado/i.test(type)) return 'sick';
  if (/f[ée]rias/i.test(type)) return 'vacation';
  if (/feriado/i.test(type)) return 'holiday';
  if (/h[íi]brido|home/i.test(type)) return 'remote';
  return 'off';
}

/**
 * Lê o texto copiado (Ctrl+A, Ctrl+C) do Dashboard do ERP Sysout.
 * Só olha linhas que começam com data; menu, títulos e rodapé são ignorados.
 * ponytail: depende do layout atual da tabela; se o ERP mudar as colunas, ajuste aqui.
 */
export function parseErp(text: string): ErpData {
  const days = new Map<IsoDate, ErpDay>();
  const abonos = new Map<IsoDate, DayKind>();
  for (const line of text.split(/\r?\n/)) {
    const cols = line.trim().split(/\t+|\s{2,}/);
    const date = toIso(cols[0] ?? '');
    if (!date) continue;
    if (cols[2] === 'Sim' || cols[2] === 'Não') {
      // Data, Dia, Feriado, Entrada, Saída, Entrada, Saída, Total, Considerado, Saldo
      days.set(date, { holiday: cols[2] === 'Sim', punches: cols.slice(3, 7).map((c) => parseHHmm(c)) });
    } else if (cols[1]) {
      // Data, Tipo, Horas, Lançado em
      abonos.set(date, abonoKind(cols[1]));
    }
  }
  return { days, abonos };
}

export interface ErpChange {
  date: IsoDate;
  before: DayRecord | undefined;
  after: DayRecord;
}

const pairs = (flat: (number | null)[]): Period[] => {
  const out: Period[] = [];
  for (let i = 0; i < flat.length; i += 2) out.push({ start: flat[i] ?? null, end: flat[i + 1] ?? null });
  return out;
};
const hasPunch = (periods: readonly Period[]) => periods.some((p) => p.start !== null || p.end !== null);

/**
 * Junta o ERP com o que já está salvo e devolve só os dias que mudam.
 * - Batida que o ERP tem vence a local; batida local que o ERP ainda não mostra fica.
 * - Abono ou feriado só define o tipo do dia quando não há batida (bateu ponto = presencial).
 * - Dia vazio no ERP não apaga nada.
 */
export function mergeErp(saved: Readonly<Record<IsoDate, DayRecord>>, erp: ErpData): ErpChange[] {
  const dates = [...new Set([...erp.days.keys(), ...erp.abonos.keys()])].sort();
  const changes: ErpChange[] = [];
  for (const date of dates) {
    const before = saved[date];
    const after: DayRecord = before
      ? { ...before, periods: before.periods.map((p) => ({ ...p })) }
      : { date, periods: [], kind: 'work' };
    const day = erp.days.get(date);

    if (day?.punches.some((p) => p !== null)) {
      const flat = after.periods.flatMap((p) => [p.start, p.end]);
      while (flat.length < 4) flat.push(null);
      day.punches.forEach((p, i) => {
        if (p !== null) flat[i] = p;
      });
      after.periods = pairs(flat);
      if (after.kind === 'remote') after.kind = 'work';
    } else if (!hasPunch(after.periods)) {
      const kind = erp.abonos.get(date) ?? (day?.holiday ? 'holiday' : null);
      if (kind) after.kind = kind;
    }

    if (JSON.stringify(after) !== JSON.stringify(before ?? { date, periods: [], kind: 'work' })) {
      changes.push({ date, before, after });
    }
  }
  return changes;
}
