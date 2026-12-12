import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { PlayerCard } from './player-card';

describe('PlayerCard', () => {
  async function setup() {
    const fixture = TestBed.createComponent(PlayerCard);
    fixture.componentRef.setInput('player', { id: 1, name: 'Ann' });
    const renamed = vi.spyOn(fixture.componentInstance.renamed, 'emit');
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    expect(page.querySelector('input')).toBeNull();
    page.querySelector<HTMLButtonElement>('button[aria-label="Edit Ann"]')!.click();
    await fixture.whenStable();
    const input = page.querySelector('input')!;
    const button = page.querySelector<HTMLButtonElement>('button[type=submit]')!;
    return { fixture, page, input, button, renamed };
  }

  it('sends the new name and closes the form once it is saved', async () => {
    const { fixture, page, input, button, renamed } = await setup();
    expect(input.value).toBe('Ann');
    expect(input.getAttribute('aria-label')).toBe('Name of Ann');
    input.value = 'Anna';
    button.click();
    expect(renamed).toHaveBeenCalledWith('Anna');
    // Until the name changes (the save may fail), the form keeps what was typed.
    fixture.componentRef.setInput('player', { id: 1, name: 'Ann' });
    await fixture.whenStable();
    expect(page.querySelector('input')!.value).toBe('Anna');

    fixture.componentRef.setInput('player', { id: 1, name: 'Anna' });
    await fixture.whenStable();
    expect(page.querySelector('input')).toBeNull();
  });

  it('closes the form at once when the name is unchanged but for spaces', async () => {
    const { fixture, page, input, button } = await setup();
    input.value = ' Ann ';
    button.click();
    await fixture.whenStable();
    expect(page.querySelector('input')).toBeNull();
  });

  it('gives focus back to Edit on closing, unless it has moved elsewhere', async () => {
    const { fixture, page, input } = await setup();
    const edit = page.querySelector<HTMLButtonElement>('button[aria-label^="Edit"]')!;
    input.focus();
    fixture.componentRef.setInput('player', { id: 1, name: 'Anna' });
    await fixture.whenStable();
    expect(document.activeElement).toBe(edit);

    edit.click();
    await fixture.whenStable();
    const outside = document.body.appendChild(document.createElement('input'));
    outside.focus();
    fixture.componentRef.setInput('player', { id: 1, name: 'Anne' });
    await fixture.whenStable();
    expect(document.activeElement).toBe(outside);
    outside.remove();
  });

  it('sends nothing when the name is empty', async () => {
    const { input, button, renamed } = await setup();
    input.value = '';
    button.click();
    expect(renamed).not.toHaveBeenCalled();
  });
});
