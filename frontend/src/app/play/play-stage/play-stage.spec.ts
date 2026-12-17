import { TestBed } from '@angular/core/testing';
import { PlayStage } from './play-stage';

describe('PlayStage', () => {
  it('goes under the navbar and names its mode for the tint', async () => {
    const fixture = TestBed.createComponent(PlayStage);
    fixture.componentRef.setInput('mode', 'survival');
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;

    expect(host.classList).toContain('full-bleed');
    expect(host.dataset['mode']).toBe('survival');
    expect(host.querySelectorAll('.beam').length).toBe(2);
  });
});
