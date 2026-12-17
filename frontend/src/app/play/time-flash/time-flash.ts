import { Component, input } from '@angular/core';
import { signedSeconds } from '../mode-rules';

export interface TimeFlashEvent {
  id: number;
  deltaSeconds: number;
}

// "+3 s" or "−5 s" for a moment after a hit.
@Component({
  selector: 'app-time-flash',
  templateUrl: './time-flash.html',
  styleUrl: './time-flash.css',
})
export class TimeFlash {
  readonly latest = input<TimeFlashEvent | null>(null);

  protected readonly signedSeconds = signedSeconds;
}
