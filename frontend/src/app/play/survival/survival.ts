import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { chosenPlayer } from '../../shared/chosen-player';
import { CupPyramid } from '../../shared/cup-pyramid/cup-pyramid';
import { CurrentGame } from '../../shared/current-game';
import { GAME_MODE, SURVIVAL_MODE } from '../../shared/game-mode';
import { HitsConnection } from '../../shared/hits-connection';
import { Lobby } from '../../shared/lobby';
import { NewGameForm } from '../../shared/new-game-form/new-game-form';
import { OtherGame } from '../../shared/other-game/other-game';
import { playerParam } from '../../shared/player-param';
import { GameTopbar } from '../game-topbar/game-topbar';
import { LifeClock } from '../life-clock/life-clock';
import { caption, cupRules, MODE_RULES } from '../mode-rules';
import { ModeLobby } from '../mode-lobby/mode-lobby';
import { PlayStage } from '../play-stage/play-stage';
import { RecordCard } from '../record-card/record-card';
import { recordGoal } from '../record-goal';
import { RecordTrack } from '../record-track/record-track';
import { RuleBar } from '../rule-bar/rule-bar';
import { timeFlashes } from '../time-flash/time-flashes';

@Component({
  selector: 'app-survival',
  imports: [
    CupPyramid,
    GameTopbar,
    LifeClock,
    ModeLobby,
    NewGameForm,
    OtherGame,
    PlayStage,
    RecordCard,
    RecordTrack,
    RuleBar,
  ],
  providers: [{ provide: GAME_MODE, useValue: SURVIVAL_MODE }, HitsConnection, CurrentGame, Lobby],
  templateUrl: './survival.html',
  styleUrl: './survival.css',
})
export class Survival {
  protected readonly mode = SURVIVAL_MODE;
  protected readonly title = MODE_RULES[SURVIVAL_MODE].title;
  protected readonly cupRules = cupRules(SURVIVAL_MODE);
  protected readonly current = inject(CurrentGame);
  protected readonly lobby = inject(Lobby);
  protected readonly playerId = chosenPlayer(
    this.lobby.players,
    playerParam(inject(ActivatedRoute)),
  );
  private readonly connection = inject(HitsConnection);
  protected readonly cupHits = this.connection.cupHits;
  protected readonly flash = timeFlashes(this.connection);
  protected readonly caption = computed(() =>
    caption(SURVIVAL_MODE, this.current.game()?.redCup ?? null),
  );
  protected readonly goal = computed(() =>
    recordGoal(
      this.lobby.leaderboard(),
      this.current.game()?.playerId ?? 0,
      this.current.seconds(),
    ),
  );
}
