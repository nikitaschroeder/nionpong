import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { HubConnection } from '@microsoft/signalr';
import { vi } from 'vitest';
import { API } from '../../shared/api';
import { HitsConnection } from '../../shared/hits-connection';
import { CurrentGame } from './current-game';

describe('CurrentGame', () => {
  const running = { id: 7, playerName: 'Bob', minutes: 1, remainingMs: 500, hits: 0 };
  const url = `${API}/api/games/current`;

  beforeEach(() => vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'performance'] }));

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  function setup() {
    const on = vi.spyOn(HubConnection.prototype, 'on');
    vi.spyOn(HubConnection.prototype, 'start').mockReturnValue(new Promise<void>(() => {}));
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), HitsConnection, CurrentGame],
    });
    const current = TestBed.inject(CurrentGame);
    const http = TestBed.inject(HttpTestingController);
    return { current, http, hit: () => on.mock.calls[0][1]({ cupId: 1 }) };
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

  it('fetches once when the countdown reaches zero', () => {
    const { current, http } = setup();
    http.expectOne(url).flush(running);
    vi.advanceTimersByTime(1000);
    expect(current.timeUp()).toBe(true);
    http.expectOne(url).flush({ ...running, remainingMs: 0 });
    vi.advanceTimersByTime(2000);
    http.expectNone(url);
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
});
