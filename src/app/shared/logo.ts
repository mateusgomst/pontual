import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Marca do Pontual. O fundo segue a cor de destaque (`--accent`) e o traço, `--on-accent`; mesmo desenho de public/favicon.svg. */
@Component({
  selector: 'app-logo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'inline-block shrink-0', 'aria-hidden': 'true' },
  template: `
    <svg viewBox="0 0 64 64" class="block size-full">
      <rect width="64" height="64" rx="15" fill="var(--accent)" />
      <g fill="none" stroke="var(--on-accent)" stroke-linecap="round" stroke-linejoin="round">
        <path d="M39.6 15.7A18 18 0 1 0 48.3 24.4" stroke-width="4.5" />
        <path d="M32 18.5v1.5M45.5 32H44M32 45.5V44M18.5 32H20" stroke-width="2.5" opacity=".7" />
        <path d="M25 27l7 7L47.5 18.5" stroke-width="4.5" />
      </g>
    </svg>
  `,
})
export class Logo {}
