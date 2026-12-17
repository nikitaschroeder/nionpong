import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { NewGameForm } from './new-game-form';

describe('NewGameForm', () => {
  async function setup(playerId: number | null) {
    const fixture = TestBed.createComponent(NewGameForm);
    fixture.componentRef.setInput('players', [{ id: 1, name: 'Ann' }]);
    fixture.componentRef.setInput('busy', false);
    fixture.componentRef.setInput('playerId', playerId);
    const started = vi.spyOn(fixture.componentInstance.started, 'emit');
    await fixture.whenStable();
    const button = (fixture.nativeElement as HTMLElement).querySelector('button')!;
    return { button, started };
  }

  it('starts with a player', async () => {
    const { button, started } = await setup(1);
    button.click();
    expect(started).toHaveBeenCalledTimes(1);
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

  it('cannot start without a player', async () => {
    const { button } = await setup(null);
    expect(button.disabled).toBe(true);
  });
});
