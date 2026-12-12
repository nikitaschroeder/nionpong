import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { NewGameForm } from './new-game-form';

describe('NewGameForm', () => {
  async function setup(playerId: number | null, minutes: number | null) {
    const fixture = TestBed.createComponent(NewGameForm);
    fixture.componentRef.setInput('players', [{ id: 1, name: 'Ann' }]);
    fixture.componentRef.setInput('busy', false);
    fixture.componentRef.setInput('playerId', playerId);
    fixture.componentRef.setInput('minutes', minutes);
    const started = vi.spyOn(fixture.componentInstance.started, 'emit');
    await fixture.whenStable();
    const button = (fixture.nativeElement as HTMLElement).querySelector('button')!;
    return { button, started };
  }

  it('starts with a player and whole minutes', async () => {
    const { button, started } = await setup(1, 2);
    button.click();
    expect(started).toHaveBeenCalledTimes(1);
  });

  it.each([
    [null, 1],
    [1, null],
    [1, 0],
    [1, 1.5],
  ])('cannot start with player %s and %s minutes', async (playerId, minutes) => {
    const { button } = await setup(playerId, minutes);
    expect(button.disabled).toBe(true);
  });
});
