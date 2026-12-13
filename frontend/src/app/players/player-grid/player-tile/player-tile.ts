import { Component, computed, input, output } from '@angular/core';
import { PlayerSummary } from '../../../shared/api';
import { PlayerAvatar } from '../../../shared/player-avatar/player-avatar';
import { gamesLabel } from '../../player-labels';

@Component({
  selector: 'app-player-tile',
  imports: [PlayerAvatar],
  templateUrl: './player-tile.html',
  styleUrl: './player-tile.css',
})
export class PlayerTile {
  readonly player = input.required<PlayerSummary>();
  readonly selected = input.required<boolean>();
  readonly picked = output<void>();

  protected readonly games = computed(() => gamesLabel(this.player().games));
}
