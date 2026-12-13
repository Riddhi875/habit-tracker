const { calcStreak } = require('../utils/streak');
const { isValidKey, shiftKey } = require('../utils/dates');

describe('calcStreak', () => {
  const today = '2026-12-13';

  test('counts consecutive days ending today', () => {
    expect(calcStreak(['2026-12-13', '2026-12-12', '2026-12-11'], today)).toBe(3);
  });
  test('streak stays alive when today is not done yet', () => {
    expect(calcStreak(['2026-12-12', '2026-12-11'], today)).toBe(2);
  });
  test('a gap breaks the streak', () => {
    expect(calcStreak(['2026-12-13', '2026-12-11'], today)).toBe(1);
  });
  test('streak is 0 if neither today nor yesterday is done', () => {
    expect(calcStreak(['2026-12-10'], today)).toBe(0);
  });
  test('empty list gives 0', () => {
    expect(calcStreak([], today)).toBe(0);
  });
  test('works across month and year boundaries', () => {
    expect(calcStreak(['2027-01-01', '2026-12-31', '2026-12-30'], '2027-01-01')).toBe(3);
  });
  test('ignores duplicate dates', () => {
    expect(calcStreak(['2026-12-13', '2026-12-13'], today)).toBe(1);
  });
});

describe('date helpers', () => {
  test('isValidKey accepts real dates only', () => {
    expect(isValidKey('2026-12-13')).toBe(true);
    expect(isValidKey('2026-02-31')).toBe(false);
    expect(isValidKey('13-12-2026')).toBe(false);
    expect(isValidKey(undefined)).toBe(false);
  });
  test('shiftKey moves by whole days', () => {
    expect(shiftKey('2026-12-31', 1)).toBe('2027-01-01');
    expect(shiftKey('2026-03-01', -1)).toBe('2026-02-28');
  });
});
