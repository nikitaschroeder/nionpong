import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { computed, DestroyRef, inject, Injectable, linkedSignal, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { firstValueFrom, map, merge, shareReplay, startWith, Subject, switchMap } from 'rxjs';
import { API, GameState } from '../../shared/api';
import { errorMessage } from '../../shared/error-message';
import { HitsConnection } from '../../shared/hits-connection';
import { reportError } from '../../shared/report-error';

@Injectable()
export class CurrentGame {
  private readonly http = inject(HttpClient);
  private readonly hits = inject(HitsConnection);
  private readonly refresh$ = new Subject<void>();
  private readonly message = signal('');

  // Every server answer, "no game" included, as a new object so that repeats still count.
  // switchMap drops older answers so a late response cannot overwrite a newer state.
  readonly answer$ = merge(this.refresh$, this.hits.hit$, this.hits.connected$).pipe(
    startWith(undefined),
    switchMap(() =>
      this.http
        .get<GameState | null>(`${API}/api/games/current`)
        .pipe(reportError((e) => this.fail(e))),
    ),
    // performance.now() is monotonic; the server's clock is never compared with ours.
    map((game) => ({ game, deadline: performance.now() + (game?.remainingMs ?? 0) })),
    shareReplay({ bufferSize: 1, refCount: true }),
  );
  private readonly answer = toSignal(this.answer$);

  // undefined until the server has answered, so the idle form does not flash during a game.
  readonly game = computed(() => this.answer()?.game);
  readonly remainingMs = linkedSignal({
    source: this.answer,
    computation: (answer) => answer?.game?.remainingMs ?? 0,
  });
  readonly timeUp = computed(() => this.remainingMs() === 0);
  readonly busy = linkedSignal({ source: this.answer, computation: () => false });
  readonly error = this.message.asReadonly();

  constructor() {
    const timer = setInterval(() => this.tick(), 200);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  start(playerId: number | null, minutes: number | null): Promise<void> {
    return this.send(`${API}/api/games`, { playerId, minutes });
  }

  end(gameId: number): Promise<void> {
    return this.send(`${API}/api/games/${gameId}/end`, { save: this.timeUp() });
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

  private tick(): void {
    if (this.timeUp()) return;
    this.remainingMs.set(Math.max(0, this.answer()!.deadline - performance.now()));
    // Fetch the final count once when the countdown reaches zero.
    if (this.timeUp()) this.refresh$.next();
  }
}
