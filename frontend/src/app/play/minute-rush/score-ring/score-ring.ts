import { Component, computed, input } from '@angular/core';
import { clockText } from '../../clock-text';

const CIRCUMFERENCE = 2 * Math.PI * 46;

// The hits of a Minute Rush game, big, with the time left draining around them.
@Component({
  selector: 'app-score-ring',
  templateUrl: './score-ring.html',
  styleUrl: './score-ring.css',
})
export class ScoreRing {
  readonly hits = input.required<number>();
  readonly remainingMs = input.required<number>();
  readonly totalMs = input.required<number>();
  readonly timeUp = input.required<boolean>();

  protected readonly circumference = CIRCUMFERENCE;

  // How much of the ring is gone.
  protected readonly offset = computed(() => {
    const left = Math.min(1, this.remainingMs() / this.totalMs());
    return CIRCUMFERENCE * (1 - left);
  });

  protected readonly clock = computed(() => clockText(this.remainingMs()));
}
