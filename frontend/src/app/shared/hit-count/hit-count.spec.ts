import { TestBed } from '@angular/core/testing';
import { HitCount } from './hit-count';

describe('HitCount', () => {
  it('announces the number', async () => {
    const fixture = TestBed.createComponent(HitCount);
    fixture.componentRef.setInput('hits', 4);
    await fixture.whenStable();

    const hits = (fixture.nativeElement as HTMLElement).querySelector('.hits')!;
    expect(hits.textContent).toBe('4');
    expect(hits.getAttribute('aria-live')).toBe('polite');
  });
});
