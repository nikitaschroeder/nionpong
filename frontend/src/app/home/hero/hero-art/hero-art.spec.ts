import { TestBed } from '@angular/core/testing';
import { HeroArt } from './hero-art';

describe('HeroArt', () => {
  afterEach(() => vi.unstubAllGlobals());

  async function render(reduceMotion: boolean) {
    vi.stubGlobal('matchMedia', () => ({ matches: reduceMotion }));
    const fixture = TestBed.createComponent(HeroArt);
    const svg = (fixture.nativeElement as HTMLElement).querySelector('svg')!;
    const pause = vi.fn();
    Object.assign(svg, { pauseAnimations: pause, setCurrentTime: vi.fn() });
    await fixture.whenStable();
    return { svg, pause };
  }

  it('shows the box render', async () => {
    const fixture = TestBed.createComponent(HeroArt);
    await fixture.whenStable();
    const img = (fixture.nativeElement as HTMLElement).querySelector('img')!;
    expect(img.getAttribute('src')).toBe('assets/scene.webp');
  });

  it('freezes the throw on one frame under reduced motion', async () => {
    const { svg, pause } = await render(true);
    expect(pause).toHaveBeenCalled();
    expect(svg.classList.contains('frozen')).toBe(true);
  });

  it('keeps the throw looping otherwise', async () => {
    const { svg, pause } = await render(false);
    expect(pause).not.toHaveBeenCalled();
    expect(svg.classList.contains('frozen')).toBe(false);
  });
});
