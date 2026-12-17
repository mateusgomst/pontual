/** Opções de personalização. Cada lista é a fonte de verdade para validação e para a tela. */

export const DEFAULT_FONT = 'IBM Plex Sans';

/** IBM Plex Sans vem embutida (sem rede). As demais, populares no Google Fonts para interface, vêm do CDN. */
export const FONTS = [
  'IBM Plex Sans',
  'Inter',
  'Roboto',
  'Open Sans',
  'Montserrat',
  'Lato',
  'Poppins',
  'Nunito',
  'Raleway',
  'Work Sans',
  'Source Sans 3',
  'DM Sans',
  'Manrope',
  'Plus Jakarta Sans',
  'Figtree',
  'Outfit',
  'Rubik',
  'Space Grotesk',
  'Noto Sans',
  'Mulish',
  'Lexend',
] as const;

export const FONT_SIZES = [
  { value: 14, label: 'Pequena' },
  { value: 16, label: 'Padrão' },
  { value: 17, label: 'Grande' },
  { value: 18, label: 'Maior' },
] as const;

/** Acento em tema claro e escuro (o escuro é mais claro para manter contraste AA). */
export const ACCENTS = [
  { value: 'lavanda', label: 'Lavanda', light: '#5b5bd6', dark: '#8b8ef2' },
  { value: 'azul', label: 'Azul', light: '#2563eb', dark: '#60a5fa' },
  { value: 'petroleo', label: 'Petróleo', light: '#0f766e', dark: '#2dd4bf' },
  { value: 'laranja', label: 'Laranja', light: '#c2410c', dark: '#fb923c' },
  { value: 'rosa', label: 'Rosa', light: '#be185d', dark: '#f472b6' },
  { value: 'grafite', label: 'Grafite', light: '#262626', dark: '#e5e5e5' },
] as const;

export const RADII = [
  { value: 'reto', label: 'Retos', ctl: 3, panel: 4 },
  { value: 'suave', label: 'Suaves', ctl: 8, panel: 12 },
  { value: 'redondo', label: 'Redondos', ctl: 12, panel: 20 },
] as const;

export const WEEK_STARTS = [
  { value: 1, label: 'Segunda' },
  { value: 0, label: 'Domingo' },
] as const;

export type ThemePref = 'system' | 'light' | 'dark';
export type FontName = (typeof FONTS)[number];
export type Accent = (typeof ACCENTS)[number]['value'];
export type Radius = (typeof RADII)[number]['value'];

export interface Prefs {
  theme: ThemePref;
  gain: boolean;
  font: FontName;
  fontSize: number;
  accent: Accent;
  radius: Radius;
  reduceMotion: boolean;
  /** Notificação do sistema 10 min antes e na hora da saída prevista. */
  notifyExit: boolean;
  /** 0 = domingo, 1 = segunda. */
  weekStart: 0 | 1;
  /** Dias fixos de home office valem como palpite: bater ponto no dia o torna presencial. */
  homeOffice: boolean;
  /** 0 = domingo … 6 = sábado. */
  homeDays: number[];
}

export const DEFAULT_PREFS: Prefs = {
  theme: 'system',
  gain: false,
  font: DEFAULT_FONT,
  fontSize: 16,
  accent: 'azul',
  radius: 'reto',
  reduceMotion: false,
  notifyExit: false,
  weekStart: 0,
  homeOffice: true,
  homeDays: [2, 3],
};

/** Lê preferências de fonte externa; qualquer campo inválido volta ao padrão. */
export function parsePrefs(raw: Record<string, unknown>): Prefs {
  const pick = <T>(value: unknown, allowed: readonly T[], fallback: T): T =>
    allowed.includes(value as T) ? (value as T) : fallback;
  return {
    theme: pick(raw['theme'], ['system', 'light', 'dark'] as ThemePref[], DEFAULT_PREFS.theme),
    gain: raw['gain'] === true,
    font: pick(raw['font'], FONTS, DEFAULT_PREFS.font),
    fontSize: pick(raw['fontSize'], FONT_SIZES.map((s) => s.value) as number[], DEFAULT_PREFS.fontSize),
    accent: pick(raw['accent'], ACCENTS.map((a) => a.value), DEFAULT_PREFS.accent),
    radius: pick(raw['radius'], RADII.map((r) => r.value), DEFAULT_PREFS.radius),
    reduceMotion: raw['reduceMotion'] === true,
    notifyExit: raw['notifyExit'] === true,
    weekStart: pick(raw['weekStart'], [0, 1] as const, DEFAULT_PREFS.weekStart),
    homeOffice: raw['homeOffice'] !== false,
    homeDays:
      Array.isArray(raw['homeDays']) && raw['homeDays'].every((d) => Number.isInteger(d) && d >= 0 && d <= 6)
        ? [...new Set(raw['homeDays'] as number[])]
        : [...DEFAULT_PREFS.homeDays],
  };
}

/** URL do Google Fonts com os pesos usados pela interface. */
export function googleFontUrl(font: string, text?: string): string {
  const family = font.replace(/ /g, '+');
  const base = `https://fonts.googleapis.com/css2?family=${family}:wght@400;500;600;700;800&display=swap`;
  return text ? `${base}&text=${encodeURIComponent(text)}` : base;
}
