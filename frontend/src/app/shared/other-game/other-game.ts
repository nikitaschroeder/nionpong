import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { GameState } from '../api';

// Shown instead of the form when the running game belongs to another mode: only one game runs at a time.
@Component({
  selector: 'app-other-game',
  imports: [RouterLink],
  templateUrl: './other-game.html',
  styleUrl: './other-game.css',
})
export class OtherGame {
  readonly running = input.required<GameState>();

  protected readonly route = computed(() => ['/play', this.running().mode.toLowerCase()]);
}
