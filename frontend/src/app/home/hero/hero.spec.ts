import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Hero } from './hero';

describe('Hero', () => {
  async function render(running: boolean) {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(Hero);
    fixture.componentRef.setInput('running', running);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('invites to play when no game is running', async () => {
    const page = await render(false);
    const play = page.querySelector('a.hot')!;
    expect(play.textContent!.trim()).toBe('Play Minute Rush');
    expect(play.getAttribute('href')).toBe('/play/minute%20rush');
    expect(page.querySelector('h1')!.textContent).toContain('How many');
  });

  it('leads back to the game when one is running', async () => {
    const page = await render(true);
    const play = page.querySelector('a.hot')!;
    expect(play.textContent!.trim()).toBe('Go to the game');
    expect(play.getAttribute('href')).toBe('/play/minute%20rush');
  });

  it('links to the leaderboard section', async () => {
    const page = await render(false);
    expect(page.querySelector('a.ghost')!.getAttribute('href')).toBe('#board');
  });
});
