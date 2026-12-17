import { Component, computed, input, output } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { PlayerAvatar } from '../../shared/player-avatar/player-avatar';

// Who plays, and the way out of a running game. Small on purpose.
@Component({
  selector: 'app-game-topbar',
  imports: [MatIcon, PlayerAvatar],
  templateUrl: './game-topbar.html',
  styleUrl: './game-topbar.css',
})
export class GameTopbar {
  readonly playerName = input.required<string>();
  // "Minute Rush", "Survival" or "Last Breath".
  readonly modeLabel = input.required<string>();
  readonly timeUp = input.required<boolean>();
  readonly busy = input.required<boolean>();
  // The game saves itself, so ending it by hand can only discard it.
  readonly discardOnly = input(false);
  readonly ended = output<void>();

  // Only a game that does not save itself has a "time up" to end by hand.
  protected readonly showTimeUp = computed(() => this.timeUp() && !this.discardOnly());

  protected readonly hint = computed(() => {
    if (this.discardOnly()) return 'The game saves itself when the time runs out.';
    return this.timeUp()
      ? 'End game saves the result.'
      : 'Ending before time is up discards the game.';
  });
}
