import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { PlayerRow } from './player-row';

describe('PlayerRow', () => {
  async function setup() {
    const fixture = TestBed.createComponent(PlayerRow);
    fixture.componentRef.setInput('player', { id: 1, name: 'Ann' });
    const renamed = vi.spyOn(fixture.componentInstance.renamed, 'emit');
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    const input = page.querySelector('input')!;
    return { input, button: page.querySelector('button')!, renamed };
  }

  it('sends the new name', async () => {
    const { input, button, renamed } = await setup();
    expect(input.value).toBe('Ann');
    expect(input.getAttribute('aria-label')).toBe('Name of Ann');
    input.value = 'Anna';
    button.click();
    expect(renamed).toHaveBeenCalledWith('Anna');
  });

  it('sends nothing when the name is empty', async () => {
    const { input, button, renamed } = await setup();
    input.value = '';
    button.click();
    expect(renamed).not.toHaveBeenCalled();
  });
});
