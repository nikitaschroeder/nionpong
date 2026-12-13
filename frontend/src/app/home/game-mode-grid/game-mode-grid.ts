import { Component, input } from '@angular/core';
import { GameMode } from '../../shared/api';
import { GameModeCard } from '../game-mode-card/game-mode-card';

@Component({
  selector: 'app-game-mode-grid',
  imports: [GameModeCard],
  templateUrl: './game-mode-grid.html',
  styleUrl: './game-mode-grid.css',
})
export class GameModeGrid {
  readonly modes = input.required<GameMode[]>();
}
