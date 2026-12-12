import { Component, computed, input, output } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { GameState } from '../../shared/api';
import { HitCount } from '../../shared/hit-count/hit-count';

@Component({
  selector: 'app-game-card',
  imports: [HitCount, MatButton, MatCardModule],
  templateUrl: './game-card.html',
  styleUrl: './game-card.css',
})
export class GameCard {
  readonly game = input.required<GameState>();
  readonly remainingMs = input.required<number>();
  readonly timeUp = input.required<boolean>();
  readonly busy = input.required<boolean>();
  readonly ended = output<void>();

  protected readonly clock = computed(() => {
    const s = Math.ceil(this.remainingMs() / 1000);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  });
}
