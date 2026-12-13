import { Component, inject, linkedSignal, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { scan } from 'rxjs';
import { HitsConnection } from '../../shared/hits-connection';
import { playerParam } from '../../shared/player-param';
import { CupPyramid } from './cup-pyramid/cup-pyramid';
import { CurrentGame } from './current-game';
import { GameCard } from './game-card/game-card';
import { Leaderboard } from './leaderboard/leaderboard';
import { Lobby } from './lobby';
import { NewGameForm } from './new-game-form/new-game-form';

@Component({
  selector: 'app-timed',
  imports: [CupPyramid, GameCard, Leaderboard, NewGameForm],
  providers: [HitsConnection, CurrentGame, Lobby],
  templateUrl: './timed.html',
  styleUrl: './timed.css',
  host: { class: 'page-container' },
})
export class Timed {
  protected readonly current = inject(CurrentGame);
  protected readonly lobby = inject(Lobby);
  private readonly playerParam = playerParam(inject(ActivatedRoute));
  // Kept here so the choice survives a game, while the form is not shown. The ?player= of a
  // "Play as" link seeds it once that player is in the list; a later choice is not overwritten.
  protected readonly playerId = linkedSignal<
    { players: { id: number }[]; param: number | undefined },
    number | null
  >({
    source: () => ({ players: this.lobby.players(), param: this.playerParam() }),
    computation: ({ players, param }, previous) => {
      if (previous?.value != null) return previous.value;
      return players.some((p) => p.id === param) ? param! : null;
    },
  });
  protected readonly minutes = signal<number | null>(1);
  protected readonly cupHits = toSignal(
    inject(HitsConnection).hit$.pipe(
      scan(
        (hits, cupId) => ({ ...hits, [cupId]: (hits[cupId] ?? 0) + 1 }),
        {} as Record<number, number>,
      ),
    ),
    { initialValue: {} as Record<number, number> },
  );
}
