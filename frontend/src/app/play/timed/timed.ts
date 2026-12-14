import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { chosenPlayer } from '../../shared/chosen-player';
import { CupPyramid } from '../../shared/cup-pyramid/cup-pyramid';
import { CurrentGame } from '../../shared/current-game';
import { GAME_MODE, TIMED_MODE } from '../../shared/game-mode';
import { GameCard } from '../../shared/game-card/game-card';
import { HitsConnection } from '../../shared/hits-connection';
import { Leaderboard } from '../../shared/leaderboard/leaderboard';
import { Lobby } from '../../shared/lobby';
import { NewGameForm } from '../../shared/new-game-form/new-game-form';
import { OtherGame } from '../../shared/other-game/other-game';
import { playerParam } from '../../shared/player-param';

@Component({
  selector: 'app-timed',
  imports: [CupPyramid, GameCard, Leaderboard, NewGameForm, OtherGame],
  providers: [{ provide: GAME_MODE, useValue: TIMED_MODE }, HitsConnection, CurrentGame, Lobby],
  templateUrl: './timed.html',
  styleUrl: './timed.css',
  host: { class: 'page-container' },
})
export class Timed {
  protected readonly current = inject(CurrentGame);
  protected readonly lobby = inject(Lobby);
  protected readonly playerId = chosenPlayer(
    this.lobby.players,
    playerParam(inject(ActivatedRoute)),
  );
  protected readonly minutes = signal<number | null>(1);
  protected readonly cupHits = inject(HitsConnection).cupHits;
}
