import { TestBed } from '@angular/core/testing';
import { RuleBar } from './rule-bar';

describe('RuleBar', () => {
  async function setup(mode: string) {
    const fixture = TestBed.createComponent(RuleBar);
    fixture.componentRef.setInput('mode', mode);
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

  it('shows the fixed game length of Minute Rush', async () => {
    const rules = await setup('minute rush');
    expect(rules[0].textContent).toContain('1 min');
    expect(rules.length).toBe(2);
  });
});
