import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { HubConnection } from '@microsoft/signalr';
import { vi } from 'vitest';
import { GAME_MODE } from './game-mode';
import { HitsConnection } from './hits-connection';
import { CurrentGame } from './current-game';

describe('CurrentGame', () => {
  const running = {
    id: 7,
    playerId: 1,
    playerName: 'Bob',
    mode: 'Minute Rush',
    minutes: 1,
    remainingMs: 500,
    hits: 0,
    redCup: null,
    greenCup: null,
    elapsedMs: 59_500,
  };
  const url = '/api/games/current';

  beforeEach(() => vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'performance'] }));

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  function setup(mode = 'minute rush') {
    const on = vi.spyOn(HubConnection.prototype, 'on');
    vi.spyOn(HubConnection.prototype, 'start').mockReturnValue(new Promise<void>(() => {}));
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: GAME_MODE, useValue: mode },
        HitsConnection,
        CurrentGame,
      ],
    });
    const current = TestBed.inject(CurrentGame);
    const http = TestBed.inject(HttpTestingController);
    const handler = (event: string) => on.mock.calls.find(([name]) => name === event)![1];
    return { current, http, handler, hit: () => handler('HitReceived')({ cupId: 1 }) };
  }

  it('cancels the first fetch when a second hit arrives', () => {
    const { http, hit } = setup();
    http.expectOne(url).flush(null);
    hit();
    const first = http.expectOne(url);
    hit();
    expect(first.cancelled).toBe(true);
    http.expectOne(url);
  });

  it('shows a game that was started elsewhere', () => {
    const { current, http, handler } = setup();
    http.expectOne(url).flush(null);
    handler('GameStarted')({ gameId: 7 });
    http.expectOne(url).flush(running);
    expect(current.game()).toEqual(running);
  });

  it('fetches once when the countdown reaches zero', () => {
    const { current, http } = setup();
    http.expectOne(url).flush(running);
    vi.advanceTimersByTime(1000);
    expect(current.timeUp()).toBe(true);
    http.expectOne(url).flush({ ...running, remainingMs: 0 });
    vi.advanceTimersByTime(2000);
    http.expectNone(url);
  });

  it('counts the elapsed time up between answers and freezes it at time up', () => {
    const { current, http } = setup();
    http.expectOne(url).flush({ ...running, elapsedMs: 59_500 });
    expect(current.seconds()).toBe(59);

    vi.advanceTimersByTime(400);
    expect(current.seconds()).toBe(59);
    vi.advanceTimersByTime(200);
    expect(current.seconds()).toBe(60);

    vi.advanceTimersByTime(1000);
    expect(current.timeUp()).toBe(true);
    const frozen = current.elapsedMs();
    vi.advanceTimersByTime(2000);
    expect(current.elapsedMs()).toBe(frozen);
  });

  it('is not busy again after a failed fetch', () => {
    const { current, http, hit } = setup();
    http.expectOne(url).flush(running);
    current.busy.set(true);
    hit();
    http.expectOne(url).error(new ProgressEvent('error'));
    expect(current.busy()).toBe(false);
    expect(current.error()).toBe('Cannot reach the server.');
    expect(current.game()).toEqual(running);
  });

  it('treats a game of another mode as not its own', () => {
    const { current, http } = setup();
    http.expectOne(url).flush({ ...running, mode: 'Survival', minutes: null });
    expect(current.game()).toBeNull();
    expect(current.other()?.mode).toBe('Survival');
    expect(current.idle()).toBe(false);
  });

  it('refetches when the red cup moves, and starts and discards survival games', () => {
    const { current, http, handler } = setup('survival');
    http.expectOne(url).flush({ ...running, mode: 'Survival', minutes: null, redCup: 2 });
    expect(current.game()?.redCup).toBe(2);

    handler('RedCupMoved')();
    http.expectOne(url).flush({ ...running, mode: 'Survival', minutes: null, redCup: 4 });
    expect(current.game()?.redCup).toBe(4);

    // Even at zero a survival game is only discarded by hand: it saves itself.
    vi.advanceTimersByTime(1000);
    http.expectOne(url).flush({ ...running, mode: 'Survival', minutes: null, remainingMs: 0 });
    current.end(7);
    expect(http.expectOne('/api/games/7/end').request.body).toEqual({ save: false });
    current.start(1);
    expect(http.expectOne('/api/games').request.body).toEqual({
      playerId: 1,
      mode: 'survival',
    });
  });

  it('refetches when the green cup moves, and only discards last breath games', () => {
    const { current, http, handler } = setup('last breath');
    const lastBreath = { ...running, mode: 'Last Breath', minutes: null };
    http.expectOne(url).flush({ ...lastBreath, greenCup: 2 });
    expect(current.game()?.greenCup).toBe(2);

    handler('GreenCupMoved')();
    http.expectOne(url).flush({ ...lastBreath, greenCup: 5 });
    expect(current.game()?.greenCup).toBe(5);

    vi.advanceTimersByTime(1000);
    http.expectOne(url).flush({ ...lastBreath, remainingMs: 0 });
    current.end(7);
    expect(http.expectOne('/api/games/7/end').request.body).toEqual({ save: false });
  });
});
