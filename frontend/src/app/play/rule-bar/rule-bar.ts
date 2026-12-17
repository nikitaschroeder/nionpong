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

  protected readonly rules = computed(() => ruleLabels(this.mode()));
}
