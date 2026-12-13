import { httpResource } from '@angular/common/http';
import { computed, Injectable } from '@angular/core';
import { API, GameMode } from '../shared/api';

@Injectable()
export class GameModes {
  private readonly request = httpResource<GameMode[]>(() => `${API}/api/game-modes`);

  // value() throws after a failed request, hence the guard.
  readonly modes = computed(() => (this.request.hasValue() ? this.request.value() : []));
  readonly failed = computed(() => this.request.error() !== undefined);
}
