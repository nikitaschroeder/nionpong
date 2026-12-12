import { Component, inject, signal } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { NewPlayerForm } from './new-player-form/new-player-form';
import { PlayerCard } from './player-card/player-card';
import { PlayerRoster } from './player-roster';

@Component({
  selector: 'app-players',
  imports: [MatIcon, NewPlayerForm, PlayerCard],
  providers: [PlayerRoster],
  templateUrl: './players.html',
  styleUrl: './players.css',
  host: { class: 'page-container' },
})
export class Players {
  protected readonly roster = inject(PlayerRoster);
  protected readonly newName = signal('');

  protected async add(name: string): Promise<void> {
    // The typed name stays when saving fails, so it can be corrected.
    if (await this.roster.add(name)) this.newName.set('');
  }
}
