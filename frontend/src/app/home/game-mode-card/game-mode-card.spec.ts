import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { GameModeCard } from './game-mode-card';

describe('GameModeCard', () => {
  it('shows the mode and links to its page', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(GameModeCard);
    fixture.componentRef.setInput('mode', {
      name: 'Dummy-A',
      description: 'Quick',
      image: 'placeholder.svg',
    });
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;

    expect(page.querySelector('a')!.getAttribute('href')).toBe('/play/dummy-a');
    expect(page.querySelector('img')!.getAttribute('src')).toBe('assets/games/placeholder.svg');
    expect(page.querySelector('h2')!.textContent).toBe('Dummy-A');
    expect(page.textContent).toContain('Quick');
  });
});
