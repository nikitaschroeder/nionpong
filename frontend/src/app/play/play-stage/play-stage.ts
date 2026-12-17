import { Component, input } from '@angular/core';
import { GameModeKey, MINUTE_RUSH_MODE } from '../../shared/game-mode';

// The dark stage of a game page: backdrop, light beams, floor and grain, tinted by the mode.
@Component({
  selector: 'app-play-stage',
  templateUrl: './play-stage.html',
  styleUrl: './play-stage.css',
  host: { class: 'full-bleed', '[attr.data-mode]': 'mode()' },
})
export class PlayStage {
  readonly mode = input<GameModeKey>(MINUTE_RUSH_MODE);
}
