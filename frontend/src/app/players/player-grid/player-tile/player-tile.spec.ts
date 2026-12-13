import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { PlayerTile } from './player-tile';

describe('PlayerTile', () => {
  async function setup(games: number, selected: boolean) {
    const fixture = TestBed.createComponent(PlayerTile);
    fixture.componentRef.setInput('player', { id: 1, name: 'Ann', games });
    fixture.componentRef.setInput('selected', selected);
    const picked = vi.spyOn(fixture.componentInstance.picked, 'emit');
    await fixture.whenStable();
    const button = (fixture.nativeElement as HTMLElement).querySelector('button')!;
    return { button, picked };
  }

  it('shows the name and the number of games', async () => {
    const { button } = await setup(1, false);
    expect(button.textContent).toContain('Ann');
    expect(button.querySelector('small')!.textContent).toBe('1 game');
    expect((await setup(0, false)).button.querySelector('small')!.textContent).toBe('No games');
  });

  it('is pressed when selected and says so when clicked', async () => {
    const { button, picked } = await setup(5, true);
    expect(button.getAttribute('aria-pressed')).toBe('true');
    button.click();
    expect(picked).toHaveBeenCalled();
  });
});
