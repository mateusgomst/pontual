import { dayResult } from './calculator';
import { mergeErp, parseErp } from './erp-import';
import { DEFAULT_SCHEDULE, DayRecord } from './models';
import { parseHHmm } from './time';

const t = (s: string) => parseHHmm(s)!;

// Mesmo formato do Ctrl+A / Ctrl+C no Dashboard do ERP (horários fictícios).
const PASTE = `
Dashbard
Últimas atualização em sua conta

Demonstrativo de Ponto
Informaçõs dos últimos 15 dias

Saldo do mês
49min
17/12/2026\tQuinta-feira\tNão\t08:10\t12:00\t13:00\t-\t3h e 50min\t3h e 50min\t-4h e 34min
16/12/2026    Quarta-feira    Não    -    -    -    -    -    -    -8h e 24min
15/12/2026    Terça-feira    Não    -    -    -    -    -    -    -8h e 24min
14/12/2026    Segunda-feira    Não    08:00    12:00    13:00    17:30    8h e 30min    8h e 24min    -
13/12/2026    Domingo    Não    -    -    -    -    -    -    -
25/12/2026    Sexta-feira    Sim    -    -    -    -    -    -    -
Abonos
Informaçõs dos últimos 15 dias

15/12/2026    Híbrido    8h e 24min    14/12/2026 07:36
16/12/2026    Híbrido    8h e 24min    16/12/2026 14:26
16/12/2026    Híbrido    8h e 24min    17/12/2026 08:09
Erp Sysout © 2026 - Todos os direitos reservados.

2.29.1
`;

describe('parseErp', () => {
  const erp = parseErp(PASTE);

  it('lê só as linhas de dia e de abono, ignorando o resto', () => {
    expect(erp.days.size).toBe(6);
    expect(erp.abonos.size).toBe(2);
  });

  it('converte as batidas e trata "-" como vazio', () => {
    expect(erp.days.get('2026-12-17')!.punches).toEqual([t('08:10'), t('12:00'), t('13:00'), null]);
    expect(erp.days.get('2026-12-16')!.punches).toEqual([null, null, null, null]);
  });

  it('lê feriado e abono Híbrido como home office', () => {
    expect(erp.days.get('2026-12-25')!.holiday).toBe(true);
    expect(erp.abonos.get('2026-12-15')).toBe('remote');
  });
});

describe('mergeErp', () => {
  const erp = parseErp(PASTE);

  it('cria os dias com batidas, abono e feriado; domingo vazio não muda nada', () => {
    const changes = mergeErp({}, erp);
    expect(changes.map((c) => c.date)).toEqual(['2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17', '2026-12-25']);
    const byDate = Object.fromEntries(changes.map((c) => [c.date, c.after]));
    expect(byDate['2026-12-17'].periods).toEqual([
      { start: t('08:10'), end: t('12:00') },
      { start: t('13:00'), end: null },
    ]);
    expect(byDate['2026-12-15'].kind).toBe('remote');
    expect(byDate['2026-12-25'].kind).toBe('holiday');
  });

  it('ERP vence nas batidas que tem e mantém a local que ele ainda não mostra', () => {
    const saved: Record<string, DayRecord> = {
      '2026-12-17': {
        date: '2026-12-17',
        kind: 'work',
        note: 'reunião',
        periods: [
          { start: t('08:00'), end: t('12:00') },
          { start: t('13:00'), end: t('17:40') },
        ],
      },
    };
    const after = mergeErp(saved, erp).find((c) => c.date === '2026-12-17')!.after;
    expect(after.periods).toEqual([
      { start: t('08:10'), end: t('12:00') },
      { start: t('13:00'), end: t('17:40') },
    ]);
    expect(after.note).toBe('reunião');
  });

  it('abono não apaga batida local, e batida do ERP tira o home office', () => {
    const saved: Record<string, DayRecord> = {
      '2026-12-15': { date: '2026-12-15', kind: 'work', periods: [{ start: t('09:00'), end: t('18:00') }] },
      '2026-12-14': { date: '2026-12-14', kind: 'remote', periods: [] },
    };
    const changes = mergeErp(saved, erp);
    expect(changes.find((c) => c.date === '2026-12-15')).toBeUndefined();
    expect(changes.find((c) => c.date === '2026-12-14')!.after.kind).toBe('work');
  });

  it('colar duas vezes o mesmo texto não muda mais nada', () => {
    const saved = Object.fromEntries(mergeErp({}, erp).map((c) => [c.date, c.after]));
    expect(mergeErp(saved, erp)).toEqual([]);
  });
});

describe('home office nos dias fixos', () => {
  const tue = '2026-12-15';

  it('dia fixo sem batida vira home office, sem jornada', () => {
    const r = dayResult(tue, undefined, [DEFAULT_SCHEDULE], [2, 3]);
    expect(r.kind).toBe('remote');
    expect(r.expected).toBe(0);
  });

  it('bateu ponto no dia fixo: conta como presencial', () => {
    const rec: DayRecord = { date: tue, kind: 'remote', periods: [{ start: t('08:00'), end: t('12:00') }] };
    const r = dayResult(tue, rec, [DEFAULT_SCHEDULE], [2, 3]);
    expect(r.kind).toBe('work');
    expect(r.expected).toBe(DEFAULT_SCHEDULE.weeklyMinutes / 5);
  });
});
