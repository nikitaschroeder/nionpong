import { TestBed } from '@angular/core/testing';
import { ScoreTicker } from './score-ticker';

describe('ScoreTicker', () => {
  async function render(hits: number[]) {
    const fixture = TestBed.createComponent(ScoreTicker);
    fixture.componentRef.setInput(
      'entries',
      hits.map((h, i) => ({ playerId: i, playerName: `P${i}`, score: h })),
    );
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('lists the scores twice, hiding the copy from screen readers', async () => {
    const page = await render([14, 11]);
    const lists = page.querySelectorAll('ul');
    expect(lists.length).toBe(2);
    expect(lists[0].textContent).toContain('14 hits P0');
    expect(lists[0].getAttribute('aria-hidden')).toBeNull();
    expect(lists[1].getAttribute('aria-hidden')).toBe('true');
  });

  it('repeats a short list so one copy is wide enough', async () => {
    const page = await render([14]);
    const first = page.querySelectorAll('ul')[0];
    expect(first.querySelectorAll('li').length).toBeGreaterThanOrEqual(8);
    const announced = first.querySelectorAll('li:not([aria-hidden])');
    expect(announced.length).toBe(1);
  });

  it('shows only the top ten scores', async () => {
    const page = await render(Array.from({ length: 15 }, (_, i) => 30 - i));
    const first = page.querySelectorAll('ul')[0];
    expect(first.querySelectorAll('li').length).toBe(10);
    expect(first.textContent).toContain('P9');
    expect(first.textContent).not.toContain('P10');
  });

  it('shows nothing without scores', async () => {
    const page = await render([]);
    expect(page.querySelector('.ticker')).toBeNull();
  });
});
