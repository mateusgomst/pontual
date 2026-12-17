import { TestBed } from '@angular/core/testing';
import { STORAGE_KEY } from './app-data';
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

  it('começa com a vigência padrão de 44h', () => {
    const s = make();
    expect(s.schedules()[0].weeklyMinutes).toBe(2640);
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

  it('JSON corrompido não derruba o app e é guardado em outra chave', () => {
    localStorage.setItem(STORAGE_KEY, '{quebrado');
    const s = make();
    const key = s.recoveredFrom();
    expect(key).toMatch(/^calcponto:corrupt:/);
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
