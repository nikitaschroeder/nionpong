import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { GameModes } from '../shared/game-modes';
import { ViewTransitionRunner } from '../shared/view-transition-runner';
import { PlayerGrid } from './player-grid/player-grid';
import { PlayerRoster } from './player-roster';
import { SelectedPlayerStats } from './player-stats';
import { PlayerSpotlight } from './player-spotlight/player-spotlight';

@Component({
  selector: 'app-players',
  imports: [PlayerGrid, PlayerSpotlight],
  providers: [PlayerRoster, SelectedPlayerStats, GameModes],
  templateUrl: './players.html',
  styleUrl: './players.css',
  host: { class: 'full-bleed' },
})
export class Players {
  private readonly router = inject(Router);
  private readonly transition = inject(ViewTransitionRunner);
  protected readonly roster = inject(PlayerRoster);
  protected readonly selected = inject(SelectedPlayerStats);
  protected readonly gameModes = inject(GameModes);
  protected readonly newName = signal('');

  protected async add(name: string): Promise<void> {
    // The typed name stays when saving fails, so it can be corrected.
    if (await this.roster.add(name)) this.newName.set('');
  }

  protected async select(player: number): Promise<void> {
    await this.transition.run(() =>
      this.router.navigate([], { queryParams: { player }, replaceUrl: true }),
    );
  }
}
