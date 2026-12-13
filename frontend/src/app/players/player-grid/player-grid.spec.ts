import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { PlayerGrid } from './player-grid';

describe('PlayerGrid', () => {
  async function setup() {
    const fixture = TestBed.createComponent(PlayerGrid);
    fixture.componentRef.setInput('players', [
      { id: 1, name: 'Ann', games: 2 },
      { id: 2, name: 'Bob', games: 0 },
    ]);
    fixture.componentRef.setInput('selectedId', 2);
    fixture.componentRef.setInput('newName', '');
    const picked = vi.spyOn(fixture.componentInstance.picked, 'emit');
    await fixture.whenStable();
    return { page: fixture.nativeElement as HTMLElement, picked };
  }

  it('marks the selected player and reports a pick', async () => {
    const { page, picked } = await setup();
    const tiles = [...page.querySelectorAll('app-player-tile button')];
    expect(tiles.map((t) => t.getAttribute('aria-pressed'))).toEqual(['false', 'true']);
    (tiles[0] as HTMLButtonElement).click();
    expect(picked).toHaveBeenCalledWith(1);
  });

  it('ends with the new player tile', async () => {
    const { page } = await setup();
    expect(page.querySelector('li:last-child')!.textContent).toContain('New player');
  });
});
