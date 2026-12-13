import { Component, input } from '@angular/core';

// Colours come from --head-title and --head-text, set by the section around it.
@Component({
  selector: 'app-section-head',
  templateUrl: './section-head.html',
  styleUrl: './section-head.css',
})
export class SectionHead {
  readonly title = input.required<string>();
  readonly text = input.required<string>();
}
