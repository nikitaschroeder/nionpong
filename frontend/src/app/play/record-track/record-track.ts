import { Component, computed, input } from '@angular/core';
import { formatScore } from '../../shared/format-score';
import { RecordGoal } from '../record-goal';

// The race against the record: a line of text, and a bar from 0 to the record.
@Component({
  selector: 'app-record-track',
  templateUrl: './record-track.html',
  styleUrl: './record-track.css',
})
export class RecordTrack {
  readonly current = input.required<number>();
  readonly goal = input.required<RecordGoal>();
  readonly unit = input.required<'hits' | 'seconds'>();

  protected readonly record = computed(() => {
    const goal = this.goal();
    return goal.kind === 'none' ? null : goal.record;
  });

  // Share of the way to the record, in percent.
  protected readonly progress = computed(() => {
    const record = this.record();
    return record === null || record === 0 ? 0 : Math.min(100, (this.current() / record) * 100);
  });

  protected format(value: number): string {
    return formatScore(value, this.unit());
  }

  // "14 more" for hits, "14 s more" for seconds.
  protected more(toBeat: number): string {
    return this.unit() === 'hits' ? `${toBeat} more` : `${toBeat} s more`;
  }
}
