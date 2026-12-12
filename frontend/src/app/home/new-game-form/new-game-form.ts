import { Component, computed, input, model, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { Player } from '../../shared/api';

@Component({
  selector: 'app-new-game-form',
  imports: [FormsModule, MatButton, MatCardModule, MatInputModule, MatSelectModule],
  templateUrl: './new-game-form.html',
  styleUrl: './new-game-form.css',
})
export class NewGameForm {
  readonly players = input.required<Player[]>();
  readonly busy = input.required<boolean>();
  readonly playerId = model.required<number | null>();
  readonly minutes = model.required<number | null>();
  readonly started = output<void>();

  protected readonly canStart = computed(() => {
    const minutes = this.minutes();
    return (
      this.playerId() !== null && minutes !== null && Number.isInteger(minutes) && minutes >= 1
    );
  });
}
