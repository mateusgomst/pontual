import { Dialog } from '@angular/cdk/dialog';
import { ChangeDetectionStrategy, Component, DOCUMENT, TemplateRef, computed, inject, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ACCENTS, DEFAULT_FONT, FONTS, FONT_SIZES, Prefs, RADII, WEEK_STARTS } from '../../core/appearance';
import { ClockService } from '../../core/clock.service';
import { dailyExpected } from '../../core/domain/calculator';
import { mergeErp, parseErp } from '../../core/domain/erp-import';
import { DayRecord, Schedule } from '../../core/domain/models';
import { formatClock, formatDuration, isIsoDate, toIsoDate } from '../../core/domain/time';
import { StoreService } from '../../core/storage/store.service';
import { ThemeService } from '../../core/theme.service';
import { fullDate, kindLabel, weekdayShort } from '../../shared/format';
import { Icon } from '../../shared/icon';
import { ThemeToggle } from '../../shared/theme-toggle';

const PRESETS = [44, 42, 40];
const WEEK = [
  { d: 1, l: 'Seg' },
  { d: 2, l: 'Ter' },
  { d: 3, l: 'Qua' },
  { d: 4, l: 'Qui' },
  { d: 5, l: 'Sex' },
  { d: 6, l: 'Sáb' },
  { d: 0, l: 'Dom' },
];

/** Guia do ⓘ no modal do ERP: um print anotado por passo. */
const ERP_STEPS = [
  {
    img: 'erp-guia/1.webp',
    alt: 'Dashboard do ERP Sysout com o Demonstrativo de Ponto destacado',
    title: 'Abra o ERP e faça login',
    text: 'Entre no ERP Sysout. Depois do login você cai no Dashboard, com o Demonstrativo de Ponto.',
    keys: [] as string[],
  },
  {
    img: 'erp-guia/2.webp',
    alt: 'Página do ERP toda selecionada depois do Ctrl+A',
    title: 'Copie a página inteira',
    text: 'Clique em qualquer lugar da página, selecione tudo e copie. Pode vir menu e rodapé junto: o Pontual só lê as linhas com data.',
    keys: ['Ctrl + A', 'Ctrl + C'],
  },
  {
    img: 'erp-guia/3.webp',
    alt: 'Modal do Pontual com o texto colado e a prévia dos dias',
    title: 'Cole aqui e confira',
    text: 'Volte ao Pontual e cole no campo abaixo. Confira a prévia dos dias que vão mudar e clique em Aplicar.',
    keys: ['Ctrl + V'],
  },
];

interface Draft {
  id: string | null;
  validFrom: string;
  weeklyHours: number;
  workdays: number[];
  toleranceMin: number;
  gainMin: number;
}

