import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { HomeLeaderboard } from './home-leaderboard';

describe('HomeLeaderboard', () => {
  function setup() {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), HomeLeaderboard],
    });
    const leaderboard = TestBed.inject(HomeLeaderboard);
    TestBed.tick();
    const request = TestBed.inject(HttpTestingController).expectOne(
      '/api/leaderboard/minute%20rush',
    );
    return { leaderboard, request, settle: () => TestBed.inject(ApplicationRef).whenStable() };
  }

  it('lists the entries of the server', async () => {
    const { leaderboard, request, settle } = setup();
    const entries = [{ playerId: 1, playerName: 'Alex', score: 14 }];
    expect(leaderboard.entries()).toEqual([]);

    request.flush(entries);
    await settle();

    expect(leaderboard.entries()).toEqual(entries);
    expect(leaderboard.failed()).toBe(false);
  });

  it('is empty and failed after an error', async () => {
    const { leaderboard, request, settle } = setup();
    request.error(new ProgressEvent('error'));
    await settle();

    expect(leaderboard.entries()).toEqual([]);
    expect(leaderboard.failed()).toBe(true);
  });
});
