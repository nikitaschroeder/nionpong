import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { GameModeGrid } from './game-mode-grid';

describe('GameModeGrid', () => {
  it('shows a card per mode in the given order', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(GameModeGrid);
    fixture.componentRef.setInput(
      'modes',
      ['Timed', 'Dummy-A'].map((name) => ({ name, description: 'Quick', image: 'timed.svg' })),
    );
    await fixture.whenStable();

    const names = (fixture.nativeElement as HTMLElement).querySelectorAll('app-game-mode-card h2');
    expect([...names].map((h) => h.textContent)).toEqual(['Timed', 'Dummy-A']);
  });
});
