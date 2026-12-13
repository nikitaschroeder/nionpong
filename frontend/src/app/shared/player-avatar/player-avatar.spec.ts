import { TestBed } from '@angular/core/testing';
import { PlayerAvatar } from './player-avatar';

describe('PlayerAvatar', () => {
  async function render(name: string) {
    const fixture = TestBed.createComponent(PlayerAvatar);
    fixture.componentRef.setInput('name', name);
    await fixture.whenStable();
    return (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>('.player-avatar')!;
  }

  it.each([
    ['alice  Marie smith', 'AS'],
    ['Bob', 'B'],
    ['🏓pong 🎉', '🏓🎉'],
    ['  ', '?'],
  ])('shows the initials of "%s"', async (name, initials) => {
    expect((await render(name)).textContent!.trim()).toBe(initials);
  });

  it('gives a name the same colour every time', async () => {
    const first = (await render('Ann')).style.getPropertyValue('--c');
    expect(first).not.toBe('');
    expect((await render('Ann')).style.getPropertyValue('--c')).toBe(first);
  });
});
