import { Component, input } from '@angular/core';

@Component({
  selector: 'app-hit-count',
  templateUrl: './hit-count.html',
  styleUrl: './hit-count.css',
})
export class HitCount {
  readonly hits = input.required<number>();
}
