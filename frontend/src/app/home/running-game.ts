import { httpResource } from '@angular/common/http';
import { computed, Injectable } from '@angular/core';
import { API, GameState } from '../shared/api';

// Asked once per visit: the home page only links to the game, it does not follow it.
@Injectable()
export class RunningGame {
  private readonly request = httpResource<GameState | null>(() => `${API}/api/games/current`);

  // "No game" is a 204, which arrives as null.
  readonly running = computed(() => this.request.hasValue() && !!this.request.value());
}
