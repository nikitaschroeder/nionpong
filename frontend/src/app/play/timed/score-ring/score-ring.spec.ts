import { TestBed } from '@angular/core/testing';
import { ScoreRing } from './score-ring';

describe('ScoreRing', () => {
  async function setup(remainingMs: number, timeUp = false, hits = 17) {
    const fixture = TestBed.createComponent(ScoreRing);
    fixture.componentRef.setInput('hits', hits);
    fixture.componentRef.setInput('remainingMs', remainingMs);
    fixture.componentRef.setInput('totalMs', 60_000);
    fixture.componentRef.setInput('timeUp', timeUp);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('shows the hits and the time left, rounded up', async () => {
    const page = await setup(41_200);
    expect(page.querySelector('.score')!.textContent).toBe('17');
    expect(page.querySelector('.clock')!.textContent).toBe('0:42');
  });

  it('drains the ring with the time that has passed', async () => {
    const page = await setup(15_000);
    const ring = page.querySelectorAll('circle')[1];
    const offset = Number(ring.getAttribute('stroke-dashoffset'));
    expect(offset / Number(ring.getAttribute('stroke-dasharray'))).toBeCloseTo(0.75);
  });

  it('says when time is up', async () => {
    const page = await setup(0, true, 1);
    expect(page.querySelector('.clock')!.textContent).toBe('Time up!');
    expect(page.querySelector('.unit')!.textContent).toBe('hit');
  });
});
