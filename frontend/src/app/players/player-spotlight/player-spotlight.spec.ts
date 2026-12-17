import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PlayerStats } from '../../shared/api';
import { PlayerSpotlight } from './player-spotlight';

const modes = [{ name: 'Minute Rush', description: '', image: 'minute-rush.svg' }];

describe('PlayerSpotlight', () => {
  async function render(stats: PlayerStats | null, failed = false) {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(PlayerSpotlight);
    fixture.componentRef.setInput('player', { id: 4, name: 'Alex Berger', games: 23 });
    fixture.componentRef.setInput('stats', stats);
    fixture.componentRef.setInput('failed', failed);
    fixture.componentRef.setInput('modes', modes);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('lists the best of each mode and links to play as the first name', async () => {
    const page = await render({
      games: 2,
      lastPlayed: new Date().toISOString(),
      bests: [{ mode: 'Minute Rush', best: 9, unit: 'hits', rank: 2, rankedPlayers: 5 }],
      playedModes: ['Minute Rush'],
    });
    expect(page.querySelector('.sum')!.textContent).toBe(
      '2 games in 1 of 1 mode, last played today.',
    );
    expect(page.querySelector('li')!.textContent).toContain('9 hits');
    const play = page.querySelector('a.play')!;
    expect(play.textContent).toBe('Play as Alex');
    expect(play.getAttribute('href')).toBe('/play/minute%20rush?player=4');
  });

  it('does not call a player with only longer games unplayed', async () => {
    const page = await render({
      games: 1,
      lastPlayed: new Date().toISOString(),
      bests: [],
      playedModes: ['Minute Rush'],
    });
    expect(page.querySelector('li')!.textContent).toContain('No 1-minute game yet');
  });

  it('shows no bests until the stats are there, but already the player', async () => {
    const page = await render(null);
    expect(page.querySelector('h2')!.textContent).toBe('Alex Berger');
    expect(page.querySelector('li')).toBeNull();
  });

  it('says so when the stats could not be loaded', async () => {
    const page = await render(null, true);
    expect(page.querySelector('.error')!.textContent).toBe('Could not load stats.');
    expect(page.querySelector('li')).toBeNull();
  });
});
