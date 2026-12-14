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

  it('refetches on every idle answer and keeps the old list when a fetch fails', () => {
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
    const lobby = TestBed.inject(Lobby);
    const current = TestBed.inject(CurrentGame);
    const http = TestBed.inject(HttpTestingController);
    const idle = () => http.expectOne('/api/games/current').flush(null);
    const players = () => http.expectOne('/api/players');
    const leaderboard = () => http.expectOne('/api/leaderboard/survival');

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
