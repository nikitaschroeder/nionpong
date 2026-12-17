import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { computed, DestroyRef, inject, Injectable, linkedSignal, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { firstValueFrom, map, merge, shareReplay, startWith, Subject, switchMap } from 'rxjs';
import { GameState } from './api';
import { GAME_MODE, savesItself } from './game-mode';
import { errorMessage } from './error-message';
import { HitsConnection } from './hits-connection';
import { reportError } from './report-error';

@Injectable()
export class CurrentGame {
  private readonly http = inject(HttpClient);
  private readonly hits = inject(HitsConnection);
  private readonly mode = inject(GAME_MODE);
  private readonly refresh$ = new Subject<void>();
  private readonly message = signal('');

  // Every server answer, "no game" included, as a new object so that repeats still count.
  // switchMap drops older answers so a late response cannot overwrite a newer state.
  readonly answer$ = merge(
    this.refresh$,
    // A hit in these modes also sends TimeChanged (or ends the game): one refresh is enough.
    savesItself(this.mode) ? this.hits.timeChanged$ : this.hits.hit$,
    this.hits.connected$,
    this.hits.redCupMoved$,
    this.hits.greenCupMoved$,
    this.hits.gameEnded$,
  ).pipe(
    startWith(undefined),
    switchMap(() =>
      this.http.get<GameState | null>('/api/games/current').pipe(reportError((e) => this.fail(e))),
    ),
    // performance.now() is monotonic; the server's clock is never compared with ours.
    map((game) => ({
      game,
      deadline: performance.now() + (game?.remainingMs ?? 0),
      origin: performance.now() - (game?.elapsedMs ?? 0),
    })),
    shareReplay({ bufferSize: 1, refCount: true }),
  );
  private readonly answer = toSignal(this.answer$);

  // The game of this page: undefined until the server has answered, so the idle form does not
  // flash during a game, and null when nothing or another mode is running.
  readonly game = computed(() => {
    const answer = this.answer();
    return answer && (this.isOwn(answer.game) ? answer.game : null);
  });
  // The running game of another mode.
  readonly other = computed(() => {
    const game = this.answer()?.game;
    return game && !this.isOwn(game) ? game : null;
  });
  readonly idle = computed(() => this.answer()?.game === null);
  readonly remainingMs = linkedSignal({
    source: this.answer,
    computation: (answer) => answer?.game?.remainingMs ?? 0,
  });
  // Counts up between answers, like remainingMs counts down.
  readonly elapsedMs = linkedSignal({
    source: this.answer,
    computation: (answer) => answer?.game?.elapsedMs ?? 0,
  });
  // Whole seconds survived, the score of survival and last breath.
  // shortcut: client estimate, may differ by ~1 s from the saved score; upgrade if records must match exactly.
  readonly seconds = computed(() => Math.floor(this.elapsedMs() / 1000));
  readonly timeUp = computed(() => this.remainingMs() === 0);
  readonly busy = linkedSignal({ source: this.answer, computation: () => false });
  readonly error = this.message.asReadonly();

  constructor() {
    const timer = setInterval(() => this.tick(), 200);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  start(playerId: number | null, minutes: number | null): Promise<void> {
    return this.send('/api/games', { playerId, mode: this.mode, minutes });
  }

  end(gameId: number): Promise<void> {
    return this.send(`/api/games/${gameId}/end`, {
      save: !savesItself(this.mode) && this.timeUp(),
    });
  }

  fail(e: HttpErrorResponse): void {
    this.busy.set(false);
    this.message.set(errorMessage(e));
  }

  private async send(url: string, body: object): Promise<void> {
    this.busy.set(true);
    this.message.set('');
    try {
      await firstValueFrom(this.http.post(url, body));
    } catch (e) {
      this.fail(e as HttpErrorResponse);
    }
    this.refresh$.next();
  }

  private isOwn(game: GameState | null): boolean {
    return game === null || game.mode.toLowerCase() === this.mode;
  }

  private tick(): void {
    if (this.timeUp()) return;
    const { deadline, origin } = this.answer()!;
    const now = performance.now();
    this.remainingMs.set(Math.max(0, deadline - now));
    this.elapsedMs.set(now - origin);
    // Fetch the final count once when the countdown reaches zero.
    if (this.timeUp()) this.refresh$.next();
  }
}
