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

  readonly players = this.refetchedWhenIdle(inject(PlayerApi).list());
  readonly leaderboard = this.refetchedWhenIdle(
    inject(HttpClient).get<LeaderboardEntry[]>(`/api/leaderboard/${inject(GAME_MODE)}`),
  );

  // A failed fetch is reported and the previous list stays.
  private refetchedWhenIdle<T>(request: Observable<T[]>) {
    const fetch$ = request.pipe(reportError((e) => this.current.fail(e)));
    return toSignal(this.idle$.pipe(mergeMap(() => fetch$)), { initialValue: [] as T[] });
  }
}
