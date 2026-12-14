import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { OtherGame } from './other-game';

describe('OtherGame', () => {
  it('names the running game and links to its page', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(OtherGame);
    fixture.componentRef.setInput('running', {
      id: 7,
      playerName: 'Bob',
      mode: 'Survival',
      minutes: null,
      remainingMs: 5000,
      hits: 0,
      redCup: 2,
    });
    await fixture.whenStable();

    const page = fixture.nativeElement as HTMLElement;
    expect(page.textContent).toContain('Another game is running: Survival (Bob)');
    expect(page.querySelector('a')!.getAttribute('href')).toBe('/play/survival');
  });
});
