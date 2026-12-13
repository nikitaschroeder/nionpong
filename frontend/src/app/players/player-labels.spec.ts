import { gamesLabel, lastPlayedLabel, rankLabel, summaryLabel } from './player-labels';

describe('player labels', () => {
  it('words the rank', () => {
    expect(rankLabel(1, 8)).toBe('Top score');
    expect(rankLabel(3, 8)).toBe('#3 of 8');
    expect(rankLabel(null, 8)).toBe('Try it');
  });

  it('words the last day played in local time', () => {
    const now = new Date(2026, 11, 13, 10); // Sunday
    const at = (day: number, hour = 12) => new Date(2026, 11, day, hour).toISOString();
    expect(lastPlayedLabel(at(13, 1), now)).toBe('today');
    expect(lastPlayedLabel(at(8), now)).toBe('Tuesday');
    expect(lastPlayedLabel(at(6), now)).toBe('6 Dec 2026');
  });

  it('words the summary', () => {
    expect(summaryLabel(23, 2, 3, 'Tuesday')).toBe(
      '23 games in 2 of 3 modes, last played Tuesday.',
    );
    expect(summaryLabel(1, 1, 1, 'today')).toBe('1 game in 1 of 1 mode, last played today.');
    expect(summaryLabel(0, 0, 3, null)).toBe('No games yet. Pick a mode to play the first one.');
  });

  it('counts games', () => {
    expect([0, 1, 5].map(gamesLabel)).toEqual(['No games', '1 game', '5 games']);
  });
});
