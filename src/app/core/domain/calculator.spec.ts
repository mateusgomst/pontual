import {
  considered,
  dailyExpected,
  dayResult,
  predictExit,
  scheduleFor,
  solveEntranceExit,
  summarize,
  workedMinutes,
} from './calculator';
import { DEFAULT_SCHEDULE, DayRecord, Period, Schedule } from './models';
import { formatClock, formatDuration, parseHHmm, span } from './time';

const t = (s: string) => parseHHmm(s)!;
const p = (start: string | null, end: string | null): Period => ({
  start: start ? t(start) : null,
  end: end ? t(end) : null,
});
const S44: Schedule = { ...DEFAULT_SCHEDULE, weeklyMinutes: 44 * 60 };
const S42: Schedule = { ...S44, id: 's42', validFrom: '2026-12-01', weeklyMinutes: 42 * 60 };
const S40: Schedule = { ...S44, id: 's40', validFrom: '2027-06-01', weeklyMinutes: 40 * 60 };

describe('time', () => {
  it('parse e format', () => {
    expect(parseHHmm('08:05')).toBe(485);
    expect(parseHHmm('24:00')).toBeNull();
    expect(parseHHmm('')).toBeNull();
    expect(formatClock(1058)).toBe('17:38');
    expect(formatClock(1440 + 30)).toBe('00:30');
    expect(formatDuration(528)).toBe('8:48');
    expect(formatDuration(12, true)).toBe('+0:12');
    expect(formatDuration(-65, true)).toBe('−1:05');
    expect(formatDuration(0, true)).toBe('±0:00');
  });

  it('turno que cruza a meia-noite', () => {
    expect(span(t('22:00'), t('02:00'))).toBe(240);
  });
});

describe('jornada', () => {
  it('44h em 5 dias = 8h48; 42h = 8h24; 40h = 8h', () => {
    expect(dailyExpected(S44)).toBe(528);
    expect(dailyExpected(S42)).toBe(504);
    expect(dailyExpected(S40)).toBe(480);
  });

  it('vigência por data não reescreve o passado', () => {
    const list = [S40, S44, S42];
    expect(scheduleFor('2026-11-30', list).id).toBe('default');
    expect(scheduleFor('2026-12-01', list).id).toBe('s42');
    expect(scheduleFor('2027-06-01', list).id).toBe('s40');
  });

  it('tolerância de ±10 vira a jornada', () => {
    expect(considered(520, 528, 10)).toBe(528);
    expect(considered(538, 528, 10)).toBe(528);
    expect(considered(517, 528, 10)).toBe(517);
    expect(considered(539, 528, 10)).toBe(539);
  });
});

describe('modo Pontos (calcponto)', () => {
  it('soma só períodos completos', () => {
    expect(workedMinutes([p('08:00', '12:00'), p('13:00', '17:48')])).toBe(528);
    expect(workedMinutes([p('08:00', '12:00'), p('13:00', null)])).toBe(240);
  });

  it('prevê a saída no último período aberto', () => {
    const periods = [p('08:00', '12:00'), p('13:00', null)];
    // 528 - 10 - 240 = 278 → 13:00 + 4:38 = 17:38
    expect(formatClock(predictExit(periods, 528, 10, 0))).toBe('17:38');
    // ganhar minutos: +21 → 17:59 (saldo +11)
    expect(formatClock(predictExit(periods, 528, 10, 21))).toBe('17:59');
  });

  it('não prevê sem período aberto', () => {
    expect(predictExit([p('08:00', '12:00')], 528, 10, 0)).toBeNull();
  });
});

describe('modo Entrada/Saída (calcponto)', () => {
  it('entrada 08:00 + almoço 60 → saída 17:38', () => {
    const r = solveEntranceExit({ entrance: t('08:00'), exit: null, lunch: 60 }, 528, 10, 0);
    expect(formatClock(r!.exit)).toBe('17:38');
    expect(r!.worked).toBe(518);
    expect(r!.considered).toBe(528);
    expect(r!.balance).toBe(0);
  });

  it('com ganhar minutos → 17:59 e saldo +11', () => {
    const r = solveEntranceExit({ entrance: t('08:00'), exit: null, lunch: 60 }, 528, 10, 21);
    expect(formatClock(r!.exit)).toBe('17:59');
    expect(r!.balance).toBe(11);
  });

  it('saída informada calcula a entrada (ganho adianta a entrada)', () => {
    const r = solveEntranceExit({ entrance: null, exit: t('18:00'), lunch: 60 }, 528, 10, 21);
    expect(formatClock(r!.entrance)).toBe('08:01');
    expect(r!.balance).toBe(11);
  });

  it('sem entrada nem saída não calcula', () => {
    expect(solveEntranceExit({ entrance: null, exit: null, lunch: 60 }, 528, 10, 0)).toBeNull();
  });
});

describe('dia e histórico', () => {
  const day = (date: string, periods: Period[], kind: DayRecord['kind'] = 'work'): DayRecord => ({
    date,
    periods,
    kind,
  });

  it('dia útil completo', () => {
    const r = dayResult('2026-12-14', day('2026-12-14', [p('08:00', '12:00'), p('13:00', '18:00')]), [S44]);
    expect(r.worked).toBe(540);
    expect(r.considered).toBe(540);
    expect(r.balance).toBe(12);
    expect(r.counted).toBe(true);
  });

  it('dia útil vazio não entra no saldo', () => {
    const r = dayResult('2026-12-14', undefined, [S44]);
    expect(r.counted).toBe(false);
    expect(r.expected).toBe(528);
  });

  it('dia com período aberto fica incompleto e fora do saldo', () => {
    const r = dayResult('2026-12-14', day('2026-12-14', [p('08:00', null)]), [S44]);
    expect(r.status).toBe('incomplete');
    expect(r.counted).toBe(false);
  });

  it('fim de semana e feriado têm jornada 0; trabalho neles é crédito', () => {
    expect(dayResult('2026-12-13', undefined, [S44]).expected).toBe(0); // domingo
    const r = dayResult('2026-12-25', day('2026-12-25', [p('09:00', '11:00')], 'holiday'), [S44]);
    expect(r.expected).toBe(0);
    expect(r.balance).toBe(120);
  });

  it('banco de horas usa a vigência de cada dia', () => {
    const list = [S44, S42];
    const records = [
      day('2026-11-30', [p('08:00', '12:00'), p('13:00', '17:48')]), // 528 vs 528 → 0
      day('2026-12-01', [p('08:00', '12:00'), p('13:00', '17:48')]), // 528 vs 504 → +24
    ];
    const s = summarize(
      records.map((r) => dayResult(r.date, r, list)),
    );
    expect(s.balance).toBe(24);
    expect(s.countedDays).toBe(2);
    expect(s.worked).toBe(1056);
    expect(s.avgWorked).toBe(528);
  });
});
