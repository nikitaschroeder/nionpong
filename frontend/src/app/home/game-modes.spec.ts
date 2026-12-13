import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { API } from '../shared/api';
import { GameModes } from './game-modes';

describe('GameModes', () => {
  function setup() {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), GameModes],
    });
    const gameModes = TestBed.inject(GameModes);
    TestBed.tick();
    const request = TestBed.inject(HttpTestingController).expectOne(`${API}/api/game-modes`);
    return { gameModes, request, settle: () => TestBed.inject(ApplicationRef).whenStable() };
  }

  it('lists the modes of the server', async () => {
    const { gameModes, request, settle } = setup();
    const modes = [{ name: 'Timed', description: 'Quick', image: 'timed.svg' }];
    expect(gameModes.modes()).toEqual([]);

    request.flush(modes);
    await settle();

    expect(gameModes.modes()).toEqual(modes);
    expect(gameModes.failed()).toBe(false);
  });

  it('is empty and failed after an error', async () => {
    const { gameModes, request, settle } = setup();
    request.error(new ProgressEvent('error'));
    await settle();

    expect(gameModes.modes()).toEqual([]);
    expect(gameModes.failed()).toBe(true);
  });
});
