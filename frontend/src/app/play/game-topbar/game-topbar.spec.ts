import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { GameTopbar } from './game-topbar';

describe('GameTopbar', () => {
  async function setup(inputs: Record<string, unknown> = {}) {
    const fixture = TestBed.createComponent(GameTopbar);
    const all = {
      playerName: 'Bob',
      modeLabel: 'Minute Rush',
      timeUp: false,
      busy: false,
      ...inputs,
    };
    for (const [name, value] of Object.entries(all)) fixture.componentRef.setInput(name, value);
    await fixture.whenStable();
    return { fixture, page: fixture.nativeElement as HTMLElement };
  }

  it('names the player and the mode', async () => {
    const { page } = await setup();
    expect(page.textContent).toContain('Bob');
    expect(page.textContent).toContain('Minute Rush game running');
    expect(page.textContent).toContain('Ending before time is up discards the game.');
  });

  it('turns End game into the way to save when time is up', async () => {
    const { page } = await setup({ timeUp: true });
    expect(page.querySelector('button')!.classList).toContain('btn-hot');
    expect(page.querySelector('mat-icon')).not.toBeNull();
    expect(page.textContent).toContain('End game saves the result.');
  });

  it('only discards when the game saves itself, even at zero', async () => {
    const { page } = await setup({ discardOnly: true, timeUp: true, modeLabel: 'Survival' });
    expect(page.querySelector('button')!.textContent).toContain('Discard game');
    expect(page.querySelector('button')!.classList).not.toContain('btn-hot');
    expect(page.textContent).toContain('saves itself');
  });

  it('reports the click and blocks it while busy', async () => {
    const { fixture, page } = await setup();
    const ended = vi.spyOn(fixture.componentInstance.ended, 'emit');
    page.querySelector('button')!.click();
    expect(ended).toHaveBeenCalledTimes(1);

    fixture.componentRef.setInput('busy', true);
    await fixture.whenStable();
    expect(page.querySelector('button')!.disabled).toBe(true);
  });
});
