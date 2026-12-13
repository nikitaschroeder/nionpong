const DAY_MS = 86_400_000;
const LOCALE = 'en-GB';

// "Top score", "#3 of 8", or "Try it" when the mode was never played.
export function rankLabel(rank: number | null, ranked: number): string {
  if (rank === null) return 'Try it';
  return rank === 1 ? 'Top score' : `#${rank} of ${ranked}`;
}

// "today", the weekday within the last week, else the date. The server sends UTC.
export function lastPlayedLabel(utc: string, now = new Date()): string {
  const date = new Date(utc);
  const days = Math.round((startOfDay(now) - startOfDay(date)) / DAY_MS);
  if (days <= 0) return 'today';
  if (days < 7) return date.toLocaleDateString(LOCALE, { weekday: 'long' });
  return date.toLocaleDateString(LOCALE, { day: 'numeric', month: 'short', year: 'numeric' });
}

// last: the result of lastPlayedLabel, or null before the first game.
export function summaryLabel(games: number, played: number, total: number, last: string | null) {
  if (games === 0 || last === null) return 'No games yet. Pick a mode to play the first one.';
  const modes = total === 1 ? 'mode' : 'modes';
  return `${games} ${games === 1 ? 'game' : 'games'} in ${played} of ${total} ${modes}, last played ${last}.`;
}

export function gamesLabel(games: number): string {
  if (games === 0) return 'No games';
  return `${games} ${games === 1 ? 'game' : 'games'}`;
}

function startOfDay(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}
