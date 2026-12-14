import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { Players } from './players';

describe('Players', () => {
  function setup() {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    const fixture = TestBed.createComponent(Players);
    const http = TestBed.inject(HttpTestingController);
    const page = fixture.nativeElement as HTMLElement;
    const settle = async () => {
      fixture.detectChanges();
      await new Promise((resolve) => setTimeout(resolve));
      fixture.detectChanges();
    };
    const list = () => http.expectOne({ method: 'GET', url: '/api/players' });
    return { fixture, http, page, settle, list };
  }

  it('saves a player, clears the name and reloads', async () => {
    const { http, page, settle, list } = setup();
    await settle();
    list().flush([]);
    http.expectOne('/api/game-modes').flush([]);
    await settle();

    const input = page.querySelector<HTMLInputElement>('input')!;
    const add = async (status: number) => {
      page.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
      const post = http.expectOne({ method: 'POST', url: '/api/players' });
      expect(post.request.body).toEqual({ name: 'Ann' });
      post.flush({ error: 'Taken' }, { status, statusText: '' });
      await settle();
    };
    input.value = 'Ann';
    input.dispatchEvent(new Event('input'));
    await add(409);
    expect(input.value).toBe('Ann');
    expect(page.querySelector('[role=status]')!.textContent).toBe('Taken');

    await add(200);
    list().flush([{ id: 1, name: 'Ann', games: 0 }]);
    await settle();
    expect(input.value).toBe('');
    expect(page.querySelector('[role=status]')!.textContent).toBe('Saved.');
    http.expectOne('/api/players/1/stats');
    page.querySelector<HTMLButtonElement>('button[aria-label="Edit Ann"]')!.click();
    await settle();
    expect(page.querySelector<HTMLInputElement>('app-rename-form input')!.value).toBe('Ann');
  });

  it('shows the first player and switches with the ?player= of the address', async () => {
    const { http, page, settle, list } = setup();
    await settle();
    list().flush([
      { id: 1, name: 'Ann', games: 0 },
      { id: 2, name: 'Bob', games: 3 },
    ]);
    http.expectOne('/api/game-modes').flush([]);
    await settle();
    expect(page.querySelector('app-player-spotlight h2')!.textContent).toBe('Ann');
    http
      .expectOne('/api/players/1/stats')
      .flush({ games: 0, lastPlayed: null, bests: [], playedModes: [] });

    page.querySelectorAll<HTMLButtonElement>('app-player-tile button')[1].click();
    await settle();
    expect(TestBed.inject(Router).url).toBe('/?player=2');
    expect(page.querySelector('app-player-spotlight h2')!.textContent).toBe('Bob');
    http.expectOne('/api/players/2/stats');
    expect(page.querySelectorAll('button[aria-pressed=true]').length).toBe(1);
  });

  it('says so when the stats fail to load', async () => {
    const { http, page, settle, list } = setup();
    await settle();
    list().flush([{ id: 1, name: 'Ann', games: 0 }]);
    http.expectOne('/api/game-modes').flush([]);
    await settle();
    http
      .expectOne('/api/players/1/stats')
      .flush({ error: 'x' }, { status: 500, statusText: 'Server Error' });
    await settle();
    expect(page.querySelector('app-player-spotlight .error')!.textContent).toBe(
      'Could not load stats.',
    );
  });
});
