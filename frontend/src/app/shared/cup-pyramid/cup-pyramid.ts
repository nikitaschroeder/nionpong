import { Component, input } from '@angular/core';

@Component({
  selector: 'app-cup-pyramid',
  templateUrl: './cup-pyramid.html',
  styleUrl: './cup-pyramid.css',
  host: { '[class.dim]': 'dim()' },
})
export class CupPyramid {
  readonly cupHits = input.required<Record<number, number>>();
  // The cup of a survival game that costs time, if any.
  readonly redCup = input<number | null>(null);
  // The cup of a last breath game that gives the most time, if any.
  readonly greenCup = input<number | null>(null);
  // Quiet cups, for a mode where no cup is special: only a hit stands out.
  readonly dim = input(false);
  // The cups as they stand on the table.
  protected readonly rows = [[6, 5, 4], [3, 2], [1]];
}
