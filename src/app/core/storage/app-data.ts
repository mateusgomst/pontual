import { DAY_KINDS, DEFAULT_SCHEDULE, DEFAULT_SCHEDULES, DayRecord, IsoDate, Period, Schedule } from '../domain/models';
import { isIsoDate } from '../domain/time';
import { DEFAULT_PREFS, Prefs, parsePrefs } from '../appearance';

export type { ThemePref } from '../appearance';

export interface AppData {
  version: 1;
  days: Record<IsoDate, DayRecord>;
  schedules: Schedule[];
  prefs: Prefs;
}

export const STORAGE_KEY = 'pontual:v1';

export function emptyData(): AppData {
  return {
    version: 1,
    days: {},
    schedules: DEFAULT_SCHEDULES.map((s) => ({ ...s, workdays: [...s.workdays] })),
    prefs: { ...DEFAULT_PREFS },
  };
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isMinute = (v: unknown) => v === null || (Number.isInteger(v) && (v as number) >= 0 && (v as number) < 1440);
const isInt = (v: unknown, min: number, max: number) =>
  Number.isInteger(v) && (v as number) >= min && (v as number) <= max;

function isPeriod(v: unknown): v is Period {
  return isObj(v) && isMinute(v['start']) && isMinute(v['end']);
}

function isDay(v: unknown, key: string): v is DayRecord {
  return (
    isObj(v) &&
    v['date'] === key &&
    isIsoDate(key) &&
    Array.isArray(v['periods']) &&
    v['periods'].every(isPeriod) &&
    DAY_KINDS.some((k) => k.value === v['kind']) &&
    (v['note'] === undefined || typeof v['note'] === 'string')
  );
}

function isSchedule(v: unknown): v is Schedule {
  return (
    isObj(v) &&
    typeof v['id'] === 'string' &&
    isIsoDate(v['validFrom']) &&
    isInt(v['weeklyMinutes'], 0, 7 * 1440) &&
    Array.isArray(v['workdays']) &&
    v['workdays'].every((d) => isInt(d, 0, 6)) &&
    isInt(v['toleranceMin'], 0, 120) &&
    isInt(v['gainMin'], 0, 240)
  );
}

/**
 * Valida dados vindos de fora (localStorage ou arquivo importado).
 * Lança `Error` com mensagem legível quando o formato não confere.
 */
export function parseAppData(raw: unknown): AppData {
  if (!isObj(raw) || raw['version'] !== 1) throw new Error('Formato desconhecido (versão ausente ou diferente de 1).');
  const days = raw['days'];
  if (!isObj(days)) throw new Error('Campo "days" inválido.');
  for (const [key, day] of Object.entries(days)) {
    if (!isDay(day, key)) throw new Error(`Dia ${key} inválido.`);
  }
  const schedules = raw['schedules'];
  if (!Array.isArray(schedules) || !schedules.length || !schedules.every(isSchedule)) {
    throw new Error('Campo "schedules" inválido.');
  }
  // Quem nunca mexeu na vigência antiga (42h desde sempre) recebe as vigências padrão novas.
  const untouched = schedules.length === 1 && JSON.stringify(schedules[0]) === JSON.stringify(DEFAULT_SCHEDULE);
  return {
    version: 1,
    days: days as Record<IsoDate, DayRecord>,
    schedules: untouched ? emptyData().schedules : (schedules as Schedule[]),
    prefs: parsePrefs(isObj(raw['prefs']) ? raw['prefs'] : {}),
  };
}
