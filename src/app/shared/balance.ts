import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { formatDuration } from '../core/domain/time';
import { Icon } from './icon';

/** Saldo com sinal, ícone e cor: nunca depende só da cor. */
@Component({
  selector: 'app-balance',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'num inline-flex items-center gap-1 font-medium',
    '[class.text-pos]': 'value() > 0',
    '[class.text-neg]': 'value() < 0',
    '[class.text-mute]': 'value() === 0',
    '[attr.aria-label]': 'label()',
  },
  template: `<app-icon [name]="icon()" [size]="iconSize()" /><span aria-hidden="true">{{ text() }}</span>`,
})
export class Balance {
  readonly value = input.required<number>();
  readonly iconSize = input(14);

  protected readonly icon = computed(() => (this.value() > 0 ? 'up' : this.value() < 0 ? 'down' : 'equal'));
  protected readonly text = computed(() => formatDuration(this.value(), true));
  protected readonly label = computed(() => {
    const v = this.value();
    const d = formatDuration(Math.abs(v));
    return v > 0 ? `Saldo positivo de ${d}` : v < 0 ? `Saldo negativo de ${d}` : 'Saldo zerado';
  });
}
