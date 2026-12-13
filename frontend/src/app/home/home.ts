import { Component, inject } from '@angular/core';
import { GameModeGrid } from './game-mode-grid/game-mode-grid';
import { GameModes } from './game-modes';
import { RunningGame } from './running-game';
import { RunningGameBanner } from './running-game-banner/running-game-banner';
import { WelcomeCard } from './welcome-card/welcome-card';

@Component({
  selector: 'app-home',
  imports: [GameModeGrid, RunningGameBanner, WelcomeCard],
  // Provided here, so both are fetched again on every visit.
  providers: [GameModes, RunningGame],
  templateUrl: './home.html',
  styleUrl: './home.css',
  host: { class: 'page-container' },
})
export class Home {
  protected readonly gameModes = inject(GameModes);
  protected readonly runningGame = inject(RunningGame);
}
