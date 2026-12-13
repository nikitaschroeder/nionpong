import { TestBed } from '@angular/core/testing';
import { CupIcon } from './cup-icon';

describe('CupIcon', () => {
  it('draws a decorative cup', async () => {
    const fixture = TestBed.createComponent(CupIcon);
    await fixture.whenStable();
    const svg = (fixture.nativeElement as HTMLElement).querySelector('svg')!;
    expect(svg.getAttribute('aria-hidden')).toBe('true');
  });
});
