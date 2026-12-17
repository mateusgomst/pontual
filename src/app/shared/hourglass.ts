import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

const GLASS = 'M10 6C10 20 22 26 22 32C22 38 10 44 10 58H38C38 44 26 38 26 32C26 26 38 20 38 6Z';
const NECK = 32;
/** Bulbo de cima cheio até aqui (deixa um respiro de ar no topo). */
const TOP_FULL = 8;

/** Meia-largura do vidro na altura y do bulbo de cima, pela curva (10,6)→(22,32) do GLASS. */
const SAMPLES = Array.from({ length: 201 }, (_, i) => {
  const t = i / 200;
  const u = 1 - t;
  const x = u ** 3 * 10 + 3 * u * u * t * 10 + 3 * u * t * t * 22 + t ** 3 * 22;
  const y = u ** 3 * 6 + 3 * u * u * t * 20 + 3 * u * t * t * 26 + t ** 3 * 32;
  return { y, half: 24 - x };
});
function halfTop(y: number): number {
  const i = SAMPLES.findIndex((s) => s.y >= y);
  if (i <= 0) return SAMPLES[Math.max(0, i)].half;
  const a = SAMPLES[i - 1];
  const b = SAMPLES[i];
  return a.half + ((y - a.y) / (b.y - a.y)) * (b.half - a.half);
}

/** Área acumulada a partir do gargalo (cima) e do fundo (baixo, espelhado), em passos de 0,1. */
const STEP = 0.1;
function table(from: number, to: number, half: (y: number) => number): { y: number; area: number }[] {
  const out = [{ y: from, area: 0 }];
  const dir = Math.sign(to - from);
  for (let y = from; Math.abs(to - y) > STEP / 2; y += dir * STEP) {
    out.push({ y: y + dir * STEP, area: out[out.length - 1].area + 2 * half(y + (dir * STEP) / 2) * STEP });
  }
  return out;
}
const TOP = table(NECK, TOP_FULL, halfTop);
const BOTTOM = table(64 - TOP_FULL, NECK, (y) => halfTop(64 - y));
const TOTAL = TOP[TOP.length - 1].area;

/** Altura da superfície da areia para guardar `fraction` do total, enchendo a partir de `t[0].y`. */
function level(t: { y: number; area: number }[], fraction: number): number {
  const target = fraction * TOTAL;
  return (t.find((r) => r.area >= target) ?? t[t.length - 1]).y;
}

/**
 * Ampulheta decorativa: o bulbo cheio é a jornada inteira e a areia de cima é o que falta, em
 * área (não em altura), para o desenho bater com a proporção real. O texto ao lado informa.
 */
@Component({
  selector: 'app-hourglass',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'inline-block shrink-0', 'aria-hidden': 'true' },
  template: `
    <svg viewBox="0 0 48 64" class="h-full w-auto" fill="none">
      <defs>
        <clipPath [id]="clip"><path [attr.d]="glass" /></clipPath>
      </defs>
      <g [attr.clip-path]="'url(#' + clip + ')'">
        <rect x="0" [attr.y]="topY()" width="48" [attr.height]="32 - topY()" class="fill-accent" />
        <rect x="0" [attr.y]="bottomY()" width="48" [attr.height]="58 - bottomY()" class="fill-accent" />
        @if (left() > 0 && left() < 1) {
          <line x1="24" y1="31" x2="24" [attr.y2]="bottomY()" class="stream stroke-accent" stroke-width="1.5" />
        }
      </g>
      <path [attr.d]="glass" class="stroke-mute" stroke-width="1.5" stroke-linejoin="round" />
      <path d="M6 3.5H42M6 60.5H42" class="stroke-ink" stroke-width="3" stroke-linecap="round" />
    </svg>
  `,
  styles: `
    .stream {
      stroke-dasharray: 2 3;
      animation: fall 0.6s linear infinite;
    }
    @media (prefers-reduced-motion: reduce) {
      .stream {
        animation: none;
      }
    }
    :host-context([data-reduce-motion]) .stream {
      animation: none;
    }
    @keyframes fall {
      to {
        stroke-dashoffset: -5;
      }
    }
  `,
})
export class Hourglass {
  /** Fração da jornada já cumprida, de 0 a 1. */
  readonly progress = input(0);

  protected readonly glass = GLASS;
  protected readonly clip = `hg-${Math.random().toString(36).slice(2, 8)}`;
  protected readonly left = computed(() => 1 - Math.min(1, Math.max(0, this.progress())));
  protected readonly topY = computed(() => level(TOP, this.left()));
  protected readonly bottomY = computed(() => level(BOTTOM, 1 - this.left()));
}
