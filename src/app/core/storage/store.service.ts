import { Injectable, computed, effect, signal } from '@angular/core';
import { DayKind, DayRecord, IsoDate, Period, Schedule } from '../domain/models';
import { DEFAULT_PREFS, Prefs } from '../appearance';
import { AppData, STORAGE_KEY, ThemePref, emptyData, parseAppData } from './app-data';

/** Estado único do app, persistido no localStorage a cada mudança. */
@Injectable({ providedIn: 'root' })
export class StoreService {
  private readonly data = signal<AppData>(emptyData());

  /** Preenchido quando o localStorage tinha dados ilegíveis (cópia guardada em outra chave). */
  readonly recoveredFrom = signal<string | null>(null);

  readonly days = computed(() => this.data().days);
  readonly schedules = computed(() =>
    [...this.data().schedules].sort((a, b) => a.validFrom.localeCompare(b.validFrom)),
  );
  readonly prefs = computed(() => this.data().prefs);

  constructor() {
    this.load();
    effect(() => {
      const snapshot = this.data();
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
      } catch {
        // Cota cheia ou storage bloqueado: o app segue em memória.
      }
    });
  }

  private load(): void {
    let raw: string | null = null;
    try {
      raw = localStorage.getItem(STORAGE_KEY);
    } catch {
      return;
    }
    if (!raw) return;
    try {
      this.data.set(parseAppData(JSON.parse(raw)));
    } catch {
      // Nunca descarta dados do usuário: guarda a cópia ilegível antes de seguir vazio.
      const backupKey = `pontual:corrupt:${Date.now()}`;
      try {
        localStorage.setItem(backupKey, raw);
      } catch {
        /* sem espaço para a cópia */
      }
      this.recoveredFrom.set(backupKey);
    }
  }

  day(date: IsoDate): DayRecord | undefined {
    return this.days()[date];
  }

  saveDay(date: IsoDate, patch: Partial<Omit<DayRecord, 'date'>>): void {
    this.data.update((d) => {
      const current: DayRecord = d.days[date] ?? { date, periods: [], kind: 'work' };
      const next: DayRecord = { ...current, ...patch, date };
      const days = { ...d.days };
      if (isBlank(next)) delete days[date];
      else days[date] = next;
      return { ...d, days };
    });
  }

  /** Grava vários dias de uma vez (ex.: importação do ERP), substituindo os existentes. */
  applyDays(records: readonly DayRecord[]): void {
    this.data.update((d) => ({ ...d, days: { ...d.days, ...Object.fromEntries(records.map((r) => [r.date, r])) } }));
  }

  setPeriods(date: IsoDate, periods: Period[]): void {
    this.saveDay(date, { periods });
  }

  setKind(date: IsoDate, kind: DayKind): void {
    this.saveDay(date, { kind });
  }

  setNote(date: IsoDate, note: string): void {
    this.saveDay(date, { note: note.trim() ? note : undefined });
  }

  upsertSchedule(schedule: Schedule): void {
    this.data.update((d) => {
      const others = d.schedules.filter((s) => s.id !== schedule.id && s.validFrom !== schedule.validFrom);
      return { ...d, schedules: [...others, schedule] };
    });
  }

  removeSchedule(id: string): void {
    this.data.update((d) =>
      d.schedules.length > 1 ? { ...d, schedules: d.schedules.filter((s) => s.id !== id) } : d,
    );
  }

  setTheme(theme: ThemePref): void {
    this.data.update((d) => ({ ...d, prefs: { ...d.prefs, theme } }));
  }

  setPrefs(patch: Partial<Prefs>): void {
    this.data.update((d) => ({ ...d, prefs: { ...d.prefs, ...patch } }));
  }

  /** Volta a aparência ao padrão, mantendo o tema, o "ganhar minutos", o aviso de saída e o home office. */
  resetAppearance(): void {
    this.data.update((d) => ({
      ...d,
      prefs: {
        ...DEFAULT_PREFS,
        theme: d.prefs.theme,
        gain: d.prefs.gain,
        notifyExit: d.prefs.notifyExit,
        homeOffice: d.prefs.homeOffice,
        homeDays: d.prefs.homeDays,
      },
    }));
  }

  setGain(gain: boolean): void {
    this.data.update((d) => ({ ...d, prefs: { ...d.prefs, gain } }));
  }

  exportJson(): string {
    return JSON.stringify(this.data(), null, 2);
  }

  /** Substitui todos os dados. Lança `Error` se o arquivo for inválido (nada é alterado). */
  importJson(text: string): void {
    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      throw new Error('O arquivo não é um JSON válido.');
    }
    this.data.set(parseAppData(parsed));
  }

  clearAll(): void {
    this.data.set(emptyData());
  }
}

/** Dia sem nada a guardar. Um 3º período vazio, recém-adicionado, ainda conta como conteúdo. */
function isBlank(d: DayRecord): boolean {
  return d.kind === 'work' && !d.note && d.periods.length <= 2 && d.periods.every((p) => p.start === null && p.end === null);
}
