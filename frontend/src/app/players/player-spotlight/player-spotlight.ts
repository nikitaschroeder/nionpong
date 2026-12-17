import { Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { GameMode, PlayerStats, PlayerSummary } from '../../shared/api';
import { avatarColor, PlayerAvatar } from '../../shared/player-avatar/player-avatar';
import { lastPlayedLabel, summaryLabel } from '../player-labels';
import { PersonalBestRow } from './personal-best-row/personal-best-row';
import { RenameForm } from './rename-form/rename-form';

// The picked player: a big ball, the name, and the best result in every game mode.
@Component({
  selector: 'app-player-spotlight',
  imports: [PersonalBestRow, PlayerAvatar, RenameForm, RouterLink],
  templateUrl: './player-spotlight.html',
  styleUrl: './player-spotlight.css',
  host: { 'aria-live': 'polite', '[style.--c]': 'color()' },
})
export class PlayerSpotlight {
  readonly player = input.required<PlayerSummary>();
  // Null while the stats are loading.
  readonly stats = input<PlayerStats | null>(null);
  readonly failed = input(false);
  readonly modes = input.required<GameMode[]>();
  readonly renamed = output<string>();

  protected readonly color = computed(() => avatarColor(this.player().name));
  protected readonly firstName = computed(() => this.player().name.trim().split(/\s+/)[0]);
  protected readonly summary = computed(() => {
    const stats = this.stats();
    if (!stats) return '';
    const last = stats.lastPlayed === null ? null : lastPlayedLabel(stats.lastPlayed);
    return summaryLabel(stats.games, stats.bests.length, this.modes().length, last);
  });

  // Played, but nothing that counts for a best (Minute Rush: only 1-minute games count).
  protected hasUnrankedGames(mode: GameMode) {
    return this.stats()?.playedModes.includes(mode.name) ?? false;
  }

  protected bestOf(mode: GameMode) {
    return this.stats()?.bests.find((b) => b.mode === mode.name);
  }
}
