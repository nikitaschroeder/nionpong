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
    const redCup = async (cup: number | null) => {
      fixture.componentRef.setInput('redCup', cup);
      await fixture.whenStable();
      return [...page.querySelectorAll('.cup.red')].map((c) => c.textContent);
    };
    const greenCup = async (cup: number | null) => {
      fixture.componentRef.setInput('greenCup', cup);
      await fixture.whenStable();
      return [...page.querySelectorAll('.cup.green')].map((c) => c.textContent);
    };
    const hits = async (cupHits: Record<number, number>) => {
      fixture.componentRef.setInput('cupHits', cupHits);
      await fixture.whenStable();
    };
    return { cups, lit, hits, redCup, greenCup };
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

  it('shows the red cup and moves it', async () => {
    const { redCup } = await setup();
    expect(await redCup(null)).toEqual([]);
    expect(await redCup(4)).toEqual(['4']);
    expect(await redCup(2)).toEqual(['2']);
  });

  it('dims the cups on request', async () => {
    const fixture = TestBed.createComponent(CupPyramid);
    fixture.componentRef.setInput('cupHits', {});
    fixture.componentRef.setInput('dim', true);
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).classList).toContain('dim');
  });

  it('shows the green cup and moves it', async () => {
    const { greenCup } = await setup();
    expect(await greenCup(null)).toEqual([]);
    expect(await greenCup(4)).toEqual(['4']);
    expect(await greenCup(1)).toEqual(['1']);
  });
});
