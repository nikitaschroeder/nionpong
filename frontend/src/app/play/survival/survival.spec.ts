import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { HubConnection } from '@microsoft/signalr';
import { provideRouter } from '@angular/router';
import { MockInstance, vi } from 'vitest';
import { Survival } from './survival';

const running = {
  id: 7,
  playerId: 1,
  playerName: 'Bob',
  mode: 'Survival',
  minutes: null,
  remainingMs: 25_000,
  hits: 0,
  redCup: 3,
  greenCup: null,
  elapsedMs: 4_000,
};

let http: HttpTestingController;
let on: MockInstance<HubConnection['on']>;

beforeEach(() => {
  on = vi.spyOn(HubConnection.prototype, 'on');
  vi.spyOn(HubConnection.prototype, 'start').mockReturnValue(new Promise<void>(() => {}));
  TestBed.configureTestingModule({
    providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
  });
  http = TestBed.inject(HttpTestingController);
});

afterEach(() => vi.restoreAllMocks());

function setup(game: object | null) {
  const fixture = TestBed.createComponent(Survival);
  http.expectOne('/api/games/current').flush(game);
  fixture.detectChanges();
  const page = fixture.nativeElement as HTMLElement;
  const emit = async (event: string, payload: object) => {
    on.mock.calls.find(([name]) => name === event)![1](payload);
    fixture.detectChanges();
  };
  return { page, emit, fixture };
}

describe('Survival', () => {
  it('shows the idle form without a length and the record card', () => {
    const { page } = setup(null);
    http.expectOne('/api/players').flush([{ id: 1, name: 'Ann' }]);
    http.expectOne('/api/leaderboard/survival').flush([]);

    expect(page.querySelector('app-new-game-form')).not.toBeNull();
    expect(page.querySelector('input[name=minutes]')).toBeNull();
    expect(page.querySelector('app-record-card')).not.toBeNull();
    expect(page.querySelector('app-rule-bar')!.textContent).toContain('30 s');
  });

  it('shows the clock, the red cup with its caption and the time flash', () => {
    const { page, emit } = setup(running);
    expect(page.querySelector('app-life-clock .clock')!.textContent).toContain('0:25');
    expect(page.querySelector('.cup.red')!.textContent).toBe('3');
    expect(page.querySelector('.caption')!.textContent).toBe('Avoid cup 2.'.replace('2', '3'));
    expect(page.querySelector('app-record-track')!.textContent).toContain('0:04 now');

    emit('TimeChanged', { deltaSeconds: -5 });
    expect(page.querySelector('app-time-flash')!.textContent).toContain('−5 s');
    http.match('/api/games/current');
  });

  it('only discards when ended', () => {
    const { page } = setup(running);
    page.querySelector<HTMLButtonElement>('app-game-topbar button')!.click();
    expect(http.expectOne('/api/games/7/end').request.body).toEqual({ save: false });
  });

  it('keeps the same pyramid when a game starts', () => {
    const { page, emit, fixture } = setup(null);
    http.expectOne('/api/players').flush([]);
    http.expectOne('/api/leaderboard/survival').flush([]);
    const pyramid = page.querySelector('app-cup-pyramid')!;

    emit('RedCupMoved', {});
    http.expectOne('/api/games/current').flush(running);
    fixture.detectChanges();
    expect(page.querySelector('app-life-clock')).not.toBeNull();
    expect(page.querySelector('app-cup-pyramid')).toBe(pyramid);
  });

  it('links to the running Minute Rush game instead of the form', () => {
    const { page } = setup({ ...running, mode: 'Minute Rush', minutes: 1, redCup: null });
    expect(page.querySelector('app-other-game a')!.getAttribute('href')).toBe(
      '/play/minute%20rush',
    );
    expect(page.querySelector('app-new-game-form')).toBeNull();
  });
});
