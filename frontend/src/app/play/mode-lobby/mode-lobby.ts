import { Component, computed, input } from '@angular/core';
import { GameModeKey } from '../../shared/game-mode';
import { MODE_RULES } from '../mode-rules';

// Before a game: what the mode is, then whatever the page puts below (start row, rules, record).
@Component({
  selector: 'app-mode-lobby',
  templateUrl: './mode-lobby.html',
  styleUrl: './mode-lobby.css',
})
export class ModeLobby {
  readonly mode = input.required<GameModeKey>();

  protected readonly rules = computed(() => MODE_RULES[this.mode()]);
}
