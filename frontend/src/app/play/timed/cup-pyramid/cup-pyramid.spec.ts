import { TestBed } from '@angular/core/testing';
import { CupPyramid } from './cup-pyramid';

describe('CupPyramid', () => {
  async function setup() {
    const fixture = TestBed.createComponent(CupPyramid);
    fixture.componentRef.setInput('cupHits', {});
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    const cups = () => [...page.querySelectorAll('.cup')];
    const lit = () => [...page.querySelectorAll('.cup.hit')].map((c) => c.textContent);
    const hits = async (cupHits: Record<number, number>) => {
      fixture.componentRef.setInput('cupHits', cupHits);
      await fixture.whenStable();
    };
    return { cups, lit, hits };
  }

  it('shows the cups as they stand on the table', async () => {
    const { cups, lit } = await setup();
    expect(cups().map((c) => c.textContent)).toEqual(['6', '5', '4', '3', '2', '1']);
    expect(lit()).toEqual([]);
  });

  it('lights only the hit cup and restarts the glow on the next hit', async () => {
    const { cups, lit, hits } = await setup();
    await hits({ 5: 1 });
    expect(lit()).toEqual(['5']);

    const first = cups()[1];
    await hits({ 5: 2 });
    expect(cups()[1]).not.toBe(first);
    expect(lit()).toEqual(['5']);
  });
});
