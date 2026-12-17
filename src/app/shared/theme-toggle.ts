import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { ThemePref } from '../core/storage/app-data';
import { StoreService } from '../core/storage/store.service';
import { Icon, IconName } from './icon';

const OPTIONS: { value: ThemePref; label: string; icon: IconName }[] = [
  { value: 'light', label: 'Claro', icon: 'sun' },
  { value: 'dark', label: 'Escuro', icon: 'moon' },
  { value: 'system', label: 'Sistema', icon: 'monitor' },
];

/** Troca de tema: três botões (`seg`) ou um botão que alterna em ciclo (`cycle`). */
@Component({
  selector: 'app-theme-toggle',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (mode() === 'seg') {
      <div class="seg w-full" role="group" aria-label="Tema">
        @for (o of options; track o.value) {
          <button
            type="button"
            class="flex-1 justify-center"
            [attr.aria-pressed]="current() === o.value"
            [attr.aria-label]="o.label"
            [title]="o.label"
            (click)="set(o.value)"
          >
            <app-icon [name]="o.icon" [size]="14" />
            @if (labels()) {
              {{ o.label }}
            }
          </button>
        }
      </div>
    } @else {
      <button
        type="button"
        class="btn btn-ghost btn-icon"
        [attr.aria-label]="'Tema: ' + active().label + '. Mudar para ' + next().label"
        [title]="'Tema: ' + active().label"
        (click)="set(next().value)"
      >
        <app-icon [name]="active().icon" [size]="18" />
      </button>
    }
  `,
})
export class ThemeToggle {
  private readonly store = inject(StoreService);
  readonly mode = input<'seg' | 'cycle'>('seg');
  readonly labels = input(false);

  protected readonly options = OPTIONS;
  protected readonly current = computed(() => this.store.prefs().theme);
  protected readonly active = computed(() => OPTIONS.find((o) => o.value === this.current())!);
  protected readonly next = computed(() => OPTIONS[(OPTIONS.indexOf(this.active()) + 1) % OPTIONS.length]);

  protected set(t: ThemePref): void {
    this.store.setTheme(t);
  }
}
