import { clockText } from './clock-text';

describe('clockText', () => {
  it('rounds up to whole seconds as m:ss', () => {
    expect(clockText(59_500)).toBe('1:00');
    expect(clockText(61_000)).toBe('1:01');
    expect(clockText(0)).toBe('0:00');
  });
});
