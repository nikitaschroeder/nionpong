import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { API } from '../shared/api';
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
      modes: http.expectOne(`${API}/api/game-modes`),
      current: http.expectOne(`${API}/api/games/current`),
      settle: () => fixture.whenStable(),
    };
  }

  it('welcomes and shows the modes', async () => {
    const { page, modes, current, settle } = await setup();
    modes.flush([{ name: 'Timed', description: 'Quick', image: 'timed.svg' }]);
    current.flush(null, { status: 204, statusText: 'No Content' });
    await settle();

    expect(page.textContent).toContain('Choose a game and have fun');
    expect(page.querySelectorAll('app-game-mode-card').length).toBe(1);
    expect(page.textContent).not.toContain('A game is running');
    expect(page.querySelector('.error')).toBeNull();
  });

  it('says when the modes cannot be loaded', async () => {
    const { page, modes, current, settle } = await setup();
    modes.error(new ProgressEvent('error'));
    current.error(new ProgressEvent('error'));
    await settle();

    expect(page.querySelector('.error')!.textContent).toBe('Could not load the game modes.');
    expect(page.textContent).not.toContain('A game is running');
  });
});
