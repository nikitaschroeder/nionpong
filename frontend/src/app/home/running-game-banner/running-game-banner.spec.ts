import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RunningGameBanner } from './running-game-banner';

describe('RunningGameBanner', () => {
  async function render(running: boolean) {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(RunningGameBanner);
    fixture.componentRef.setInput('running', running);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('links to the running game', async () => {
    const page = await render(true);
    expect(page.textContent).toContain('A game is running');
    expect(page.querySelector('a')!.getAttribute('href')).toBe('/play/timed');
  });

  it('shows nothing without a game', async () => {
    expect((await render(false)).textContent).toBe('');
  });
});
