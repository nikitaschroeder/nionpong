import { Component, computed, input } from '@angular/core';
import { LeaderboardEntry } from '../api';
import { formatScore } from '../format-score';
import { PlayerAvatar } from '../player-avatar/player-avatar';

@Component({
  selector: 'app-leaderboard',
  imports: [PlayerAvatar],
  templateUrl: './leaderboard.html',
  styleUrl: './leaderboard.css',
})
export class Leaderboard {
  readonly entries = input.required<LeaderboardEntry[]>();
  readonly unit = input<'hits' | 'seconds'>('hits');

  protected readonly heading = computed(() => (this.unit() === 'hits' ? 'Hits' : 'Time'));

  protected format(entry: LeaderboardEntry): string {
    return formatScore(entry.score, this.unit());
  }
}
