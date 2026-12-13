import { httpResource } from '@angular/common/http';
import { computed, inject, Injectable } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { PlayerStats } from '../shared/api';
import { playerParam } from '../shared/player-param';
import { PlayerRoster } from './player-roster';

// The player picked with ?player=<id> (the first one by default) and what the server knows of them.
@Injectable()
export class SelectedPlayerStats {
  private readonly roster = inject(PlayerRoster);
  private readonly param = playerParam(inject(ActivatedRoute));

  readonly player = computed(() => {
    const players = this.roster.players();
    return players.find((p) => p.id === this.param()) ?? players[0];
  });
  private readonly request = httpResource<PlayerStats>(() => {
    const id = this.player()?.id;
    return id === undefined ? undefined : `/api/players/${id}/stats`;
  });

  // value() throws after a failed request, hence the guard.
  readonly stats = computed(() => (this.request.hasValue() ? this.request.value() : null));
  readonly failed = computed(() => this.request.error() !== undefined);
}
