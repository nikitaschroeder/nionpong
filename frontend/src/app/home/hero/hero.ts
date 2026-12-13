import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HeroArt } from './hero-art/hero-art';
import { HeroStage } from './hero-stage/hero-stage';

@Component({
  selector: 'app-hero',
  imports: [HeroArt, HeroStage, RouterLink],
  templateUrl: './hero.html',
  styleUrl: './hero.css',
})
export class Hero {
  readonly running = input.required<boolean>();
}
