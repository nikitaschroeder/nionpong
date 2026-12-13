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

  // Timed is the real game, every other mode is for testing the box.
  protected readonly timed = computed(() => this.modes().find((mode) => isTimed(mode)));
  protected readonly tests = computed(() => this.modes().filter((mode) => !isTimed(mode)));
}

function isTimed(mode: GameMode) {
  return mode.name.toLowerCase() === 'timed';
}
