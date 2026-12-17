import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { GameMode } from '../../shared/api';
import { CupIcon } from '../../shared/cup-icon/cup-icon';
import { SectionHead } from '../section-head/section-head';

@Component({
  selector: 'app-game-picker',
  imports: [CupIcon, RouterLink, SectionHead],
  templateUrl: './game-picker.html',
  styleUrl: './game-picker.css',
})
export class GamePicker {
  readonly modes = input.required<GameMode[]>();
  readonly failed = input.required<boolean>();

  // Minute Rush is the big card, Survival and Last Breath the other real games, every other mode is for testing the box.
  protected readonly minuteRush = computed(() =>
    this.modes().find((mode) => isMode(mode, 'minute rush')),
  );
  protected readonly real = computed(() =>
    this.modes().filter((mode) => REAL_MODES.some((name) => isMode(mode, name))),
  );
  protected readonly tests = computed(() =>
    this.modes().filter(
      (mode) => !isMode(mode, 'minute rush') && !REAL_MODES.some((name) => isMode(mode, name)),
    ),
  );
}

const REAL_MODES = ['survival', 'last breath'];

function isMode(mode: GameMode, name: string) {
  return mode.name.toLowerCase() === name;
}
