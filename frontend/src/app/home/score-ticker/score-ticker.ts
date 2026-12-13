import { Component, computed, input } from '@angular/core';
import { LeaderboardEntry } from '../../shared/api';
import { CupIcon } from '../../shared/cup-icon/cup-icon';

const MAX_ENTRIES = 10;
// One copy of the loop must be wider than the screen, so short lists are repeated.
const MIN_ITEMS = 8;

@Component({
  selector: 'app-score-ticker',
  imports: [CupIcon],
  templateUrl: './score-ticker.html',
  styleUrl: './score-ticker.css',
})
export class ScoreTicker {
  readonly entries = input.required<LeaderboardEntry[]>();
  private readonly unique = computed(() => this.entries().slice(0, MAX_ENTRIES));
  // Repeats beyond the unique entries only fill the loop, so they are decoys.
  protected readonly items = computed(() => {
    const unique = this.unique();
    if (unique.length === 0) return [];
    const count = Math.max(unique.length, MIN_ITEMS);
    return Array.from({ length: count }, (_, i) => ({
      entry: unique[i % unique.length],
      decoy: i >= unique.length,
    }));
  });
  // The second copy only fills the loop: hidden from assistive technology.
  protected readonly copies = [false, true];
}
