import { Component, computed, input, model, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { Player } from '../api';

@Component({
  selector: 'app-new-game-form',
  imports: [FormsModule, MatButton, MatInputModule, MatSelectModule],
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

  protected readonly canStart = computed(() => {
    const minutes = this.minutes();
    if (this.playerId() === null) return false;
    return !this.withMinutes() || (minutes !== null && Number.isInteger(minutes) && minutes >= 1);
  });
}
