import { TestBed } from '@angular/core/testing';
import { RuleBar } from './rule-bar';

describe('RuleBar', () => {
  async function setup(mode: string, minutes: number | null = null) {
    const fixture = TestBed.createComponent(RuleBar);
    fixture.componentRef.setInput('mode', mode);
    fixture.componentRef.setInput('minutes', minutes);
    await fixture.whenStable();
    return [...(fixture.nativeElement as HTMLElement).querySelectorAll('div')];
  }

  it('shows the rules of survival, with the red cup as bad', async () => {
    const rules = await setup('survival');
    expect(
      rules.map(
        (r) => `${r.querySelector('b')!.textContent} ${r.querySelector('span')!.textContent}`,
      ),
    ).toEqual([
      '30 s to start',
      '+3 s for any cup',
      '−5 s for the red cup',
      '5 s until the red cup moves',
    ]);
    expect(rules[2].querySelector('.bad')).not.toBeNull();
    expect(rules[1].querySelector('.bad')).toBeNull();
  });

  it('shows the game length of a timed game', async () => {
    const rules = await setup('timed', 3);
    expect(rules[0].textContent).toContain('3 min');
    expect(rules.length).toBe(2);
  });
});
