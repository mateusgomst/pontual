import { maskTime, parseShortTime } from './time';

describe('parseShortTime', () => {
  it('aceita digitação curta', () => {
    expect(parseShortTime('8')).toBe(480);
    expect(parseShortTime('17')).toBe(1020);
    expect(parseShortTime('830')).toBe(510);
    expect(parseShortTime('1738')).toBe(1058);
    expect(parseShortTime('08:30')).toBe(510);
    expect(parseShortTime('8:5')).toBe(485);
    expect(parseShortTime('08:')).toBe(480);
  });
  it('vazio é undefined, inválido é null', () => {
    expect(parseShortTime('')).toBeUndefined();
    expect(parseShortTime('  ')).toBeUndefined();
    expect(parseShortTime('2460')).toBeNull();
    expect(parseShortTime('24')).toBeNull();
    expect(parseShortTime('12345')).toBeNull();
    expect(parseShortTime('ab')).toBeNull();
  });
});

describe('maskTime', () => {
  it('insere os dois-pontos e completa a hora', () => {
    expect(maskTime('8')).toBe('08');
    expect(maskTime('1')).toBe('1');
    expect(maskTime('17')).toBe('17');
    expect(maskTime('173')).toBe('17:3');
    expect(maskTime('1738')).toBe('17:38');
    expect(maskTime('17:389')).toBe('17:38');
    expect(maskTime('a8b3')).toBe('08:3');
    expect(maskTime('')).toBe('');
  });
});