@Component({
  selector: 'app-settings-page',
  imports: [Icon, RouterLink, ThemeToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col gap-4 lg:h-full lg:min-h-0' },
  templateUrl: './settings-page.html',
})
export default class SettingsPage {
  protected readonly store = inject(StoreService);
  private readonly dialog = inject(Dialog);
  private readonly clock = inject(ClockService);
  private readonly confirmTpl = viewChild.required<TemplateRef<unknown>>('confirm');
  private readonly erpTpl = viewChild.required<TemplateRef<unknown>>('erp');

  protected readonly presets = PRESETS;
  protected readonly week = WEEK;
  protected readonly fullDate = fullDate;
  protected readonly fmtDur = formatDuration;

  protected readonly fonts = FONTS;
  protected readonly defaultFont = DEFAULT_FONT;
  protected readonly fontSizes = FONT_SIZES;
  protected readonly accents = ACCENTS;
  protected readonly radii = RADII;
  protected readonly weekStarts = WEEK_STARTS;
  protected readonly prefs = this.store.prefs;
  private readonly theme = inject(ThemeService);
  protected readonly dark = computed(() => this.theme.resolved() === 'dark');

  protected readonly schedules = computed(() => [...this.store.schedules()].reverse());
  protected readonly activeId = computed(() => {
    const today = this.clock.today();
    return this.store.schedules().filter((s) => s.validFrom <= today).at(-1)?.id ?? this.store.schedules()[0].id;
  });

  protected readonly draft = signal<Draft | null>(null);
  protected readonly draftError = signal<string | null>(null);
  protected readonly draftDaily = computed(() => {
    const d = this.draft();
    return d && d.workdays.length ? formatDuration(Math.round((d.weeklyHours * 60) / d.workdays.length)) : '—';
  });

  protected readonly importMsg = signal<{ ok: boolean; text: string } | null>(null);
  protected readonly dayCount = computed(() => Object.keys(this.store.days()).length);

  protected readonly erpSteps = ERP_STEPS;
  protected readonly weekdayShort = weekdayShort;
  protected readonly erpText = signal('');
  protected readonly erpGuide = signal(false);
  protected readonly erpStep = signal(0);
  protected readonly erpParsed = computed(() => parseErp(this.erpText()));
  protected readonly erpRead = computed(() => new Set([...this.erpParsed().days.keys(), ...this.erpParsed().abonos.keys()]).size);
  protected readonly erpChanges = computed(() => mergeErp(this.store.days(), this.erpParsed()));
  protected readonly erpMsg = signal<string | null>(null);

  constructor() {
    this.loadFontPreviews();
  }

  protected toggleHomeDay(day: number): void {
    const days = this.prefs().homeDays;
    this.setPref('homeDays', days.includes(day) ? days.filter((d) => d !== day) : [...days, day].sort());
  }

  protected openErp(): void {
    this.erpText.set('');
    this.erpStep.set(0);
    this.erpGuide.set(false);
    this.dialog.open(this.erpTpl(), {
      ariaLabelledBy: 'erp-title',
      panelClass: 'w-[min(880px,calc(100vw-2rem))]',
      backdropClass: 'bg-black/40',
    });
  }

  protected applyErp(): void {
    const changes = this.erpChanges();
    this.store.applyDays(changes.map((c) => c.after));
    this.erpMsg.set(`${changes.length} ${changes.length === 1 ? 'dia atualizado' : 'dias atualizados'} pelo ERP.`);
  }

  /** "08:10–12:00, 13:00–…" ou o tipo do dia quando não há batida. */
  protected dayLabel(r: DayRecord | undefined): string {
    const ps = (r?.periods ?? []).filter((p) => p.start !== null || p.end !== null);
    if (!ps.length) return !r || r.kind === 'work' ? 'sem batidas' : kindLabel(r.kind);
    return ps.map((p) => `${formatClock(p.start) || '?'}–${formatClock(p.end) || '…'}`).join(', ');
  }

  protected setPref<K extends keyof Prefs>(key: K, value: Prefs[K]): void {
    this.store.setPrefs({ [key]: value } as Partial<Prefs>);
  }

  /**
   * Prévia de cada fonte no próprio nome: uma requisição ao Google Fonts só com as letras
   * dos nomes (parâmetro `text`), alguns KB. A fonte completa só baixa quando escolhida.
   */
  private loadFontPreviews(): void {
    const doc = inject(DOCUMENT);
    if (doc.getElementById('pontual-font-previews')) return;
    const families = FONTS.slice(1)
      .map((f) => `family=${f.replace(/ /g, '+')}:wght@500`)
      .join('&');
    const text = encodeURIComponent([...new Set(FONTS.join('') + '0123456789:')].join(''));
    const link = doc.createElement('link');
    link.id = 'pontual-font-previews';
    link.rel = 'stylesheet';
    link.href = `https://fonts.googleapis.com/css2?${families}&text=${text}&display=swap`;
    doc.head.appendChild(link);
  }

  protected daily(s: Schedule): string {
    return formatDuration(dailyExpected(s));
  }

  protected workdaysLabel(s: Schedule): string {
    return WEEK.filter((w) => s.workdays.includes(w.d))
      .map((w) => w.l)
      .join(', ');
  }

  protected newSchedule(): void {
    const base = this.store.schedules().at(-1)!;
    this.draft.set({
      id: null,
      validFrom: this.clock.today(),
      weeklyHours: 40,
      workdays: [...base.workdays],
      toleranceMin: base.toleranceMin,
      gainMin: base.gainMin,
    });
    this.draftError.set(null);
  }

  protected edit(s: Schedule): void {
    this.draft.set({ ...s, id: s.id, weeklyHours: s.weeklyMinutes / 60, workdays: [...s.workdays] });
    this.draftError.set(null);
  }

  protected patch(p: Partial<Draft>): void {
    this.draft.update((d) => (d ? { ...d, ...p } : d));
  }

  protected toggleDay(day: number): void {
    const d = this.draft();
    if (!d) return;
    const has = d.workdays.includes(day);
    this.patch({ workdays: has ? d.workdays.filter((x) => x !== day) : [...d.workdays, day].sort() });
  }

  protected save(): void {
    const d = this.draft();
    if (!d) return;
    const err = !isIsoDate(d.validFrom)
      ? 'Informe a data de início.'
      : !(d.weeklyHours > 0 && d.weeklyHours <= 80)
        ? 'A carga semanal deve ficar entre 1 e 80 horas.'
        : !d.workdays.length
          ? 'Escolha ao menos um dia útil.'
          : !(d.toleranceMin >= 0 && d.toleranceMin <= 60)
            ? 'A tolerância deve ficar entre 0 e 60 minutos.'
            : !(d.gainMin >= 0 && d.gainMin <= 120)
              ? 'O ganho deve ficar entre 0 e 120 minutos.'
              : this.store.schedules().some((s) => s.validFrom === d.validFrom && s.id !== d.id)
                ? 'Já existe uma vigência começando nessa data. Edite-a em vez de criar outra.'
                : null;
    if (err) {
      this.draftError.set(err);
      return;
    }
    this.store.upsertSchedule({
      id: d.id ?? crypto.randomUUID(),
      validFrom: d.validFrom,
      weeklyMinutes: Math.round(d.weeklyHours * 60),
      workdays: d.workdays,
      toleranceMin: Math.round(d.toleranceMin),
      gainMin: Math.round(d.gainMin),
    });
    this.draft.set(null);
  }

  protected remove(s: Schedule): void {
    this.store.removeSchedule(s.id);
    if (this.draft()?.id === s.id) this.draft.set(null);
  }

  protected exportData(): void {
    const blob = new Blob([this.store.exportJson()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pontual-${toIsoDate(new Date())}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  protected async importData(input: HTMLInputElement): Promise<void> {
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    try {
      this.store.importJson(await file.text());
      this.importMsg.set({ ok: true, text: `Backup restaurado: ${this.dayCount()} dias.` });
    } catch (e) {
      this.importMsg.set({ ok: false, text: `Nada foi alterado. ${(e as Error).message}` });
    }
  }

  protected askClear(): void {
    const ref = this.dialog.open<boolean>(this.confirmTpl(), {
      ariaLabelledBy: 'confirm-title',
      panelClass: 'w-[min(420px,calc(100vw-2rem))]',
      backdropClass: 'bg-black/40',
    });
    ref.closed.subscribe((ok) => {
      if (ok) {
        this.store.clearAll();
        this.importMsg.set({ ok: true, text: 'Todos os dados foram apagados.' });
      }
    });
  }
}
