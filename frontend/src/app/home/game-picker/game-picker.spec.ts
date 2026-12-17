import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { GameMode } from '../../shared/api';
import { GamePicker } from './game-picker';

describe('GamePicker', () => {
  async function render(names: string[], failed = false) {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(GamePicker);
    const modes: GameMode[] = names.map((name) => ({ name, description: 'Quick', image: 'x.svg' }));
    fixture.componentRef.setInput('modes', modes);
    fixture.componentRef.setInput('failed', failed);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('makes Minute Rush the big card and the other modes test rows', async () => {
    const page = await render(['Dummy-A', 'MINUTE RUSH']);

    const rush = page.querySelector('a.rush')!;
    expect(rush.getAttribute('href')).toBe('/play/minute%20rush');
    const rows = [...page.querySelectorAll('a.mode')];
    expect(rows.map((row) => row.getAttribute('href'))).toEqual(['/play/dummy-a']);
    expect(rows[0].textContent).toContain('Test');
  });

  it('shows Survival and Last Breath as real modes without the test tag', async () => {
    const page = await render(['Minute Rush', 'Survival', 'Last Breath', 'Dummy-A']);

    const rows = [...page.querySelectorAll('a.mode')];
    expect(rows.map((row) => row.getAttribute('href'))).toEqual([
      '/play/survival',
      '/play/last%20breath',
      '/play/dummy-a',
    ]);
    expect(rows[0].textContent).not.toContain('Test');
    expect(rows[1].textContent).not.toContain('Test');
    expect(rows[2].textContent).toContain('Test');
  });

  it('says when the modes cannot be loaded', async () => {
    const page = await render([], true);
    expect(page.querySelector('.error')!.textContent).toBe('Could not load the game modes.');
  });
});
