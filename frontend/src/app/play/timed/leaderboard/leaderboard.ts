import { Component, input } from '@angular/core';
import { LeaderboardEntry } from '../../../shared/api';
import { PlayerAvatar } from '../../../shared/player-avatar/player-avatar';

@Component({
  selector: 'app-leaderboard',
  imports: [PlayerAvatar],
  templateUrl: './leaderboard.html',
  styleUrl: './leaderboard.css',
})
export class Leaderboard {
  readonly entries = input.required<LeaderboardEntry[]>();
}
