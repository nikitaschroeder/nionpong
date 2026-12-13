import { Component } from '@angular/core';

// x, y: position in %; s: size in px; d: scroll drift in vh; b: blur in px.
const FLOATING_BALLS = [
  { x: 8, y: 30, s: 90, d: 70, b: 10 },
  { x: 88, y: 22, s: 34, d: 40, b: 2 },
  { x: 80, y: 70, s: 120, d: 95, b: 16 },
  { x: 93, y: 88, s: 22, d: 30, b: 0 },
  { x: 70, y: 12, s: 14, d: 20, b: 0 },
  { x: 28, y: 58, s: 10, d: 15, b: 0 },
];

@Component({
  selector: 'app-hero-stage',
  templateUrl: './hero-stage.html',
  styleUrl: './hero-stage.css',
})
export class HeroStage {
  protected readonly balls = FLOATING_BALLS;
}
