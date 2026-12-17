import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { NewGameForm } from './new-game-form';

describe('NewGameForm', () => {
  async function setup(playerId: number | null, minutes: number | null, withMinutes = true) {
    const fixture = TestBed.createComponent(NewGameForm);
    fixture.componentRef.setInput('players', [{ id: 1, name: 'Ann' }]);
    fixture.componentRef.setInput('busy', false);
    fixture.componentRef.setInput('playerId', playerId);
    fixture.componentRef.setInput('minutes', minutes);
    fixture.componentRef.setInput('withMinutes', withMinutes);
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

  it('ignores the minutes when the mode has none', async () => {
    const { button } = await setup(1, null, false);
    expect(button.disabled).toBe(false);
    expect(
      (button.closest('form') as HTMLFormElement).querySelector('input[name=minutes]'),
    ).toBeNull();
  });

  it('shows the chosen player in the picker', async () => {
    const fixture = TestBed.createComponent(NewGameForm);
    fixture.componentRef.setInput('players', [{ id: 1, name: 'Ann' }]);
    fixture.componentRef.setInput('busy', false);
    fixture.componentRef.setInput('playerId', 1);
    await fixture.whenStable();
    const picker = (fixture.nativeElement as HTMLElement).querySelector('.chosen')!;
    expect(picker.textContent!.trim()).toContain('Ann');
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
