import { DAY_KINDS, DayKind, IsoDate } from '../core/domain/models';
import { fromIsoDate } from '../core/domain/time';

const long = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
const longYear = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
const month = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' });
const wd = new Intl.DateTimeFormat('pt-BR', { weekday: 'short' });

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** "Quarta-feira, 17 de dezembro" */
export const longDate = (iso: IsoDate) => cap(long.format(fromIsoDate(iso)));
/** "17 de dezembro de 2026" */
export const fullDate = (iso: IsoDate) => longYear.format(fromIsoDate(iso));
/** "Dezembro de 2026" */
/** "Dezembro 2026" */
export const monthLabel = (iso: IsoDate) => cap(month.format(fromIsoDate(iso)).replace(' de ', ' '));
/** "Qua" */
export const weekdayShort = (iso: IsoDate) => cap(wd.format(fromIsoDate(iso)).replace('.', ''));
/** "Qua 17" */
export const shortDay = (iso: IsoDate) => `${weekdayShort(iso)} ${Number(iso.slice(8))}`;

export const kindLabel = (k: DayKind) => DAY_KINDS.find((d) => d.value === k)!.label;

export const WEEKDAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
