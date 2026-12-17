import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ClockService } from '../../core/clock.service';
import { dailyExpected, scheduleFor, solveEntranceExit } from '../../core/domain/calculator';
import { formatClock, formatDuration, parseHHmm } from '../../core/domain/time';
import { StoreService } from '../../core/storage/store.service';
import { Balance } from '../../shared/balance';
import { Icon } from '../../shared/icon';

const LUNCH_MIN = 30;
const LUNCH_MAX = 180;

/** Modo Entrada/Saída da calcponto: conta rápida, nada é salvo. */
@Component({
  selector: 'app-calculator-page',
  imports: [Icon, Balance],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './calculator-page.html',
})
export default class CalculatorPage {
  private readonly store = inject(StoreService);
  private readonly clock = inject(ClockService);

  protected readonly fmtClock = formatClock;
  protected readonly fmtDur = formatDuration;
  protected readonly lunchMin = LUNCH_MIN;
  protected readonly lunchMax = LUNCH_MAX;

  protected readonly entrance = signal<number | null>(null);
  protected readonly exit = signal<number | null>(null);
  protected readonly lunch = signal(60);
  protected readonly gain = signal(false);

  protected readonly schedule = computed(() => scheduleFor(this.clock.today(), this.store.schedules()));
  protected readonly expected = computed(() => dailyExpected(this.schedule()));

  protected readonly result = computed(() =>
    solveEntranceExit(
      { entrance: this.entrance(), exit: this.exit(), lunch: this.lunch() },
      this.expected(),
      this.schedule().toleranceMin,
      this.gain() ? this.schedule().gainMin : 0,
    ),
  );

  /** Qual dos dois horários foi calculado (o outro foi digitado). */
  protected readonly solved = computed<'exit' | 'entrance' | null>(() => {
    if (this.entrance() !== null && this.exit() === null) return 'exit';
    if (this.exit() !== null && this.entrance() === null) return 'entrance';
    return null;
  });

  protected setEntrance(v: string): void {
    this.entrance.set(parseHHmm(v));
  }

  protected setExit(v: string): void {
    this.exit.set(parseHHmm(v));
  }

  protected stepLunch(delta: number): void {
    this.lunch.update((l) => Math.min(LUNCH_MAX, Math.max(LUNCH_MIN, l + delta)));
  }

  protected reset(): void {
    this.entrance.set(null);
    this.exit.set(null);
    this.lunch.set(60);
  }
}
