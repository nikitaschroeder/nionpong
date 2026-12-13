import { Component, input, model, output } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { PlayerSummary } from '../../shared/api';
import { NewPlayerForm } from '../new-player-form/new-player-form';
import { PlayerTile } from './player-tile/player-tile';

@Component({
  selector: 'app-player-grid',
  imports: [MatIcon, NewPlayerForm, PlayerTile],
  templateUrl: './player-grid.html',
  styleUrl: './player-grid.css',
})
export class PlayerGrid {
  readonly players = input.required<PlayerSummary[]>();
  readonly selectedId = input<number>();
  readonly newName = model.required<string>();
  readonly picked = output<number>();
  readonly added = output<string>();
}
