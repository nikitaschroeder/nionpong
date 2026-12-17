import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Home } from './home';

describe('Home', () => {
  async function setup() {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(Home);
    const http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    return {
      page: fixture.nativeElement as HTMLElement,
      modes: http.expectOne('/api/game-modes'),
      current: http.expectOne('/api/games/current'),
      leaderboard: http.expectOne('/api/leaderboard/minute%20rush'),
      settle: () => fixture.whenStable(),
    };
  }

  const rush = { name: 'Minute Rush', description: 'Quick', image: 'minute-rush.svg' };

  it('asks "How many can you hit?" and shows modes and results', async () => {
    const { page, modes, current, leaderboard, settle } = await setup();
    modes.flush([rush, { ...rush, name: 'Dummy-A' }]);
    current.flush(null, { status: 204, statusText: 'No Content' });
    leaderboard.flush([{ playerId: 1, playerName: 'Alex', score: 14 }]);
    await settle();

    expect(page.querySelector('h1')!.textContent).toContain('How many');
    expect(page.querySelector('h1')!.textContent).toContain('can you hit?');
    const play = page.querySelector('a.hot')!;
    expect(play.textContent!.trim()).toBe('Play Minute Rush');
    expect(play.getAttribute('href')).toBe('/play/minute%20rush');
    expect(page.querySelectorAll('app-game-picker a').length).toBe(2);
    expect(page.querySelector('.podium .who')!.textContent).toBe('Alex');
    expect(page.querySelector('.error')).toBeNull();
  });

  it('leads back to the game while one is running', async () => {
    const { page, modes, current, leaderboard, settle } = await setup();
    modes.flush([rush]);
    current.flush({ id: 7 });
    leaderboard.flush([]);
    await settle();

    expect(page.querySelector('a.hot')!.textContent!.trim()).toBe('Go to the game');
    expect(page.textContent).toContain('No results yet.');
  });

  it('says when the modes or the leaderboard cannot be loaded', async () => {
    const { page, modes, current, leaderboard, settle } = await setup();
    modes.error(new ProgressEvent('error'));
    current.error(new ProgressEvent('error'));
    leaderboard.error(new ProgressEvent('error'));
    await settle();

    const errors = [...page.querySelectorAll('.error')].map((e) => e.textContent);
    expect(errors).toEqual(['Could not load the game modes.', 'Could not load the leaderboard.']);
    expect(page.querySelector('a.hot')!.textContent!.trim()).toBe('Play Minute Rush');
  });
});
