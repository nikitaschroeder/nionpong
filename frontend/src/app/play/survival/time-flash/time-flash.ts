import { Component, input } from '@angular/core';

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

  protected label(deltaSeconds: number): string {
    return deltaSeconds < 0 ? `−${-deltaSeconds} s` : `+${deltaSeconds} s`;
  }
}
