import { httpResource } from '@angular/common/http';
import { computed, Injectable } from '@angular/core';
import { LeaderboardEntry } from '../shared/api';

@Injectable()
export class HomeLeaderboard {
  private readonly request = httpResource<LeaderboardEntry[]>(
    () => '/api/leaderboard/minute%20rush',
  );

  // value() throws after a failed request, hence the guard.
  readonly entries = computed(() => (this.request.hasValue() ? this.request.value() : []));
  readonly failed = computed(() => this.request.error() !== undefined);
}
