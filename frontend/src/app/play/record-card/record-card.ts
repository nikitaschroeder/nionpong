import { Component, computed, input } from '@angular/core';
import { LeaderboardEntry } from '../../shared/api';
import { formatScore } from '../../shared/format-score';
import { PlayerAvatar } from '../../shared/player-avatar/player-avatar';

// The record to beat, and the next best places behind it.
@Component({
  selector: 'app-record-card',
  imports: [PlayerAvatar],
  templateUrl: './record-card.html',
  styleUrl: './record-card.css',
})
export class RecordCard {
  // Best first, as the server sends them.
  readonly entries = input.required<LeaderboardEntry[]>();
  readonly unit = input.required<'hits' | 'seconds'>();

  protected readonly holder = computed(() => this.entries()[0] ?? null);
  protected readonly others = computed(() => this.entries().slice(1, 4));

  protected format(entry: LeaderboardEntry): string {
    return formatScore(entry.score, this.unit());
  }
}
