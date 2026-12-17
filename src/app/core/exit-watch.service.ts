import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { ClockService } from './clock.service';
import { predictExit } from './domain/calculator';
import { formatClock, formatDuration } from './domain/time';
import { LedgerService } from './ledger.service';
import { StoreService } from './storage/store.service';

/** Saída prevista de hoje, para acompanhar fora da tela do Dia: título da aba e notificação. */
@Injectable({ providedIn: 'root' })
export class ExitWatch {
  private readonly clock = inject(ClockService);
  private readonly ledger = inject(LedgerService);
  private readonly store = inject(StoreService);

  /** Só existe com período aberto hoje. */
  readonly predicted = computed(() => {
    const r = this.ledger.day(this.clock.today());
    if (r.expected === 0) return null;
    const gain = this.store.prefs().gain ? r.schedule.gainMin : 0;
    return predictExit(r.periods, r.expected, r.schedule.toleranceMin, gain);
  });

  /** Minutos até a saída prevista; negativo: já passou. */
  readonly remaining = computed(() => {
    const p = this.predicted();
    return p === null ? null : p - this.clock.now();
  });

  constructor() {
    effect(() => this.notify());
  }

  /** Avisa 10 min antes e na hora, uma vez cada por dia e previsão (re-avisa se ela mudar). */
  private notify(): void {
    const rem = this.remaining();
    const p = this.predicted();
    if (rem === null || p === null || !this.store.prefs().notifyExit) return;
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
    const stage = rem <= 0 ? 'now' : rem <= 10 ? 'soon' : null;
    if (!stage) return;
    const key = `pontual:aviso:${this.clock.today()}:${p}:${stage}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, '1');
    // Abriu o app muito depois da hora: não avisa o que já passou.
    if (stage === 'now' && rem < -5) return;
    new Notification(stage === 'now' ? 'Já pode sair' : `Faltam ${rem} min`, {
      body: `Saída prevista às ${formatClock(p)}.`,
      tag: 'pontual-saida',
      icon: '/favicon.svg',
    });
  }
}

/** Título da rota com a contagem na frente: `⏳ 0:42 · Hoje · Pontual`. */
@Injectable({ providedIn: 'root' })
export class CountdownTitle extends TitleStrategy {
  private readonly title = inject(Title);
  private readonly watch = inject(ExitWatch);
  private readonly route = signal('Pontual');

  constructor() {
    super();
    effect(() => {
      const rem = this.watch.remaining();
      const base = this.route();
      if (rem === null) this.title.setTitle(base);
      else if (rem > 0) this.title.setTitle(`⏳ ${formatDuration(rem)} · ${base}`);
      else this.title.setTitle(`✓ Pode sair · ${base}`);
    });
  }

  override updateTitle(snapshot: RouterStateSnapshot): void {
    this.route.set(this.buildTitle(snapshot) ?? 'Pontual');
  }
}
