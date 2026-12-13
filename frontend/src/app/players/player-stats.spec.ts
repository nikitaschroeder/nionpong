import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { PlayerRoster } from './player-roster';
import { SelectedPlayerStats } from './player-stats';

describe('SelectedPlayerStats', () => {
  async function setup(url: string) {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([{ path: '**', children: [] }]),
        PlayerRoster,
        SelectedPlayerStats,
      ],
    });
    await TestBed.inject(Router).navigateByUrl(url);
    const selected = TestBed.inject(SelectedPlayerStats);
    const http = TestBed.inject(HttpTestingController);
    const settle = () => TestBed.inject(ApplicationRef).whenStable();
    TestBed.tick();
    http.expectOne('/api/players').flush([
      { id: 1, name: 'Ann', games: 0 },
      { id: 2, name: 'Bob', games: 3 },
    ]);
    TestBed.tick();
    return { selected, http, settle };
  }

  it('loads the stats of the first player by default', async () => {
    const { selected, http, settle } = await setup('/players');
    expect(selected.player()!.name).toBe('Ann');
    expect(selected.stats()).toBeNull();

    const stats = { games: 0, lastPlayed: null, bests: [] };
    http.expectOne('/api/players/1/stats').flush(stats);
    await settle();
    expect(selected.stats()).toEqual(stats);
  });

  it('follows ?player= and falls back to the first player for an unknown id', async () => {
    const { selected, http } = await setup('/players?player=2');
    expect(selected.player()!.name).toBe('Bob');
    http.expectOne('/api/players/2/stats');
  });

  it('is empty and failed after an error', async () => {
    const { selected, http, settle } = await setup('/players?player=9');
    expect(selected.player()!.id).toBe(1);
    http.expectOne('/api/players/1/stats').error(new ProgressEvent('error'));
    await settle();
    expect(selected.stats()).toBeNull();
    expect(selected.failed()).toBe(true);
  });
});
