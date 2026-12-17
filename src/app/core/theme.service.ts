import { DOCUMENT, Injectable, computed, effect, inject, signal } from '@angular/core';
import { StoreService } from './storage/store.service';

/** Aplica `data-theme` no <html>: preferência salva, ou a do sistema em "system". */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly store = inject(StoreService);
  private readonly doc = inject(DOCUMENT);
  private readonly systemDark = signal(false);

  readonly resolved = computed(() => {
    const pref = this.store.prefs().theme;
    return pref === 'system' ? (this.systemDark() ? 'dark' : 'light') : pref;
  });

  constructor() {
    const mq = this.doc.defaultView?.matchMedia?.('(prefers-color-scheme: dark)');
    if (mq) {
      this.systemDark.set(mq.matches);
      mq.addEventListener('change', (e) => this.systemDark.set(e.matches));
    }
    effect(() => this.doc.documentElement.setAttribute('data-theme', this.resolved()));
  }
}
