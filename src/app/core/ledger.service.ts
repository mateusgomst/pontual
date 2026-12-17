import { Injectable, computed, inject } from '@angular/core';
import { DayResult, dayResult, summarize } from './domain/calculator';
import { IsoDate } from './domain/models';
import { dateRange } from './domain/time';
import { StoreService } from './storage/store.service';

/** Leituras derivadas do store: resultado por dia e banco de horas. */
@Injectable({ providedIn: 'root' })
export class LedgerService {
  private readonly store = inject(StoreService);

  private readonly homeDays = computed(() => {
    const p = this.store.prefs();
    return p.homeOffice ? p.homeDays : [];
  });

  /** Banco de horas de todos os dias registrados. */
  readonly bank = computed(() => {
    const schedules = this.store.schedules();
    const home = this.homeDays();
    return summarize(Object.values(this.store.days()).map((d) => dayResult(d.date, d, schedules, home)));
  });

  day(date: IsoDate): DayResult {
    return dayResult(date, this.store.days()[date], this.store.schedules(), this.homeDays());
  }

  range(from: IsoDate, to: IsoDate): DayResult[] {
    const days = this.store.days();
    const schedules = this.store.schedules();
    const home = this.homeDays();
    return dateRange(from, to).map((d) => dayResult(d, days[d], schedules, home));
  }
}
