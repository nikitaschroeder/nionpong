import { TestBed } from '@angular/core/testing';
import { Podium } from './podium';

describe('Podium', () => {
  async function render(hits: number[], failed = false) {
    const fixture = TestBed.createComponent(Podium);
    fixture.componentRef.setInput(
      'entries',
      hits.map((h, i) => ({ playerId: i, playerName: `P${i + 1}`, score: h })),
    );
    fixture.componentRef.setInput('failed', failed);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('lists bars in rank order and sizes them sized to the top score', async () => {
    const page = await render([10, 5, 1, 4, 3]);

    const bars = [...page.querySelectorAll<HTMLElement>('.podium .bar')];
    expect(bars.map((bar) => bar.querySelector('em')!.textContent)).toEqual(['1', '2', '3']);
    expect(bars.map((bar) => bar.style.getPropertyValue('--h'))).toEqual(['100%', '50%', '20%']);
    const rest = [...page.querySelectorAll('.rest li')];
    const cells = rest.map((row) => [...row.children].map((cell) => cell.textContent));
    expect(cells).toEqual([
      ['4', 'P4', '4 hits'],
      ['5', 'P5', '3 hits'],
    ]);
  });

  it('copes with fewer than three results', async () => {
    const page = await render([7]);
    expect(page.querySelectorAll('.podium .bar').length).toBe(1);
    expect(page.querySelector('.podium li')!.className).toBe('p1');
  });

  it('says when there are no results or the leaderboard cannot be loaded', async () => {
    expect((await render([])).textContent).toContain('No results yet.');
    const page = await render([], true);
    expect(page.querySelector('.error')!.textContent).toBe('Could not load the leaderboard.');
    expect(page.textContent).not.toContain('No results yet.');
  });
});
