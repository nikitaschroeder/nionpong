import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { chosenPlayer } from '../../shared/chosen-player';
import { CupPyramid } from '../../shared/cup-pyramid/cup-pyramid';
import { CurrentGame } from '../../shared/current-game';
import { GAME_MODE, SURVIVAL_MODE } from '../../shared/game-mode';
import { GameCard } from '../../shared/game-card/game-card';
import { HitsConnection } from '../../shared/hits-connection';
import { Leaderboard } from '../../shared/leaderboard/leaderboard';
import { Lobby } from '../../shared/lobby';
import { NewGameForm } from '../../shared/new-game-form/new-game-form';
import { OtherGame } from '../../shared/other-game/other-game';
import { playerParam } from '../../shared/player-param';
import { TimeFlash } from '../time-flash/time-flash';
import { timeFlashes } from '../time-flash/time-flashes';

@Component({
  selector: 'app-survival',
  imports: [CupPyramid, GameCard, Leaderboard, NewGameForm, OtherGame, TimeFlash],
  providers: [{ provide: GAME_MODE, useValue: SURVIVAL_MODE }, HitsConnection, CurrentGame, Lobby],
  templateUrl: './survival.html',
  styleUrl: './survival.css',
  host: { class: 'page-container' },
})
export class Survival {
  protected readonly current = inject(CurrentGame);
  protected readonly lobby = inject(Lobby);
  protected readonly playerId = chosenPlayer(
    this.lobby.players,
    playerParam(inject(ActivatedRoute)),
  );
  private readonly connection = inject(HitsConnection);
  protected readonly cupHits = this.connection.cupHits;
  protected readonly flash = timeFlashes(this.connection);
}
