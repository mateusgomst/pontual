import { Injectable, OnDestroy, signal } from '@angular/core';
import { nowMinutes, today } from './domain/time';

/**
 * Relógio compartilhado: atualiza hora e data a cada 15 s. Com a aba inativa o navegador espaça o
 * timer (até 1 min), mas o valor vem sempre de `Date`; ao voltar para a aba atualiza na hora.
 */
@Injectable({ providedIn: 'root' })
export class ClockService implements OnDestroy {
  readonly now = signal(nowMinutes());
  readonly today = signal(today());
  private readonly tick = () => {
    this.now.set(nowMinutes());
    this.today.set(today());
  };
  private readonly timer = setInterval(this.tick, 15_000);

  constructor() {
    document.addEventListener('visibilitychange', this.tick);
  }

  ngOnDestroy(): void {
    clearInterval(this.timer);
    document.removeEventListener('visibilitychange', this.tick);
  }
}
