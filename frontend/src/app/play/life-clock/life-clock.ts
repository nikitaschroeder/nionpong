import { Component, computed, input } from '@angular/core';
import { clockText } from '../clock-text';
import { Rule } from '../mode-rules';
import { TimeFlash, TimeFlashEvent } from '../time-flash/time-flash';

// The clock of survival and last breath: time left is life.
@Component({
  selector: 'app-life-clock',
  imports: [TimeFlash],
  templateUrl: './life-clock.html',
  styleUrl: './life-clock.css',
})
export class LifeClock {
  readonly remainingMs = input.required<number>();
  readonly flash = input<TimeFlashEvent | null>(null);
  // What a cup does to the clock, written under it.
  readonly rules = input<Rule[]>([]);

  protected readonly clock = computed(() => clockText(this.remainingMs()));
}
