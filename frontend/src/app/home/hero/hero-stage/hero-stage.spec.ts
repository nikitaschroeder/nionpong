import { TestBed } from '@angular/core/testing';
import { HeroStage } from './hero-stage';

describe('HeroStage', () => {
  it('draws two beams, a floor and the floating balls', async () => {
    const fixture = TestBed.createComponent(HeroStage);
    await fixture.whenStable();
    const stage = fixture.nativeElement as HTMLElement;
    expect(stage.querySelectorAll('.beam').length).toBe(2);
    expect(stage.querySelector('.floor')).not.toBeNull();
    expect(stage.querySelectorAll('.ball').length).toBe(6);
  });
});
