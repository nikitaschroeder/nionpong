import { Component, input } from '@angular/core';

// A small label over a big number.
@Component({
  selector: 'app-score-stat',
  templateUrl: './score-stat.html',
  styleUrl: './score-stat.css',
})
export class ScoreStat {
  readonly label = input.required<string>();
  readonly value = input.required<string>();
  readonly small = input(false);
}
