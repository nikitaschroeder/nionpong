// Seconds as 1:42, hits as the plain number.
export function formatScore(value: number, unit: string): string {
  if (unit !== 'seconds') return String(value);
  return `${Math.floor(value / 60)}:${String(value % 60).padStart(2, '0')}`;
}
