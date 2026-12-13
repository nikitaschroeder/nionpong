import { TestBed } from '@angular/core/testing';
import { LeaderboardEntry } from '../../../shared/api';
import { Leaderboard } from './leaderboard';

describe('Leaderboard', () => {
  async function render(entries: LeaderboardEntry[]) {
    const fixture = TestBed.createComponent(Leaderboard);
    fixture.componentRef.setInput('entries', entries);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('ranks the entries', async () => {
    const page = await render([
      { playerId: 2, playerName: 'Bob', hits: 9 },
      { playerId: 1, playerName: 'Ann', hits: 3 },
    ]);
    const rows = [...page.querySelectorAll('tbody tr')];
    const cells = '.standing-rank, .standing-name, .standing-hits';
    expect(rows.map((r) => [...r.querySelectorAll(cells)].map((c) => c.textContent))).toEqual([
      ['1', 'Bob', '9'],
      ['2', 'Ann', '3'],
    ]);
    const headers = [...page.querySelectorAll('th')].map((th) => th.textContent);
    expect(headers).toEqual(['#', 'Player', 'Hits']);
  });

  it('says when there are no results', async () => {
    const page = await render([]);
    expect(page.textContent).toContain('No results yet.');
  });
});
