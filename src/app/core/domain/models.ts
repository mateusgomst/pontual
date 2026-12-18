/** Data local no formato `YYYY-MM-DD`. */
export type IsoDate = string;

export type DayKind = 'work' | 'remote' | 'off' | 'holiday' | 'vacation' | 'sick';

export const DAY_KINDS: readonly { value: DayKind; label: string }[] = [
  { value: 'work', label: 'Dia de trabalho' },
  { value: 'remote', label: 'Home office' },
  { value: 'off', label: 'Folga' },
  { value: 'holiday', label: 'Feriado' },
  { value: 'vacation', label: 'Férias' },
  { value: 'sick', label: 'Atestado' },
];

/** Um período de trabalho. Horários em minutos desde 00:00. */
export interface Period {
  start: number | null;
  end: number | null;
}

export interface DayRecord {
  date: IsoDate;
  periods: Period[];
  kind: DayKind;
  note?: string;
}

/** Regra de jornada válida a partir de `validFrom` até a próxima vigência. */
export interface Schedule {
  id: string;
  validFrom: IsoDate;
  weeklyMinutes: number;
  /** Dias úteis: 0 = domingo … 6 = sábado. */
  workdays: number[];
  toleranceMin: number;
  gainMin: number;
}

export const DEFAULT_SCHEDULE: Schedule = {
  id: 'default',
  validFrom: '2000-01-01',
  weeklyMinutes: 42 * 60,
  workdays: [1, 2, 3, 4, 5],
  toleranceMin: 10,
  gainMin: 21,
};

/**
 * Vigências de quem abre o app pela primeira vez: 44h (8h48) até 15/12/2026 e 42h (8h24) a partir
 * de 16/12/2026, a data em que o ERP passou a cobrar 8h24.
 * ponytail: data fixa da empresa; vira configuração se outro time usar outra data.
 */
export const DEFAULT_SCHEDULES: readonly Schedule[] = [
  { ...DEFAULT_SCHEDULE, weeklyMinutes: 44 * 60 },
  { ...DEFAULT_SCHEDULE, id: '42h-2026-12-16', validFrom: '2026-12-16' },
];
