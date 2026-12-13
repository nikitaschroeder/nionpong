import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { GameMode, PersonalBest } from '../../../shared/api';
import { rankLabel } from '../../player-labels';

// One game mode in the list of bests: its best result and rank, or a link to try it.
@Component({
  selector: 'li[app-personal-best-row]',
  imports: [RouterLink],
  templateUrl: './personal-best-row.html',
  styleUrl: './personal-best-row.css',
  host: { '[class.none]': '!best()' },
})
export class PersonalBestRow {
  readonly mode = input.required<GameMode>();
  readonly best = input<PersonalBest>();
  // The player has saved games in this mode, but none that count for a best.
  readonly played = input(false);
  readonly playerId = input.required<number>();

  protected readonly rank = computed(() => {
    const best = this.best();
    return rankLabel(best?.rank ?? null, best?.rankedPlayers ?? 0);
  });
  protected readonly route = computed(() => ['/play', this.mode().name.toLowerCase()]);
}
