import { formatScore } from '../shared/format-score';

// Time left as m:ss, rounded up so the clock never shows 0:00 before time is up.
export const clockText = (remainingMs: number) =>
  formatScore(Math.ceil(remainingMs / 1000), 'seconds');
