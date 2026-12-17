import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { HubConnection } from '@microsoft/signalr';
import { vi } from 'vitest';
import { GAME_MODE } from './game-mode';
import { HitsConnection } from './hits-connection';
import { CurrentGame } from './current-game';
import { Lobby } from './lobby';

describe('Lobby', () => {
  afterEach(() => vi.restoreAllMocks());

  function setup() {
    const on = vi.spyOn(HubConnection.prototype, 'on');
    vi.spyOn(HubConnection.prototype, 'start').mockReturnValue(new Promise<void>(() => {}));
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: GAME_MODE, useValue: 'survival' },
        HitsConnection,
        CurrentGame,
        Lobby,
      ],
    });
    const http = TestBed.inject(HttpTestingController);
    return {
      on,
      http,
      lobby: TestBed.inject(Lobby),
      current: TestBed.inject(CurrentGame),
      idle: () => http.expectOne('/api/games/current').flush(null),
      players: () => http.expectOne('/api/players'),
      leaderboard: () => http.expectOne('/api/leaderboard/survival'),
    };
  }

  it('fetches the leaderboard once when opened mid-game and again when the game ends', () => {
    const { on, http, lobby, leaderboard } = setup();
    http.expectOne('/api/games/current').flush({ id: 7, mode: 'Survival' });
    http.expectNone('/api/players');
    leaderboard().flush([{ playerId: 1, playerName: 'Ann', score: 2 }]);
    expect(lobby.leaderboard()).toHaveLength(1);

    // A hit during the game does not refetch it.
    on.mock.calls.find(([name]) => name === 'TimeChanged')![1]({ deltaSeconds: 3 });
    http.expectOne('/api/games/current').flush({ id: 7, mode: 'Survival' });
    http.expectNone('/api/leaderboard/survival');

    on.mock.calls.find(([name]) => name === 'GameEnded')![1]();
    http.expectOne('/api/games/current').flush(null);
    leaderboard().flush([]);
    http.expectOne('/api/players').flush([]);
  });

  it('refetches on every idle answer and keeps the old list when a fetch fails', () => {
    const { on, lobby, current, idle, players, leaderboard } = setup();

    idle();
    players().flush([{ id: 1, name: 'Ann' }]);
    leaderboard().flush([]);

    on.mock.calls.find(([name]) => name === 'GameEnded')![1]();
    idle();
    players().flush({ error: 'Nope' }, { status: 500, statusText: '' });
    leaderboard().flush([{ playerId: 1, playerName: 'Ann', score: 2 }]);

    expect(lobby.players()).toEqual([{ id: 1, name: 'Ann' }]);
    expect(lobby.leaderboard()).toEqual([{ playerId: 1, playerName: 'Ann', score: 2 }]);
    expect(current.error()).toBe('Nope');
  });
});
