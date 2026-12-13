import { afterNextRender, Component, ElementRef, viewChild } from '@angular/core';

@Component({
  selector: 'app-hero-art',
  templateUrl: './hero-art.html',
  styleUrl: './hero-art.css',
})
export class HeroArt {
  private readonly overlay = viewChild.required<ElementRef<SVGSVGElement>>('overlay');

  constructor() {
    afterNextRender(() => this.freezeForReducedMotion());
  }

  // SMIL ignores prefers-reduced-motion: stop it on a frame (the ring burst) and hide the
  // flying ball and its trail, so only the static ball in the cup remains.
  private freezeForReducedMotion() {
    if (!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const svg = this.overlay().nativeElement;
    svg.pauseAnimations?.();
    svg.setCurrentTime?.(1.2);
    svg.classList.add('frozen');
  }
}
