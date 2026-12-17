import { ChangeDetectionStrategy, Component, ElementRef, afterRenderEffect, input, output, signal, viewChild } from '@angular/core';
import { formatClock, maskTime, nowMinutes, parseShortTime } from '../core/domain/time';
import { Icon } from './icon';

/**
 * Campo de horário 24h: máscara HH:MM, digitação curta (`830` → 08:30), ↑/↓ ±1 min (Shift ±10),
 * botão "agora" e sugestão aceita com Enter/Tab quando vazio. Substitui o `type="time"`, que mostra
 * AM/PM conforme o locale do sistema.
 */
@Component({
  selector: 'app-time-input',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <div class="relative">
      <input
        #field
        [id]="inputId()"
        type="text"
        inputmode="numeric"
        autocomplete="off"
        maxlength="5"
        class="field pr-9"
        [placeholder]="suggest() !== null ? fmt(suggest()) : 'hh:mm'"
        [attr.aria-invalid]="invalid() ? 'true' : null"
        [attr.aria-describedby]="invalid() ? inputId() + '-err' : null"
        [title]="suggest() !== null ? 'Vazio: Enter ou Tab usa ' + fmt(suggest()) : ''"
        (input)="onInput()"
        (keydown)="onKey($event)"
        (blur)="commit()"
      />
      <button
        type="button"
        class="absolute right-0.5 top-0.5 bottom-0.5 w-8 grid place-items-center rounded-[var(--r-ctl)] text-mute hover:text-ink hover:bg-surface-2"
        (mousedown)="$event.preventDefault()"
        (click)="emit(now())"
        [attr.aria-label]="'Usar hora atual em ' + (label() || 'horário')"
        title="Usar hora atual"
      >
        <app-icon name="clock" [size]="16" />
      </button>
    </div>
    @if (invalid()) {
      <p [id]="inputId() + '-err'" class="mt-1 flex items-center gap-1 text-xs text-neg">
        <app-icon name="alert" [size]="12" /> Horário inválido
      </p>
    }
  `,
})
export class TimeInput {
  readonly inputId = input.required<string>();
  readonly value = input<number | null>(null);
  /** Valor oferecido quando o campo está vazio (Enter/Tab aceita). */
  readonly suggest = input<number | null>(null);
  /** Nome do campo, para o rótulo acessível do botão "agora". */
  readonly label = input('');
  readonly changed = output<number | null>();

  protected readonly invalid = signal(false);
  protected readonly fmt = formatClock;
  protected readonly now = nowMinutes;
  private readonly field = viewChild.required<ElementRef<HTMLInputElement>>('field');

  constructor() {
    // Escreve no DOM direto: o texto digitado só vira valor no blur/Enter.
    afterRenderEffect({ write: () => this.write(this.value()) });
  }

  protected onInput(): void {
    const el = this.field().nativeElement;
    el.value = maskTime(el.value);
    this.invalid.set(false);
  }

  protected onKey(e: KeyboardEvent): void {
    const el = this.field().nativeElement;
    const empty = el.value.trim() === '';
    if (e.key === 'Enter' || (e.key === 'Tab' && !e.shiftKey)) {
      if (empty && this.suggest() !== null) {
        if (e.key === 'Enter') e.preventDefault();
        this.emit(this.suggest());
      } else if (e.key === 'Enter') {
        this.commit();
      }
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      const base = parseShortTime(el.value) ?? this.suggest() ?? nowMinutes();
      const step = (e.shiftKey ? 10 : 1) * (e.key === 'ArrowUp' ? 1 : -1);
      this.emit((((base + step) % 1440) + 1440) % 1440);
    } else if (e.key === 'Escape') {
      this.write(this.value());
      this.invalid.set(false);
    }
  }

  protected commit(): void {
    const parsed = parseShortTime(this.field().nativeElement.value);
    if (parsed === null) {
      this.invalid.set(true);
      return;
    }
    this.emit(parsed ?? null);
  }

  protected emit(v: number | null): void {
    this.write(v);
    this.invalid.set(false);
    if (v !== this.value()) this.changed.emit(v);
  }

  private write(v: number | null): void {
    this.field().nativeElement.value = formatClock(v);
  }
}
