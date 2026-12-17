import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { chosenPlayer } from '../../shared/chosen-player';
import { CupPyramid } from '../../shared/cup-pyramid/cup-pyramid';
import { CurrentGame } from '../../shared/current-game';
import { formatScore } from '../../shared/format-score';
import { GAME_MODE, LASTBREATH_MODE } from '../../shared/game-mode';
import { HitsConnection } from '../../shared/hits-connection';
import { Lobby } from '../../shared/lobby';
import { NewGameForm } from '../../shared/new-game-form/new-game-form';
import { OtherGame } from '../../shared/other-game/other-game';
import { playerParam } from '../../shared/player-param';
import { GameTopbar } from '../game-topbar/game-topbar';
import { LifeClock } from '../life-clock/life-clock';
import { caption, MODE_RULES, signedSeconds } from '../mode-rules';
import { ModeLobby } from '../mode-lobby/mode-lobby';
import { PlayStage } from '../play-stage/play-stage';
import { RecordCard } from '../record-card/record-card';
import { recordGoal, RecordGoal } from '../record-goal';
import { RuleBar } from '../rule-bar/rule-bar';
import { ScoreStat } from '../score-stat/score-stat';
import { timeFlashes } from '../time-flash/time-flashes';

@Component({
  selector: 'app-last-breath',
  imports: [
    CupPyramid,
    GameTopbar,
    LifeClock,
    ModeLobby,
    NewGameForm,
    OtherGame,
    PlayStage,
    RecordCard,
    RuleBar,
    ScoreStat,
  ],
  providers: [
    { provide: GAME_MODE, useValue: LASTBREATH_MODE },
    HitsConnection,
    CurrentGame,
    Lobby,
  ],
  templateUrl: './last-breath.html',
  styleUrl: './last-breath.css',
})
export class LastBreath {
  protected readonly mode = LASTBREATH_MODE;
  protected readonly title = MODE_RULES[LASTBREATH_MODE].title;
  protected readonly anyCup = signedSeconds(MODE_RULES[LASTBREATH_MODE].anyCupSeconds!);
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
    caption(LASTBREATH_MODE, this.current.game()?.greenCup ?? null),
  );
  protected readonly survived = computed(() => formatScore(this.current.seconds(), 'seconds'));
  private readonly goal = computed(() =>
    recordGoal(
      this.lobby.leaderboard(),
      this.current.game()?.playerId ?? 0,
      this.current.seconds(),
    ),
  );
  protected readonly recordLabel = computed(() => recordLabel(this.goal()));
  protected readonly recordValue = computed(() => {
    const goal = this.goal();
    return goal.kind === 'none' ? 'None yet' : formatScore(goal.record, 'seconds');
  });
}

function recordLabel(goal: RecordGoal): string {
  switch (goal.kind) {
    case 'none':
      return 'Record';
    case 'own':
      return 'Your record';
    case 'beaten':
      return 'New record!';
    case 'chase':
      return `Record, ${goal.holder}`;
  }
}
