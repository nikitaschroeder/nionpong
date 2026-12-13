import { TestBed } from '@angular/core/testing';
import { WelcomeCard } from './welcome-card';

describe('WelcomeCard', () => {
  it('welcomes and asks to choose a game', async () => {
    const fixture = TestBed.createComponent(WelcomeCard);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;

    expect(page.querySelector('h1')!.textContent).toBe('Welcome to nionpong');
    expect(page.textContent).toContain('Choose a game and have fun');
  });
});
