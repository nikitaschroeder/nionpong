import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { HubConnection } from '@microsoft/signalr';
import { provideRouter } from '@angular/router';
import { MockInstance, vi } from 'vitest';
import { LastBreath } from './last-breath';

const running = {
  id: 7,
  playerId: 1,
  playerName: 'Bob',
  mode: 'Last Breath',
  minutes: null,
  remainingMs: 45_000,
  hits: 0,
  redCup: null,
  greenCup: 3,
  elapsedMs: 75_000,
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
  const fixture = TestBed.createComponent(LastBreath);
  http.expectOne('/api/games/current').flush(game);
  fixture.detectChanges();
  const page = fixture.nativeElement as HTMLElement;
  const emit = async (event: string, payload: object) => {
    on.mock.calls.find(([name]) => name === event)![1](payload);
    fixture.detectChanges();
  };
  return { page, emit };
}

describe('LastBreath', () => {
  it('shows the idle form without a length and the record card', () => {
    const { page } = setup(null);
    http.expectOne('/api/players').flush([{ id: 1, name: 'Ann' }]);
    http.expectOne('/api/leaderboard/last breath').flush([]);

    expect(page.querySelector('app-new-game-form')).not.toBeNull();
    expect(page.querySelector('input[name=minutes]')).toBeNull();
    expect(page.querySelector('app-record-card')).not.toBeNull();
    expect(page.querySelector('app-rule-bar')!.textContent).toContain('60 s');
  });

  it('shows the clock, the survived time, the green cup with its caption and the time flash', () => {
    const { page, emit } = setup(running);
    expect(page.querySelector('app-life-clock .clock')!.textContent).toContain('0:45');
    expect(page.querySelector('.score-col')!.textContent).toContain('1:15');
    expect(page.querySelector('.cup.green')!.textContent).toBe('3');
    expect(page.querySelector('.caption')!.textContent).toBe('Hit cup 3 for +5 s.');
    expect(page.querySelector('.cup.red')).toBeNull();

    emit('TimeChanged', { deltaSeconds: 5 });
    expect(page.querySelector('app-time-flash')!.textContent).toContain('+5 s');
    http.match('/api/games/current');
  });

  it('shows no record yet on an empty leaderboard', () => {
    const { page } = setup(running);
    http.expectOne('/api/leaderboard/last breath').flush([]);
    expect(page.querySelector('.score-col')!.textContent).toContain('None yet');
  });

  it('only discards when ended', () => {
    const { page } = setup(running);
    page.querySelector<HTMLButtonElement>('app-game-topbar button')!.click();
    expect(http.expectOne('/api/games/7/end').request.body).toEqual({ save: false });
  });

  it('links to the running Minute Rush game instead of the form', () => {
    const { page } = setup({ ...running, mode: 'Minute Rush', minutes: 1, greenCup: null });
    expect(page.querySelector('app-other-game a')!.getAttribute('href')).toBe(
      '/play/minute%20rush',
    );
    expect(page.querySelector('app-new-game-form')).toBeNull();
  });
});
