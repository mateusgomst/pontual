import { DEFAULT_SCHEDULE, DayKind, DayRecord, IsoDate, Period, Schedule } from './models';
import { span, weekday } from './time';

/** Jornada diária de uma vigência: carga semanal dividida pelos dias úteis. */
export function dailyExpected(s: Schedule): number {
  return s.workdays.length ? Math.round(s.weeklyMinutes / s.workdays.length) : 0;
}

/** Vigência mais recente com `validFrom <= date`; antes de todas, a mais antiga. */
export function scheduleFor(date: IsoDate, schedules: readonly Schedule[]): Schedule {
  if (!schedules.length) return DEFAULT_SCHEDULE;
  const sorted = [...schedules].sort((a, b) => a.validFrom.localeCompare(b.validFrom));
  let found = sorted[0];
  for (const s of sorted) if (s.validFrom <= date) found = s;
  return found;
}

export function expectedFor(date: IsoDate, kind: DayKind, schedule: Schedule): number {
  if (kind !== 'work' || !schedule.workdays.includes(weekday(date))) return 0;
  return dailyExpected(schedule);
}

/** Soma dos períodos com entrada e saída. */
export function workedMinutes(periods: readonly Period[]): number {
  return periods.reduce(
    (sum, p) => (p.start !== null && p.end !== null ? sum + span(p.start, p.end) : sum),
    0,
  );
}

/** Total dentro de `[esperado − tol, esperado + tol]` conta como o esperado (regra da calcponto). */
export function considered(worked: number, expected: number, tolerance: number): number {
  return Math.abs(worked - expected) <= tolerance ? expected : worked;
}

/** Período aberto (entrada sem saída) que deve receber a previsão de saída. */
export function openPeriodIndex(periods: readonly Period[]): number {
  const i = periods.findIndex((p) => p.start !== null && p.end === null);
  return i;
}

/**
 * Horário de saída para fechar a jornada no período aberto.
 * Sai no limite inferior da tolerância (saldo 0); `gain` soma minutos para sair com saldo positivo.
 */
export function predictExit(
  periods: readonly Period[],
  expected: number,
  tolerance: number,
  gain: number,
): number | null {
  const i = openPeriodIndex(periods);
  if (i < 0) return null;
  const remaining = Math.max(0, expected - tolerance - workedMinutes(periods));
  return periods[i].start! + remaining + gain;
}

export interface EntranceExitInput {
  entrance: number | null;
  exit: number | null;
  lunch: number;
}

export interface EntranceExitResult {
  entrance: number;
  exit: number;
  worked: number;
  considered: number;
  balance: number;
}

/**
 * Modo Entrada/Saída: informa um dos dois horários e o almoço; calcula o outro.
 * Com os dois informados, só calcula o saldo.
 * Diferença deliberada da calcponto: lá o "ganhar minutos" atrasava a entrada calculada
 * (saldo negativo); aqui ele adianta a entrada, coerente com o cálculo pela entrada.
 */
export function solveEntranceExit(
  input: EntranceExitInput,
  expected: number,
  tolerance: number,
  gain: number,
): EntranceExitResult | null {
  const target = expected - tolerance + gain;
  let { entrance, exit } = input;
  if (entrance === null && exit === null) return null;
  if (exit === null) exit = entrance! + input.lunch + target;
  if (entrance === null) entrance = exit - input.lunch - target;
  const worked = span(entrance, exit) - input.lunch;
  const cons = considered(worked, expected, tolerance);
  return { entrance, exit, worked, considered: cons, balance: cons - expected };
}

export type DayStatus = 'empty' | 'incomplete' | 'complete';

export interface DayResult {
  date: IsoDate;
  kind: DayKind;
  note?: string;
  periods: Period[];
  punches: number;
  worked: number;
  expected: number;
  considered: number;
  balance: number;
  status: DayStatus;
  /** Entra no banco de horas: tem batidas e nenhum período aberto. */
  counted: boolean;
  schedule: Schedule;
}

/**
 * `homeDays`: dias da semana de home office (0 = domingo). Dia útil sem batida nesses dias vira
 * home office; qualquer batida torna o dia presencial, mesmo marcado como home office.
 */
export function dayResult(
  date: IsoDate,
  record: DayRecord | undefined,
  schedules: readonly Schedule[],
  homeDays: readonly number[] = [],
): DayResult {
  const schedule = scheduleFor(date, schedules);
  const periods = record?.periods ?? [];
  const punches = periods.reduce((n, p) => n + (p.start !== null ? 1 : 0) + (p.end !== null ? 1 : 0), 0);
  let kind = record?.kind ?? 'work';
  if (punches && kind === 'remote') kind = 'work';
  else if (!punches && kind === 'work' && homeDays.includes(weekday(date)) && schedule.workdays.includes(weekday(date))) {
    kind = 'remote';
  }
  const hasOpen = periods.some((p) => (p.start === null) !== (p.end === null));
  const status: DayStatus = punches === 0 ? 'empty' : hasOpen ? 'incomplete' : 'complete';
  const expected = expectedFor(date, kind, schedule);
  const worked = workedMinutes(periods);
  const cons = considered(worked, expected, schedule.toleranceMin);
  return {
    date,
    kind,
    note: record?.note,
    periods,
    punches,
    worked,
    expected,
    considered: cons,
    balance: cons - expected,
    status,
    counted: status === 'complete',
    schedule,
  };
}

export interface Summary {
  worked: number;
  expected: number;
  balance: number;
  countedDays: number;
  avgWorked: number;
}

export function summarize(days: readonly DayResult[]): Summary {
  let worked = 0;
  let expected = 0;
  let balance = 0;
  let countedDays = 0;
  for (const d of days) {
    if (!d.counted) continue;
    worked += d.worked;
    expected += d.expected;
    balance += d.balance;
    countedDays++;
  }
  return {
    worked,
    expected,
    balance,
    countedDays,
    avgWorked: countedDays ? Math.round(worked / countedDays) : 0,
  };
}
