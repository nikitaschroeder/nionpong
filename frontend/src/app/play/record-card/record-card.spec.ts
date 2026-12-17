import { TestBed } from '@angular/core/testing';
import { LeaderboardEntry } from '../../shared/api';
import { RecordCard } from './record-card';

describe('RecordCard', () => {
  async function render(entries: LeaderboardEntry[], unit?: 'hits' | 'seconds') {
    const fixture = TestBed.createComponent(RecordCard);
    fixture.componentRef.setInput('entries', entries);
    if (unit) fixture.componentRef.setInput('unit', unit);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  const entry = (playerId: number, playerName: string, score: number) => ({
    playerId,
    playerName,
    score,
  });

  it('shows the holder big and places 2 to 4 below', async () => {
    const page = await render(
      [
        entry(1, 'Nikita', 72),
        entry(2, 'Anno', 58),
        entry(3, 'Lea', 44),
        entry(4, 'Jonas', 39),
        entry(5, 'Zed', 1),
      ],
      'seconds',
    );
    expect(page.querySelector('.v')!.textContent).toBe('1:12');
    expect(page.querySelector('.who')!.textContent).toBe('Nikita');
    const places = [...page.querySelectorAll('li')].map((li) =>
      li.textContent!.replace(/\s+/g, ' ').trim(),
    );
    expect(places).toEqual(['2 A Anno 0:58', '3 L Lea 0:44', '4 J Jonas 0:39']);
  });

  it('says the first game sets the record when there is none', async () => {
    const page = await render([]);
    expect(page.textContent).toContain('No results yet. The first game sets the record.');
    expect(page.querySelector('.holder')).toBeNull();
  });
});
