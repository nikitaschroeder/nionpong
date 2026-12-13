import { Component, input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-running-game-banner',
  imports: [MatButtonModule, RouterLink],
  templateUrl: './running-game-banner.html',
  styleUrl: './running-game-banner.css',
})
export class RunningGameBanner {
  readonly running = input.required<boolean>();
}
