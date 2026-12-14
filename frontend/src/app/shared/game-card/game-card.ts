import { Component, computed, input, output } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { GameState } from '../api';
import { HitCount } from '../hit-count/hit-count';
import { PlayerAvatar } from '../player-avatar/player-avatar';

@Component({
  selector: 'app-game-card',
  imports: [HitCount, MatButton, MatIcon, PlayerAvatar],
  templateUrl: './game-card.html',
  styleUrl: './game-card.css',
})
export class GameCard {
  readonly game = input.required<GameState>();
  readonly remainingMs = input.required<number>();
  readonly timeUp = input.required<boolean>();
  readonly busy = input.required<boolean>();
  // Length of the game; null for a game without a fixed length, which then has no progress bar.
  readonly totalMs = input.required<number | null>();
  // The game saves itself, so ending it by hand can only discard it.
  readonly discardOnly = input(false);
  readonly ended = output<void>();

  protected readonly showTimeUp = computed(() => this.timeUp() && !this.discardOnly());

  // Share of the game that is left, in percent.
  protected readonly progress = computed(() => {
    const total = this.totalMs();
    return total === null ? null : Math.min(100, (this.remainingMs() / total) * 100);
  });

  protected readonly clock = computed(() => {
    const s = Math.ceil(this.remainingMs() / 1000);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  });
}
