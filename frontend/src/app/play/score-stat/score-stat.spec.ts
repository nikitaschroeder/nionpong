import { TestBed } from '@angular/core/testing';
import { ScoreStat } from './score-stat';

describe('ScoreStat', () => {
  it('shows the label over the value, smaller on request', async () => {
    const fixture = TestBed.createComponent(ScoreStat);
    fixture.componentRef.setInput('label', 'Survived');
    fixture.componentRef.setInput('value', '1:27');
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    expect(page.querySelector('.k')!.textContent).toBe('Survived');
    expect(page.querySelector('.v')!.textContent).toBe('1:27');
    expect(page.querySelector('.small')).toBeNull();

    fixture.componentRef.setInput('small', true);
    await fixture.whenStable();
    expect(page.querySelector('.v.small')).not.toBeNull();
  });
});
