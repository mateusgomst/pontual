import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { LedgerService } from './core/ledger.service';
import { StoreService } from './core/storage/store.service';
import { ThemeService } from './core/theme.service';
import { Balance } from './shared/balance';
import { Icon, IconName } from './shared/icon';

interface NavItem {
  path: string;
  label: string;
  icon: IconName;
}

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Icon, Balance],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a
      href="#conteudo"
      class="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 btn"
      >Pular para o conteúdo</a
    >
    <div class="md:grid md:grid-cols-[232px_1fr] min-h-dvh">
      <aside
        class="hidden md:flex flex-col sticky top-0 h-dvh border-r border-hairline bg-surface px-3 py-5"
      >
        <a routerLink="/dia" class="flex items-center gap-2.5 px-2.5 pb-6 font-semibold tracking-tight">
          <span class="grid place-items-center size-7 rounded-lg bg-ink text-canvas">
            <app-icon name="clock" [size]="15" />
          </span>
          Calculadora de Ponto
        </a>
        <nav aria-label="Principal" class="flex flex-col gap-0.5">
          @for (item of nav; track item.path) {
            <a
              [routerLink]="item.path"
              routerLinkActive="!bg-surface-2 !text-ink"
              ariaCurrentWhenActive="page"
              class="flex items-center gap-2.5 h-9 px-2.5 rounded-lg text-sm font-medium text-body hover:bg-surface-2 hover:text-ink transition-colors"
            >
              <app-icon [name]="item.icon" />
              {{ item.label }}
            </a>
          }
        </nav>
        <a
          routerLink="/historico"
          class="mt-auto block rounded-xl border border-hairline p-3.5 hover:border-hairline-strong transition-colors"
        >
          <span class="block text-xs font-medium text-mute">Banco de horas</span>
          <app-balance class="mt-1 text-xl tracking-tight" [value]="ledger.bank().balance" [iconSize]="16" />
          <span class="block mt-1 text-xs text-mute num">
            {{ ledger.bank().countedDays }} {{ ledger.bank().countedDays === 1 ? 'dia' : 'dias' }} fechados
          </span>
        </a>
      </aside>

      <div class="min-w-0 pb-20 md:pb-0">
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
        <main id="conteudo" class="mx-auto max-w-[1120px] px-4 py-6 md:px-10 md:py-9">
          <router-outlet />
        </main>
      </div>
    </div>

    <nav
      aria-label="Principal"
      class="md:hidden fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-hairline bg-surface/95 backdrop-blur pb-[env(safe-area-inset-bottom)]"
    >
      @for (item of nav; track item.path) {
        <a
          [routerLink]="item.path"
          routerLinkActive="!text-accent"
          ariaCurrentWhenActive="page"
          class="flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium text-mute"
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

  protected readonly nav: (NavItem & { short: string })[] = [
    { path: '/dia', label: 'Hoje', short: 'Hoje', icon: 'clock' },
    { path: '/historico', label: 'Histórico', short: 'Histórico', icon: 'calendar' },
    { path: '/calcular', label: 'Calculadora', short: 'Calcular', icon: 'calculator' },
    { path: '/config', label: 'Configurações', short: 'Ajustes', icon: 'settings' },
  ];
}
