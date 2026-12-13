import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { GameMode } from '../../shared/api';

@Component({
  selector: 'app-game-mode-card',
  imports: [RouterLink],
  templateUrl: './game-mode-card.html',
  styleUrl: './game-mode-card.css',
})
export class GameModeCard {
  readonly mode = input.required<GameMode>();
}
