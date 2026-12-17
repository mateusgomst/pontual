import { LiveAnnouncer } from '@angular/cdk/a11y';
import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ClockService } from '../../core/clock.service';
import { DayResult, dailyExpected, predictExit } from '../../core/domain/calculator';
import { DAY_KINDS, DayKind, Period } from '../../core/domain/models';
import {
  addDays,
  formatClock,
  formatDuration,
  isIsoDate,
  nowMinutes,
  startOfWeek,
} from '../../core/domain/time';
import { LedgerService } from '../../core/ledger.service';
import { StoreService } from '../../core/storage/store.service';
import { Balance } from '../../shared/balance';
import { fullDate, kindLabel, longDate, weekdayShort } from '../../shared/format';
import { Icon } from '../../shared/icon';
import { TimeInput } from '../../shared/time-input';
import { Hourglass } from '../../shared/hourglass';
import { DayRuler } from './day-ruler';

const MAX_PERIODS = 6;
const ORDINAL = ['1º', '2º', '3º', '4º', '5º', '6º'];

@Component({
  selector: 'app-day-page',
  imports: [RouterLink, Icon, Balance, DayRuler, TimeInput, Hourglass],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col gap-3 lg:gap-4 lg:h-full lg:min-h-0' },
  templateUrl: './day-page.html',
  styles: `
    .hero-num {
      margin-top: 0.25rem;
      font-size: clamp(3rem, min(13vh, 16vw), 8rem);
      line-height: 1;
      font-weight: 600;
      letter-spacing: -0.035em;
      font-variant-numeric: tabular-nums;
    }
    @media (max-width: 1023px) {
      .hero-num {
        font-size: clamp(3rem, 15vw, 6rem);
      }
    }
  `,
})
export default class DayPage {
  private readonly store = inject(StoreService);
  private readonly ledger = inject(LedgerService);
  private readonly router = inject(Router);
  private readonly announcer = inject(LiveAnnouncer);
  protected readonly clock = inject(ClockService);

  /** Parâmetro de rota `:date`. */
  readonly date = input<string>();

  protected readonly kinds = DAY_KINDS;
  protected readonly ordinal = ORDINAL;
  protected readonly maxPeriods = MAX_PERIODS;
  protected readonly fmtClock = formatClock;
  protected readonly fmtDur = formatDuration;
  protected readonly weekdayShort = weekdayShort;
  protected readonly kindLabel = kindLabel;

  protected readonly current = computed(() => {
    const d = this.date();
    return d && isIsoDate(d) ? d : this.clock.today();
  });
  protected readonly isToday = computed(() => this.current() === this.clock.today());
  protected readonly title = computed(() => longDate(this.current()));

  protected readonly result = computed(() => this.ledger.day(this.current()));
  protected readonly schedule = computed(() => this.result().schedule);
  protected readonly gain = computed(() => this.store.prefs().gain);
  protected readonly notifyExit = computed(() => this.store.prefs().notifyExit);
  protected readonly notifyMsg = signal<string | null>(null);

  /** Sempre mostra ao menos dois períodos (manhã e tarde). */
  protected readonly periods = computed<Period[]>(() => {
    const list = [...this.result().periods];
    while (list.length < 2) list.push({ start: null, end: null });
    return list;
  });

  protected readonly predicted = computed(() => {
    const r = this.result();
    if (r.expected === 0) return null;
    return predictExit(r.periods, r.expected, this.schedule().toleranceMin, this.gain() ? this.schedule().gainMin : 0);
  });

  /** Minutos até a saída prevista (negativo: já passou). Só para hoje. */
  protected readonly remaining = computed(() => {
    const p = this.predicted();
    return p === null || !this.isToday() ? null : p - this.clock.now();
  });

  protected readonly nextSlot = computed(() => {
    const list = this.periods();
    for (let i = 0; i < list.length; i++) {
      if (list[i].start === null) return { i, field: 'start' as const };
      if (list[i].end === null) return { i, field: 'end' as const };
    }
    return list.length < MAX_PERIODS ? { i: list.length, field: 'start' as const } : null;
  });

  protected readonly week = computed(() => {
    const from = startOfWeek(this.current(), this.store.prefs().weekStart);
    return this.ledger.range(from, addDays(from, 6));
  });

  protected readonly expectedLabel = computed(() => formatDuration(dailyExpected(this.schedule())));

  protected punch(): void {
    const slot = this.nextSlot();
    if (!slot) return;
    const time = nowMinutes();
    const list = this.periods().map((p) => ({ ...p }));
    if (slot.i >= list.length) list.push({ start: null, end: null });
    list[slot.i][slot.field] = time;
    this.store.setPeriods(this.current(), list);
    const what = slot.field === 'start' ? 'Entrada' : 'Saída';
    this.announcer.announce(`${what} registrada às ${formatClock(time)}`);
  }

  protected setTime(i: number, field: keyof Period, value: number | null): void {
    const list = this.periods().map((p) => ({ ...p }));
    list[i][field] = value;
    this.store.setPeriods(this.current(), list);
  }

  protected clearPeriod(i: number): void {
    const list = this.periods().map((p) => ({ ...p }));
    list[i] = { start: null, end: null };
    this.store.setPeriods(this.current(), list);
  }

  protected addPeriod(): void {
    if (this.periods().length >= MAX_PERIODS) return;
    this.store.setPeriods(this.current(), [...this.periods(), { start: null, end: null }]);
  }

  protected removePeriod(i: number): void {
    this.store.setPeriods(
      this.current(),
      this.periods().filter((_, idx) => idx !== i),
    );
  }

  protected setKind(kind: string): void {
    this.store.setKind(this.current(), kind as DayKind);
  }

  protected setNote(note: string): void {
    this.store.setNote(this.current(), note);
  }

  protected setGain(on: boolean): void {
    this.store.setGain(on);
  }

  protected async setNotify(on: boolean): Promise<void> {
    this.notifyMsg.set(null);
    if (on) {
      if (typeof Notification === 'undefined') {
        this.notifyMsg.set('Este navegador não mostra notificações.');
        return;
      }
      if ((await Notification.requestPermission()) !== 'granted') {
        this.notifyMsg.set('Notificações bloqueadas. Libere nas permissões do site e tente de novo.');
        return;
      }
    }
    this.store.setPrefs({ notifyExit: on });
  }

  protected go(offset: number): void {
    this.goTo(addDays(this.current(), offset));
  }

  protected goTo(date: string): void {
    if (!isIsoDate(date)) return;
    this.router.navigate(date === this.clock.today() ? ['/dia'] : ['/dia', date]);
  }

  protected dayNum(date: string): number {
    return Number(date.slice(8));
  }

  protected weekLabel(d: DayResult): string {
    const parts = [fullDate(d.date)];
    if (d.kind !== 'work') parts.push(kindLabel(d.kind));
    else if (d.status !== 'empty') parts.push(`${formatDuration(d.worked)} trabalhadas`);
    if (d.counted) parts.push(`saldo ${formatDuration(d.balance, true)}`);
    else if (d.status === 'incomplete') parts.push('incompleto');
    return parts.join(', ');
  }

  protected crosses(p: Period): boolean {
    return p.start !== null && p.end !== null && p.end < p.start;
  }
}
