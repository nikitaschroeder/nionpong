import { caption, cupRules, ruleLabels, signedSeconds } from './mode-rules';

describe('mode rules', () => {
  it('writes the rules of each mode as numbers', () => {
    expect(ruleLabels('minute rush').map((r) => r.value)).toEqual(['1 min', '1 hit']);
    expect(ruleLabels('survival').map((r) => r.value)).toEqual(['30 s', '+3 s', '−5 s', '5 s']);
    expect(ruleLabels('last breath').map((r) => r.value)).toEqual(['60 s', '+1 s', '+5 s', '5 s']);
  });

  it('marks only the red cup as bad', () => {
    expect(cupRules('survival').map((r) => r.bad)).toEqual([undefined, true]);
    expect(cupRules('last breath').map((r) => r.bad)).toEqual([undefined, false]);
    expect(cupRules('minute rush')).toEqual([]);
  });

  it('writes the caption under the cups', () => {
    expect(caption('minute rush', null)).toBe('Every cup counts the same.');
    expect(caption('survival', 2)).toBe('Avoid cup 2.');
    expect(caption('last breath', 5)).toBe('Hit cup 5 for +5 s.');
    expect(caption('survival', null)).toBe('');
  });

  it('signs seconds', () => {
    expect([signedSeconds(3), signedSeconds(-5)]).toEqual(['+3 s', '−5 s']);
  });
});
