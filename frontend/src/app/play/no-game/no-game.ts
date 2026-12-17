import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PlayStage } from '../play-stage/play-stage';

@Component({
  selector: 'app-no-game',
  imports: [PlayStage, RouterLink],
  templateUrl: './no-game.html',
  styleUrl: './no-game.css',
})
export class NoGame {}
