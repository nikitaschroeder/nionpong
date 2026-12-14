import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { GameCard } from './game-card';

describe('GameCard', () => {
  async function setup(remainingMs: number, totalMs: number | null = 60_000, discardOnly = false) {
    const fixture = TestBed.createComponent(GameCard);
    const game = {
      id: 7,
      playerName: 'Bob',
      mode: 'Timed',
      minutes: 1,
      remainingMs,
      hits: 4,
      redCup: null,
    };
    fixture.componentRef.setInput('game', game);
    fixture.componentRef.setInput('remainingMs', remainingMs);
    fixture.componentRef.setInput('timeUp', remainingMs === 0);
    fixture.componentRef.setInput('busy', false);
    fixture.componentRef.setInput('totalMs', totalMs);
    fixture.componentRef.setInput('discardOnly', discardOnly);
    const page = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
    return { fixture, page };
  }

  it('shows the player, the clock rounded up and the hits', async () => {
    const { page } = await setup(59_500);
    expect(page.textContent).toContain('Bob');
    expect(page.querySelector('.clock')!.textContent).toBe('1:00');
    expect(page.querySelector('.hits')!.textContent).toBe('4');
  });

  it('shows the share of time left as a bar', async () => {
    const { page } = await setup(15_000);
    expect(page.querySelector<HTMLElement>('.progress-fill')!.style.width).toBe('25%');
  });

  it('has no progress bar without a total, and survival never says time is up', async () => {
    const { page } = await setup(0, null, true);
    expect(page.querySelector('.progress')).toBeNull();
    expect(page.textContent).not.toContain('Time up!');
    expect(page.querySelector('button')!.textContent).toContain('Discard game');
    expect(page.textContent).toContain('saves itself');
  });

  it('says when time is up', async () => {
    const { page } = await setup(0);
    expect(page.textContent).toContain('Time up!');
    expect(page.textContent).toContain('End game saves the result.');
  });

  it('reports End game and blocks it while busy', async () => {
    const { fixture, page } = await setup(59_500);
    const ended = vi.spyOn(fixture.componentInstance.ended, 'emit');
    page.querySelector('button')!.click();
    expect(ended).toHaveBeenCalledTimes(1);

    fixture.componentRef.setInput('busy', true);
    await fixture.whenStable();
    expect(page.querySelector('button')!.disabled).toBe(true);
  });
});
