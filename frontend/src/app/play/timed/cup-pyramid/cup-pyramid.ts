import { Component, input } from '@angular/core';

@Component({
  selector: 'app-cup-pyramid',
  templateUrl: './cup-pyramid.html',
  styleUrl: './cup-pyramid.css',
})
export class CupPyramid {
  readonly cupHits = input.required<Record<number, number>>();
  // The cups as they stand on the table.
  protected readonly rows = [[6, 5, 4], [3, 2], [1]];
}
