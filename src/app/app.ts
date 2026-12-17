import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { LedgerService } from './core/ledger.service';
import { StoreService } from './core/storage/store.service';
import { ThemeService } from './core/theme.service';
import { Balance } from './shared/balance';
import { Icon, IconName } from './shared/icon';
import { ThemeToggle } from './shared/theme-toggle';

interface NavItem {
  path: string;
  label: string;
  short: string;
  icon: IconName;
}

/**
 * Shell de altura fixa (h-dvh): no desktop cada tela ocupa a janela e só regiões internas rolam.
 * - < md: barra superior + conteúdo + abas inferiores.
 * - md a xl: trilho de ícones (tablet e notebook estreito).
 * - ≥ xl: barra lateral completa com banco de horas.
 */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Icon, Balance, ThemeToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex h-dvh flex-col md:flex-row overflow-hidden' },
  template: `
    <a href="#conteudo" class="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 btn"
      >Pular para o conteúdo</a
    >

    <!-- Mobile: barra superior -->
    <header class="md:hidden flex items-center gap-2 h-14 shrink-0 px-4 border-b border-hairline bg-surface">
      <a routerLink="/dia" class="flex items-center gap-2 font-semibold tracking-tight mr-auto">
        <span class="grid place-items-center size-7 rounded-[var(--r-ctl)] bg-ink text-canvas"><app-icon name="clock" [size]="15" /></span>
        Pontual
      </a>
      <a routerLink="/historico" class="flex items-center gap-1.5 rounded-[var(--r-ctl)] px-2 py-1 text-sm" aria-label="Banco de horas">
        <span class="text-mute text-xs">Banco</span>
        <app-balance [value]="ledger.bank().balance" [iconSize]="13" />
      </a>
      <app-theme-toggle mode="cycle" />
    </header>

    <!-- Tablet e desktop: trilho (md) ou barra lateral (xl) -->
    <aside
      class="hidden md:flex flex-col shrink-0 w-16 xl:w-[232px] border-r border-hairline bg-surface px-2 xl:px-3 py-4 xl:py-5 overflow-y-auto"
    >
      <a
        routerLink="/dia"
        class="flex items-center justify-center xl:justify-start gap-2.5 xl:px-2.5 pb-5 xl:pb-6 font-semibold tracking-tight"
        aria-label="Pontual"
      >
        <span class="grid place-items-center size-8 xl:size-7 rounded-[var(--r-ctl)] bg-ink text-canvas"><app-icon name="clock" [size]="15" /></span>
        <span class="hidden xl:inline">Pontual</span>
      </a>
      <nav aria-label="Principal" class="flex flex-col gap-0.5">
        @for (item of nav; track item.path) {
          <a
            [routerLink]="item.path"
            routerLinkActive="!bg-surface-2 !text-ink"
            ariaCurrentWhenActive="page"
            [title]="item.label"
            class="flex items-center justify-center xl:justify-start gap-2.5 h-10 xl:h-9 xl:px-2.5 rounded-[var(--r-ctl)] text-sm font-medium text-body hover:bg-surface-2 hover:text-ink transition-colors"
          >
            <app-icon [name]="item.icon" [size]="18" />
            <span class="sr-only xl:not-sr-only">{{ item.label }}</span>
          </a>
        }
      </nav>

      <div class="mt-auto flex flex-col gap-3 pt-4">
        <a
          routerLink="/historico"
          class="hidden xl:block rounded-[var(--r-panel)] border border-hairline p-3.5 hover:border-hairline-strong transition-colors"
        >
          <span class="block text-xs font-medium text-mute">Banco de horas</span>
          <app-balance class="mt-1 text-xl tracking-tight" [value]="ledger.bank().balance" [iconSize]="16" />
          <span class="block mt-1 text-xs text-mute num">
            {{ ledger.bank().countedDays }} {{ ledger.bank().countedDays === 1 ? 'dia fechado' : 'dias fechados' }}
          </span>
        </a>
        <div class="hidden xl:block"><app-theme-toggle mode="seg" /></div>
        <div class="xl:hidden flex justify-center"><app-theme-toggle mode="cycle" /></div>
      </div>
    </aside>

    <div class="flex-1 min-w-0 min-h-0 flex flex-col">
      @if (store.recoveredFrom(); as key) {
        <div role="alert" class="flex items-start gap-3 border-b border-hairline bg-warn-soft px-5 py-3 text-sm">
          <app-icon name="alert" class="mt-0.5 text-warn" />
          <p class="flex-1">
            Os dados salvos estavam ilegíveis e o app abriu vazio. Uma cópia foi guardada no navegador com a chave
            <code class="font-medium">{{ key }}</code>.
          </p>
          <button class="btn btn-ghost h-7 px-2" (click)="store.recoveredFrom.set(null)">Entendi</button>
        </div>
      }
      <main
        id="conteudo"
        class="relative flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 py-4 md:px-6 xl:px-8 xl:py-6 short:py-4"
      >
        <div class="mx-auto h-full max-w-[1440px]"><router-outlet /></div>
      </main>
    </div>

    <!-- Mobile: abas inferiores -->
    <nav
      aria-label="Principal"
      class="md:hidden shrink-0 grid grid-cols-4 border-t border-hairline bg-surface pb-[env(safe-area-inset-bottom)]"
    >
      @for (item of nav; track item.path) {
        <a
          [routerLink]="item.path"
          routerLinkActive="!text-accent"
          ariaCurrentWhenActive="page"
          class="flex flex-col items-center gap-1 py-2 text-[11px] font-medium text-mute"
        >
          <app-icon [name]="item.icon" [size]="20" />
          {{ item.short }}
        </a>
      }
    </nav>
  `,
})
export class App {
  protected readonly store = inject(StoreService);
  protected readonly ledger = inject(LedgerService);
  // Instancia o tema na partida.
  private readonly theme = inject(ThemeService);

  protected readonly nav: NavItem[] = [
    { path: '/dia', label: 'Hoje', short: 'Hoje', icon: 'clock' },
    { path: '/historico', label: 'Histórico', short: 'Histórico', icon: 'calendar' },
    { path: '/calcular', label: 'Calculadora', short: 'Calcular', icon: 'calculator' },
    { path: '/config', label: 'Configurações', short: 'Ajustes', icon: 'settings' },
  ];
}
