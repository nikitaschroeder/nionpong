import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { API } from '../shared/api';
import { RunningGame } from './running-game';

describe('RunningGame', () => {
  function setup() {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), RunningGame],
    });
    const game = TestBed.inject(RunningGame);
    TestBed.tick();
    const request = TestBed.inject(HttpTestingController).expectOne(`${API}/api/games/current`);
    return { game, request, settle: () => TestBed.inject(ApplicationRef).whenStable() };
  }

  it.each([
    [{ id: 7 }, true],
    [null, false],
  ])('answers %o with %s', async (answer, running) => {
    const { game, request, settle } = setup();
    request.flush(answer);
    await settle();
    expect(game.running()).toBe(running);
  });

  it('is not running when the server cannot be reached', async () => {
    const { game, request, settle } = setup();
    request.error(new ProgressEvent('error'));
    await settle();
    expect(game.running()).toBe(false);
  });
});
