import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, mergeMap, Observable } from 'rxjs';
import { LeaderboardEntry } from './api';
import { GAME_MODE } from './game-mode';
import { PlayerApi } from './player-api';
import { reportError } from './report-error';
import { CurrentGame } from './current-game';

// What the page shows between games.
@Injectable()
export class Lobby {
  private readonly current = inject(CurrentGame);
  private readonly idle$ = this.current.answer$.pipe(filter(({ game }) => game === null));

  readonly players = this.refetched(inject(PlayerApi).list(), this.idle$);
  // Also fetched when the page opens during a game: the record is shown while it runs.
  readonly leaderboard = this.refetched(
    inject(HttpClient).get<LeaderboardEntry[]>(`/api/leaderboard/${inject(GAME_MODE)}`),
    this.current.answer$.pipe(filter(({ game }, i) => i === 0 || game === null)),
  );

  // A failed fetch is reported and the previous list stays.
  private refetched<T>(request: Observable<T[]>, trigger$: Observable<unknown>) {
    const fetch$ = request.pipe(reportError((e) => this.current.fail(e)));
    return toSignal(trigger$.pipe(mergeMap(() => fetch$)), { initialValue: [] as T[] });
  }
}
