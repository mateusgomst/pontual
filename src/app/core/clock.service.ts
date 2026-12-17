import { Injectable, OnDestroy, signal } from '@angular/core';
import { nowMinutes, today } from './domain/time';

/** Relógio compartilhado: atualiza hora e data a cada 15 s. */
@Injectable({ providedIn: 'root' })
export class ClockService implements OnDestroy {
  readonly now = signal(nowMinutes());
  readonly today = signal(today());
  private readonly timer = setInterval(() => {
    this.now.set(nowMinutes());
    this.today.set(today());
  }, 15_000);

  ngOnDestroy(): void {
    clearInterval(this.timer);
  }
}
