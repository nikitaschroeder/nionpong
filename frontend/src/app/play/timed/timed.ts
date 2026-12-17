import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { chosenPlayer } from '../../shared/chosen-player';
import { CupPyramid } from '../../shared/cup-pyramid/cup-pyramid';
import { CurrentGame } from '../../shared/current-game';
import { GAME_MODE, TIMED_MODE } from '../../shared/game-mode';
import { HitsConnection } from '../../shared/hits-connection';
import { Lobby } from '../../shared/lobby';
import { NewGameForm } from '../../shared/new-game-form/new-game-form';
import { OtherGame } from '../../shared/other-game/other-game';
import { playerParam } from '../../shared/player-param';
import { GameTopbar } from '../game-topbar/game-topbar';
import { caption, MODE_RULES } from '../mode-rules';
import { ModeLobby } from '../mode-lobby/mode-lobby';
import { PlayStage } from '../play-stage/play-stage';
import { RecordCard } from '../record-card/record-card';
import { recordGoal } from '../record-goal';
import { RecordTrack } from '../record-track/record-track';
import { RuleBar } from '../rule-bar/rule-bar';
import { ScoreRing } from './score-ring/score-ring';

@Component({
  selector: 'app-timed',
  imports: [
    CupPyramid,
    GameTopbar,
    ModeLobby,
    NewGameForm,
    OtherGame,
    PlayStage,
    RecordCard,
    RecordTrack,
    RuleBar,
    ScoreRing,
  ],
  providers: [{ provide: GAME_MODE, useValue: TIMED_MODE }, HitsConnection, CurrentGame, Lobby],
  templateUrl: './timed.html',
  styleUrl: './timed.css',
})
export class Timed {
  protected readonly mode = TIMED_MODE;
  protected readonly title = MODE_RULES[TIMED_MODE].title;
  protected readonly caption = caption(TIMED_MODE, null);
  protected readonly current = inject(CurrentGame);
  protected readonly lobby = inject(Lobby);
  protected readonly playerId = chosenPlayer(
    this.lobby.players,
    playerParam(inject(ActivatedRoute)),
  );
  protected readonly minutes = signal<number | null>(1);
  protected readonly cupHits = inject(HitsConnection).cupHits;
  protected readonly goal = computed(() => {
    const game = this.current.game();
    return recordGoal(this.lobby.leaderboard(), game?.playerId ?? 0, game?.hits ?? 0);
  });
}
