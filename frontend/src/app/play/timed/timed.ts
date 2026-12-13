import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { scan } from 'rxjs';
import { HitsConnection } from '../../shared/hits-connection';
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
  // Kept here so the choice survives a game, while the form is not shown.
  protected readonly playerId = signal<number | null>(null);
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
