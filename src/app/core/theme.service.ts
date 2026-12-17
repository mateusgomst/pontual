import { DOCUMENT, Injectable, computed, effect, inject, signal } from '@angular/core';
import { ACCENTS, DEFAULT_FONT, RADII, googleFontUrl } from './appearance';
import { StoreService } from './storage/store.service';

const FONT_LINK_ID = 'pontual-font';

/**
 * Aplica as preferências de aparência no <html>: tema, fonte, tamanho, acento, cantos e movimento.
 * Fontes além da Inter (embutida) são baixadas do Google Fonts só quando escolhidas.
 */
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

    effect(() => {
      const p = this.store.prefs();
      const html = this.doc.documentElement;
      const theme = this.resolved();
      const accent = ACCENTS.find((a) => a.value === p.accent) ?? ACCENTS[0];
      const radius = RADII.find((r) => r.value === p.radius) ?? RADII[1];

      html.setAttribute('data-theme', theme);
      html.toggleAttribute('data-reduce-motion', p.reduceMotion);
      html.style.fontSize = `${p.fontSize}px`;
      html.style.setProperty('--accent', theme === 'dark' ? accent.dark : accent.light);
      html.style.setProperty('--r-ctl', `${radius.ctl}px`);
      html.style.setProperty('--r-panel', `${radius.panel}px`);
      html.style.setProperty('--app-font', p.font === DEFAULT_FONT ? "'Inter Variable'" : `'${p.font}'`);
      this.loadFont(p.font);
    });
  }

  private loadFont(font: string): void {
    let link = this.doc.getElementById(FONT_LINK_ID) as HTMLLinkElement | null;
    if (font === DEFAULT_FONT) {
      link?.remove();
      return;
    }
    if (!link) {
      link = this.doc.createElement('link');
      link.id = FONT_LINK_ID;
      link.rel = 'stylesheet';
      this.doc.head.appendChild(link);
    }
    const href = googleFontUrl(font);
    if (link.href !== href) link.href = href;
  }
}
