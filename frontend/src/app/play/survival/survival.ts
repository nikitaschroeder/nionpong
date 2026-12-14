import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { scan } from 'rxjs';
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
import { TimeFlash } from './time-flash/time-flash';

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
  // A new object per event, so that two equal changes in a row still flash twice.
  protected readonly flash = toSignal(
    this.connection.timeChanged$.pipe(
      scan(
        (last, change) => ({ id: (last?.id ?? 0) + 1, deltaSeconds: change.deltaSeconds }),
        null as { id: number; deltaSeconds: number } | null,
      ),
    ),
    { initialValue: null },
  );
}
