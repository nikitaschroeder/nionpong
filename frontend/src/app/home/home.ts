import { Component, inject } from '@angular/core';
import { GamePicker } from './game-picker/game-picker';
import { GameModes } from './game-modes';
import { Hero } from './hero/hero';
import { HomeLeaderboard } from './home-leaderboard';
import { Podium } from './podium/podium';
import { RunningGame } from './running-game';
import { ScoreTicker } from './score-ticker/score-ticker';

@Component({
  selector: 'app-home',
  imports: [Hero, ScoreTicker, GamePicker, Podium],
  // Provided here, so all of them are fetched again on every visit.
  providers: [GameModes, RunningGame, HomeLeaderboard],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  protected readonly gameModes = inject(GameModes);
  protected readonly runningGame = inject(RunningGame);
  protected readonly leaderboard = inject(HomeLeaderboard);
}
