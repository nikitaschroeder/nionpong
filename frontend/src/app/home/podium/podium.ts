import { Component, computed, input } from '@angular/core';
import { LeaderboardEntry } from '../../shared/api';
import { SectionHead } from '../section-head/section-head';

const MIN_BAR_PERCENT = 20;
const MAX_LISTED = 5;

@Component({
  selector: 'app-podium',
  imports: [SectionHead],
  templateUrl: './podium.html',
  styleUrl: './podium.css',
})
export class Podium {
  readonly entries = input.required<LeaderboardEntry[]>();
  readonly failed = input.required<boolean>();

  // Rank order in the DOM; the CSS puts the best in the middle column.
  protected readonly bars = computed(() => {
    const best = this.entries()[0]?.score || 1;
    return this.entries()
      .slice(0, 3)
      .map((entry, index) => {
        const percent = Math.max(MIN_BAR_PERCENT, Math.round((entry.score / best) * 100));
        return { entry, rank: index + 1, percent };
      });
  });
  protected readonly rest = computed(() => this.entries().slice(3, 3 + MAX_LISTED));
}
