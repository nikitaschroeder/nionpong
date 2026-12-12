import { Component, input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { LeaderboardEntry } from '../../shared/api';

@Component({
  selector: 'app-leaderboard',
  imports: [MatCardModule, MatTableModule],
  templateUrl: './leaderboard.html',
  styleUrl: './leaderboard.css',
})
export class Leaderboard {
  readonly entries = input.required<LeaderboardEntry[]>();
  protected readonly columns = ['rank', 'player', 'hits'];
}
