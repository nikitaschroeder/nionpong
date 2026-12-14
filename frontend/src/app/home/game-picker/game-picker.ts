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

  // Timed is the big card, Survival the other real game, every other mode is for testing the box.
  protected readonly timed = computed(() => this.modes().find((mode) => isMode(mode, 'timed')));
  protected readonly survival = computed(() =>
    this.modes().find((mode) => isMode(mode, 'survival')),
  );
  protected readonly tests = computed(() =>
    this.modes().filter((mode) => !isMode(mode, 'timed') && !isMode(mode, 'survival')),
  );
}

function isMode(mode: GameMode, name: string) {
  return mode.name.toLowerCase() === name;
}
