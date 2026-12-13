import { Component, computed, input, output } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { GameState } from '../../../shared/api';
import { HitCount } from '../../../shared/hit-count/hit-count';
import { PlayerAvatar } from '../../../shared/player-avatar/player-avatar';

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
  readonly ended = output<void>();

  // Share of the game that is left, in percent.
  protected readonly progress = computed(() =>
    Math.min(100, (this.remainingMs() / (this.game().minutes * 60_000)) * 100),
  );

  protected readonly clock = computed(() => {
    const s = Math.ceil(this.remainingMs() / 1000);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  });
}
