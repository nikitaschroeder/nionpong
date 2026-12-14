import { formatScore } from './format-score';

describe('formatScore', () => {
  it.each([
    [102, 'seconds', '1:42'],
    [7, 'seconds', '0:07'],
    [600, 'seconds', '10:00'],
    [14, 'hits', '14'],
  ])('formats %s %s as %s', (value, unit, text) => {
    expect(formatScore(value, unit)).toBe(text);
  });
});
