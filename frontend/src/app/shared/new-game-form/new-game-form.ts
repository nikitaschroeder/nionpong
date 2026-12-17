import { Component, computed, input, model, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatSelectModule } from '@angular/material/select';
import { Player } from '../api';
import { PlayerAvatar } from '../player-avatar/player-avatar';

// One row: who plays, and start.
@Component({
  selector: 'app-new-game-form',
  imports: [FormsModule, MatSelectModule, PlayerAvatar],
  templateUrl: './new-game-form.html',
  styleUrl: './new-game-form.css',
})
export class NewGameForm {
  readonly players = input.required<Player[]>();
  readonly busy = input.required<boolean>();
  readonly playerId = model.required<number | null>();
  readonly minutes = model<number | null>(null);
  // Timed games have a length, survival and last breath games do not.
  readonly withMinutes = input(true);
  readonly started = output<void>();

  protected readonly chosen = computed(
    () => this.players().find((p) => p.id === this.playerId()) ?? null,
  );

  protected readonly canStart = computed(() => {
    const minutes = this.minutes();
    if (this.playerId() === null) return false;
    return !this.withMinutes() || (minutes !== null && Number.isInteger(minutes) && minutes >= 1);
  });
}
