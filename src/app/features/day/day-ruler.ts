import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Period } from '../../core/domain/models';
import { formatClock } from '../../core/domain/time';

interface Bar {
  left: number;
  width: number;
  open: boolean;
}

/** Régua do dia: períodos, previsão de saída e faixa de tolerância numa linha do tempo. */
@Component({
  selector: 'app-day-ruler',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block', role: 'img', '[attr.aria-label]': 'summary()' },
  template: `
    @if (nowPos() !== null) {
      <div class="relative h-6">
        <span
          class="absolute top-0 -translate-x-1/2 rounded-full border border-hairline-strong bg-surface px-2 py-px text-[11px] font-medium text-ink num shadow-sm"
          [style.left.%]="nowPos()"
          >agora {{ nowLabel() }}</span
        >
      </div>
    }
    <div class="relative h-9">
      <div class="absolute inset-x-0 top-1/2 h-px bg-hairline-strong"></div>
      @if (band(); as t) {
        <div
          class="absolute top-1/2 -translate-y-1/2 h-6 bg-pos/10 border border-pos/35"
          [style.left.%]="t.left"
          [style.width.%]="t.width"
        ></div>
      }
      @for (b of bars(); track $index) {
        <div
          class="absolute top-1/2 -translate-y-1/2 h-3"
          [class]="b.open ? 'bg-accent-soft border border-accent/40' : 'bg-ink'"
          [style.left.%]="b.left"
          [style.width.%]="b.width"
        ></div>
      }
      @if (nowPos() !== null) {
        <div class="absolute inset-y-0 w-px -translate-x-1/2 bg-ink" [style.left.%]="nowPos()">
          <span class="absolute -top-1 left-1/2 -translate-x-1/2 size-2 rounded-full bg-ink ring-2 ring-surface"></span>
        </div>
      }
    </div>
    <div class="relative h-4 mt-1 text-[11px] text-mute num">
      @for (h of ticks(); track h.min) {
        <span class="absolute -translate-x-1/2" [style.left.%]="h.pos">{{ h.label }}</span>
      }
      @for (l of bandLabels(); track l.min) {
        <span class="absolute -translate-x-1/2 font-medium text-pos" [style.left.%]="l.pos">{{ l.label }}</span>
      }
    </div>
  `,
})
export class DayRuler {
  readonly periods = input.required<Period[]>();
  readonly predicted = input<number | null>(null);
  readonly tolerance = input(10);
  readonly now = input<number | null>(null);

  /** Períodos com saída antes da entrada viram minutos do dia seguinte (> 1440). */
  private readonly spans = computed(() =>
    this.periods()
      .filter((p) => p.start !== null)
      .map((p) => {
        const start = p.start!;
        let end = p.end;
        if (end !== null && end < start) end += 1440;
        return { start, end };
      }),
  );

  private readonly window = computed(() => {
    const points = [8 * 60, 18 * 60];
    for (const s of this.spans()) {
      points.push(s.start);
      if (s.end !== null) points.push(s.end);
    }
    const pred = this.predicted();
    if (pred !== null) points.push(pred + 2 * this.tolerance());
    const now = this.now();
    if (now !== null) points.push(now);
    const lo = Math.max(0, Math.floor(Math.min(...points) / 60) * 60 - 60);
    const hi = Math.ceil(Math.max(...points) / 60) * 60 + 60;
    return { lo, hi };
  });

  private pos(min: number): number {
    const { lo, hi } = this.window();
    return ((min - lo) / (hi - lo)) * 100;
  }

  protected readonly bars = computed<Bar[]>(() => {
    const out: Bar[] = [];
    const pred = this.predicted();
    const now = this.now();
    for (const s of this.spans()) {
      if (s.end !== null) {
        out.push({ left: this.pos(s.start), width: this.pos(s.end) - this.pos(s.start), open: false });
        continue;
      }
      // Período aberto: trecho já trabalhado até agora, tracejado até a saída prevista.
      const reached = now !== null && now > s.start ? now : s.start;
      if (reached > s.start) {
        out.push({ left: this.pos(s.start), width: this.pos(reached) - this.pos(s.start), open: false });
      }
      if (pred !== null && pred > reached) {
        out.push({ left: this.pos(reached), width: this.pos(pred) - this.pos(reached), open: true });
      }
    }
    return out;
  });

  protected readonly band = computed(() => {
    const pred = this.predicted();
    if (pred === null) return null;
    const left = this.pos(pred);
    return { left, width: this.pos(pred + 2 * this.tolerance()) - left };
  });

  /** Início e fim da tolerância escritos sob a faixa (o fim só se houver espaço). */
  protected readonly bandLabels = computed(() => {
    const pred = this.predicted();
    if (pred === null) return [];
    const end = pred + 2 * this.tolerance();
    const out = [{ min: pred, pos: this.pos(pred), label: formatClock(pred) }];
    if (this.pos(end) - this.pos(pred) >= 9) out.push({ min: end, pos: this.pos(end), label: formatClock(end) });
    return out;
  });

  protected readonly nowLabel = computed(() => formatClock(this.now()));

  protected readonly nowPos = computed(() => {
    const now = this.now();
    return now === null ? null : this.pos(now);
  });

  protected readonly ticks = computed(() => {
    const { lo, hi } = this.window();
    const step = hi - lo > 14 * 60 ? 180 : 120;
    const out: { min: number; pos: number; label: string }[] = [];
    for (let m = Math.ceil(lo / step) * step; m <= hi; m += step) {
      const pos = this.pos(m);
      const clash = this.bandLabels().some((l) => Math.abs(l.pos - pos) < 7);
      if (pos > 3 && pos < 97 && !clash) out.push({ min: m, pos, label: formatClock(m).slice(0, 2) + 'h' });
    }
    return out;
  });

  protected readonly summary = computed(() => {
    const parts = this.spans().map((s) =>
      s.end === null ? `aberto desde ${formatClock(s.start)}` : `${formatClock(s.start)} a ${formatClock(s.end)}`,
    );
    const pred = this.predicted();
    if (pred !== null) parts.push(`saída prevista ${formatClock(pred)}`);
    return parts.length ? `Linha do tempo: ${parts.join(', ')}` : 'Linha do tempo vazia';
  });
}
