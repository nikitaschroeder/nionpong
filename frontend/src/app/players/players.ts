import { Component, inject, signal } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatDivider } from '@angular/material/divider';
import { NewPlayerForm } from './new-player-form/new-player-form';
import { PlayerRoster } from './player-roster';
import { PlayerRow } from './player-row/player-row';

@Component({
  selector: 'app-players',
  imports: [MatCardModule, MatDivider, NewPlayerForm, PlayerRow],
  providers: [PlayerRoster],
  templateUrl: './players.html',
  styleUrl: './players.css',
})
export class Players {
  protected readonly roster = inject(PlayerRoster);
  protected readonly newName = signal('');

  protected async add(name: string): Promise<void> {
    // The typed name stays when saving fails, so it can be corrected.
    if (await this.roster.add(name)) this.newName.set('');
  }
}
