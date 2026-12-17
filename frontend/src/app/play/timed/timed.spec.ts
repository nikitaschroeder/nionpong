import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { HubConnection } from '@microsoft/signalr';
import { provideRouter, Router } from '@angular/router';
import { MockInstance, vi } from 'vitest';
import { Timed } from './timed';

const running = {
  id: 7,
  playerId: 1,
  playerName: 'Bob',
  mode: 'Timed',
  minutes: 1,
  remainingMs: 59_500,
  hits: 0,
  redCup: null,
  greenCup: null,
  elapsedMs: 500,
};

let http: HttpTestingController;
let on: MockInstance<HubConnection['on']>;

beforeEach(() => {
  on = vi.spyOn(HubConnection.prototype, 'on');
  vi.spyOn(HubConnection.prototype, 'start').mockReturnValue(new Promise<void>(() => {}));
  TestBed.configureTestingModule({
    providers: [
      provideHttpClient(),
      provideHttpClientTesting(),
      provideRouter([{ path: '**', children: [] }]),
    ],
  });
  http = TestBed.inject(HttpTestingController);
});

afterEach(() => vi.restoreAllMocks());

const current = () => http.expectOne('/api/games/current');
const lobby = () => {
  http.expectOne('/api/players').flush([{ id: 1, name: 'Ann' }]);
  http.expectOne('/api/leaderboard/timed').flush([]);
};

function setup(game: object | null) {
  const fixture = TestBed.createComponent(Timed);
  current().flush(game);
  fixture.detectChanges();

  const page = fixture.nativeElement as HTMLElement;
  const lit = () => [...page.querySelectorAll('.cup.hit')].map((c) => c.textContent);
  const hit = (cupId: number) => {
    on.mock.calls[0][1]({ cupId });
    fixture.detectChanges();
  };
  const settle = async () => {
    fixture.detectChanges();
    await new Promise((resolve) => setTimeout(resolve));
    fixture.detectChanges();
  };
  return { page, lit, hit, settle };
}

describe('Timed', () => {
  async function endGameWith(remainingMs: number) {
    const { page } = setup({ ...running, remainingMs, hits: 4 });
    const text = page.textContent;
    page.querySelector<HTMLButtonElement>('app-game-topbar button')!.click();
    return { text, body: http.expectOne('/api/games/7/end').request.body };
  }

  it('discards when ended while the countdown is running', async () => {
    const { text, body } = await endGameWith(59_500);
    expect(text).toContain('1:00');
    expect(body).toEqual({ save: false });
  });

  it('saves when ended after time is up', async () => {
    const { text, body } = await endGameWith(0);
    expect(text).toContain('Time up!');
    expect(body).toEqual({ save: true });
  });

  it('keeps the player and minutes across a game', async () => {
    const { page, hit, settle } = setup(null);
    lobby();
    await settle();
    page.querySelector<HTMLElement>('.mat-mdc-select-trigger')!.click();
    await settle();
    document.querySelector<HTMLElement>('mat-option')!.click();
    const minutes = page.querySelector<HTMLInputElement>('input[name=minutes]')!;
    minutes.value = '3';
    minutes.dispatchEvent(new Event('input'));
    await settle();

    hit(1);
    current().flush(running);
    await settle();
    hit(1);
    current().flush(null);
    await settle();
    lobby();
    await settle();

    page.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
    expect(http.expectOne('/api/games').request.body).toEqual({
      playerId: 1,
      mode: 'timed',
      minutes: 3,
    });
  });

  it('keeps a command error after the refetch', async () => {
    const { page, settle } = setup(running);
    page.querySelector<HTMLButtonElement>('app-game-topbar button')!.click();
    http
      .expectOne('/api/games/7/end')
      .flush({ error: 'Nope' }, { status: 409, statusText: 'Conflict' });
    await settle();
    current().flush(running);
    await settle();
    expect(page.querySelector('.error')!.textContent).toBe('Nope');
    expect(page.querySelector<HTMLButtonElement>('app-game-topbar button')!.disabled).toBe(false);
  });
});

describe('Timed record race', () => {
  it('shows how many hits beat the record holder', () => {
    const { page } = setup({ ...running, hits: 4 });
    http.expectOne('/api/leaderboard/timed').flush([{ playerId: 2, playerName: 'Bob', score: 10 }]);
    TestBed.tick();
    const text = page.querySelector('app-record-track')!.textContent;
    expect(text).toContain('7 more');
    expect(text).toContain('Bob');
  });
});

describe('Timed other game', () => {
  it('links to the running survival game instead of the form', () => {
    const { page } = setup({ ...running, mode: 'Survival', minutes: null, redCup: 3 });
    expect(page.querySelector('app-other-game')!.textContent).toContain('Survival (Bob)');
    expect(page.querySelector('app-new-game-form')).toBeNull();
    expect(page.querySelector('app-score-ring')).toBeNull();
  });
});

describe('Timed player', () => {
  async function selectedWith(url: string) {
    await TestBed.inject(Router).navigateByUrl(url);
    const { page, settle } = setup(null);
    lobby();
    await settle();
    return page.querySelector('.chosen')?.lastChild?.textContent?.trim() ?? '';
  }

  it('preselects the player of the ?player= link', async () => {
    expect(await selectedWith('/play/timed?player=1')).toBe('Ann');
  });

  it.each(['/play/timed', '/play/timed?player=9', '/play/timed?player=x'])(
    'preselects nobody for %s',
    async (url) => {
      expect(await selectedWith(url)).toBe('');
    },
  );
});

describe('Timed cups', () => {
  it('lights only the hit cup and restarts the glow on the next hit', () => {
    const { page, lit, hit } = setup(null);
    hit(5);
    expect(lit()).toEqual(['5']);

    const first = page.querySelectorAll('.cup')[1];
    hit(5);
    expect(page.querySelectorAll('.cup')[1]).not.toBe(first);
    expect(lit()).toEqual(['5']);
  });

  it('keeps the same pyramid below the page when a game starts', async () => {
    const { page, hit, settle } = setup(null);
    const pyramid = page.querySelector('app-cup-pyramid')!;
    expect(page.querySelector('app-score-ring')).toBeNull();

    // A hit refetches the current game.
    hit(1);
    current().flush(running);
    await settle();
    expect(page.querySelector('app-score-ring')).not.toBeNull();
    expect(page.querySelector('app-cup-pyramid')).toBe(pyramid);
  });

  it.each([
    ['while idle', null],
    ['during a game', running],
    ['after time is up', { ...running, remainingMs: 0 }],
  ])('lights a cup %s', (_, game) => {
    const { lit, hit } = setup(game);
    hit(1);
    expect(lit()).toEqual(['1']);
  });
});
