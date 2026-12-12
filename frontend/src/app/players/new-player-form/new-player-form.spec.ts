import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { NewPlayerForm } from './new-player-form';

describe('NewPlayerForm', () => {
  async function setup() {
    const fixture = TestBed.createComponent(NewPlayerForm);
    fixture.componentRef.setInput('name', '');
    const added = vi.spyOn(fixture.componentInstance.added, 'emit');
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    const input = page.querySelector('input')!;
    const button = page.querySelector('button')!;
    return { fixture, input, button, added };
  }

  it('sends the typed name and empties the field when the name is cleared', async () => {
    const { fixture, input, button, added } = await setup();
    input.value = 'Ann';
    input.dispatchEvent(new Event('input'));
    // Let the typed name reach the binding, as it does between two real events.
    await fixture.whenStable();
    button.click();
    expect(added).toHaveBeenCalledWith('Ann');

    fixture.componentInstance.name.set('');
    await fixture.whenStable();
    expect(input.value).toBe('');
  });

  it('sends nothing when the name is empty', async () => {
    const { button, added } = await setup();
    button.click();
    expect(added).not.toHaveBeenCalled();
  });
});
