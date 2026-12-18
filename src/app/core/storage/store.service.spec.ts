import { TestBed } from '@angular/core/testing';
import { DEFAULT_SCHEDULE } from '../domain/models';
import { STORAGE_KEY, emptyData } from './app-data';
import { StoreService } from './store.service';

function make(): StoreService {
  TestBed.resetTestingModule();
  return TestBed.inject(StoreService);
}

function persisted(): any {
  TestBed.tick();
  return JSON.parse(localStorage.getItem(STORAGE_KEY)!);
}

describe('StoreService', () => {
  beforeEach(() => localStorage.clear());

  it('começa com 44h e passa a 42h em 16/12/2026', () => {
    const s = make();
    expect(s.schedules().map((x) => [x.validFrom, x.weeklyMinutes])).toEqual([
      ['2000-01-01', 2640],
      ['2026-12-16', 2520],
    ]);
  });

  it('troca a vigência padrão antiga, nunca editada, pelas novas', () => {
    const old = { ...emptyData(), schedules: [{ ...DEFAULT_SCHEDULE }] };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(old));
    expect(make().schedules().map((x) => x.weeklyMinutes)).toEqual([2640, 2520]);
  });

  it('mantém a vigência que o usuário editou', () => {
    const mine = { ...DEFAULT_SCHEDULE, toleranceMin: 5 };
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...emptyData(), schedules: [mine] }));
    expect(make().schedules()).toEqual([mine]);
  });

  it('persiste e recarrega batidas', () => {
    const s = make();
    s.setPeriods('2026-12-14', [{ start: 480, end: 720 }]);
    expect(persisted().days['2026-12-14'].periods[0].end).toBe(720);
    expect(make().day('2026-12-14')?.periods).toEqual([{ start: 480, end: 720 }]);
  });

  it('limpar todas as batidas remove o dia', () => {
    const s = make();
    s.setPeriods('2026-12-14', [{ start: 480, end: null }]);
    s.setPeriods('2026-12-14', [{ start: null, end: null }]);
    expect(persisted().days['2026-12-14']).toBeUndefined();
  });

  it('um 3º período vazio, recém-adicionado, é mantido', () => {
    const s = make();
    const empty = { start: null, end: null };
    s.setPeriods('2026-12-14', [empty, empty, empty]);
    expect(s.day('2026-12-14')?.periods).toHaveLength(3);
  });

  it('JSON corrompido não derruba o app e é guardado em outra chave', () => {
    localStorage.setItem(STORAGE_KEY, '{quebrado');
    const s = make();
    const key = s.recoveredFrom();
    expect(key).toMatch(/^pontual:corrupt:/);
    expect(localStorage.getItem(key!)).toBe('{quebrado');
    expect(s.days()).toEqual({});
  });

  it('import inválido é recusado sem alterar nada', () => {
    const s = make();
    s.setPeriods('2026-12-14', [{ start: 480, end: 720 }]);
    expect(() => s.importJson('nada')).toThrow();
    expect(() => s.importJson('{"version":1,"days":{"x":{}},"schedules":[]}')).toThrow();
    expect(s.day('2026-12-14')).toBeDefined();
  });

  it('export → import faz ida e volta', () => {
    const a = make();
    a.setPeriods('2026-12-14', [{ start: 480, end: 720 }]);
    a.setKind('2026-12-15', 'holiday');
    const json = a.exportJson();
    a.clearAll();
    a.importJson(json);
    expect(a.day('2026-12-15')?.kind).toBe('holiday');
    expect(a.day('2026-12-14')?.periods.length).toBe(1);
  });

  it('não remove a última vigência', () => {
    const s = make();
    s.removeSchedule(s.schedules()[0].id);
    expect(s.schedules().length).toBe(1);
  });
});
