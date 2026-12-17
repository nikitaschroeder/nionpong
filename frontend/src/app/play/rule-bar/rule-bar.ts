import { Component, computed, input } from '@angular/core';
import { GameModeKey } from '../../shared/game-mode';
import { ruleLabels } from '../mode-rules';

// The rules of a mode as numbers.
@Component({
  selector: 'app-rule-bar',
  templateUrl: './rule-bar.html',
  styleUrl: './rule-bar.css',
})
export class RuleBar {
  readonly mode = input.required<GameModeKey>();
  // The length of a timed game.
  readonly minutes = input<number | null>(null);

  protected readonly rules = computed(() => ruleLabels(this.mode(), this.minutes()));
}
