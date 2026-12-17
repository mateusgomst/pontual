import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ClockService } from '../../core/clock.service';
import { DayResult, summarize } from '../../core/domain/calculator';
import { Period } from '../../core/domain/models';
import {
  addDays,
  addMonths,
  endOfMonth,
  formatClock,
  formatDuration,
  isIsoDate,
  startOfMonth,
  startOfWeek,
} from '../../core/domain/time';
import { LedgerService } from '../../core/ledger.service';
import { StoreService } from '../../core/storage/store.service';
import { Balance } from '../../shared/balance';
import { fullDate, kindLabel, monthLabel, shortDay } from '../../shared/format';
import { Icon } from '../../shared/icon';

interface Week {
  from: string;
  to: string;
  days: DayResult[];
  worked: number;
  balance: number;
}

@Component({
  selector: 'app-history-page',
  imports: [RouterLink, Icon, Balance],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col gap-3 md:gap-4 h-full min-h-0' },
  templateUrl: './history-page.html',
})
export default class HistoryPage {
  private readonly ledger = inject(LedgerService);
  private readonly store = inject(StoreService);
  private readonly router = inject(Router);
  protected readonly clock = inject(ClockService);

  /** Query params `?mes=2026-12&ver=lista`. */
  readonly mes = input<string>();
  readonly ver = input<string>();

  protected readonly fmtDur = formatDuration;
  protected readonly kindLabel = kindLabel;
  protected readonly shortDay = shortDay;
  protected readonly fullDate = fullDate;
  private readonly weekStart = computed(() => this.store.prefs().weekStart);
  protected readonly weekdays = computed(() => {
    const names = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    return [...names.slice(this.weekStart()), ...names.slice(0, this.weekStart())];
  });

  protected readonly view = computed(() => (this.ver() === 'lista' ? 'list' : 'calendar'));

  protected readonly month = computed(() => {
    const m = this.mes();
    return m && isIsoDate(`${m}-01`) ? `${m}-01` : startOfMonth(this.clock.today());
  });
  protected readonly monthTitle = computed(() => monthLabel(this.month()));
  protected readonly isCurrentMonth = computed(() => this.month() === startOfMonth(this.clock.today()));

  protected readonly monthDays = computed(() => this.ledger.range(this.month(), endOfMonth(this.month())));
  protected readonly monthSummary = computed(() => summarize(this.monthDays()));
  protected readonly bank = this.ledger.bank;
  protected readonly incomplete = computed(
    () => this.monthDays().filter((d) => d.status === 'incomplete' && d.date !== this.clock.today()).length,
  );

  /** Grade do calendário: semanas completas de segunda a domingo. */
  protected readonly grid = computed(() => {
    const from = startOfWeek(this.month(), this.weekStart());
    const last = endOfMonth(this.month());
    const to = addDays(startOfWeek(last, this.weekStart()), 6);
    const days = this.ledger.range(from, to);
    const weeks: DayResult[][] = [];
    for (let i = 0; i < days.length; i += 7) weeks.push(days.slice(i, i + 7));
    return weeks;
  });

  /** Lista: dias com registro ou dias úteis até hoje, agrupados por semana (mais recente primeiro). */
  protected readonly weeks = computed<Week[]>(() => {
    const today = this.clock.today();
    const visible = this.monthDays().filter(
      (d) => d.status !== 'empty' || d.kind !== 'work' || (d.expected > 0 && d.date <= today),
    );
    const map = new Map<string, DayResult[]>();
    for (const d of visible) {
      const key = startOfWeek(d.date, this.weekStart());
      map.set(key, [...(map.get(key) ?? []), d]);
    }
    return [...map.entries()]
      .sort((a, b) => b[0].localeCompare(a[0]))
      .map(([from, days]) => {
        const s = summarize(days);
        return { from, to: addDays(from, 6), days: [...days].reverse(), worked: s.worked, balance: s.balance };
      });
  });

  protected inMonth(d: DayResult): boolean {
    return d.date.slice(0, 7) === this.month().slice(0, 7);
  }

  protected cellLabel(d: DayResult): string {
    const parts = [fullDate(d.date)];
    if (d.kind !== 'work') parts.push(kindLabel(d.kind));
    if (d.status !== 'empty') parts.push(`${formatDuration(d.worked)} trabalhadas`);
    if (d.counted) parts.push(`saldo ${formatDuration(d.balance, true)}`);
    else if (d.status === 'incomplete') parts.push('batidas incompletas');
    return parts.join(', ');
  }

  protected dayNumber(d: DayResult): number {
    return Number(d.date.slice(8));
  }

  protected punches(periods: Period[]): string {
    return periods
      .flatMap((p) => [p.start, p.end])
      .map((m) => (m === null ? '--:--' : formatClock(m)))
      .join('  ')
      .replace(/(\s+--:--)+$/, '');
  }

  protected weekRange(w: Week): string {
    const a = Number(w.from.slice(8));
    const b = fullDate(w.to);
    return `${a} a ${b.replace(/ de \d{4}$/, '')}`;
  }

  protected link(d: DayResult): string[] {
    return d.date === this.clock.today() ? ['/dia'] : ['/dia', d.date];
  }

  protected shift(months: number): void {
    this.go(addMonths(this.month(), months).slice(0, 7), this.ver());
  }

  protected thisMonth(): void {
    this.go(undefined, this.ver());
  }

  protected setView(v: 'calendar' | 'list'): void {
    const mes = this.isCurrentMonth() ? undefined : this.month().slice(0, 7);
    this.go(mes, v === 'list' ? 'lista' : undefined);
  }

  private go(mes: string | undefined, ver: string | undefined): void {
    this.router.navigate(['/historico'], { queryParams: { mes, ver }, replaceUrl: true });
  }
}
