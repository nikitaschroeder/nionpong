import { TestBed } from '@angular/core/testing';
import { RecordGoal } from '../record-goal';
import { RecordTrack } from './record-track';

describe('RecordTrack', () => {
  async function render(goal: RecordGoal, current: number, unit: 'hits' | 'seconds' = 'hits') {
    const fixture = TestBed.createComponent(RecordTrack);
    fixture.componentRef.setInput('current', current);
    fixture.componentRef.setInput('goal', goal);
    fixture.componentRef.setInput('unit', unit);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    const fill = page.querySelector<HTMLElement>('.track > i')!;
    return { page, text: page.textContent!.replace(/\s+/g, ' '), fill };
  }

  it('says how far the record is and fills the share of the way', async () => {
    const { text, fill } = await render(
      { kind: 'chase', holder: 'Nikita', record: 31, toBeat: 15 },
      17,
    );
    expect(text).toContain("15 more to beat Nikita's record of 31");
    expect(text).toContain('17 now');
    expect(fill.style.width).toBe(`${(17 / 31) * 100}%`);
  });

  it('counts seconds as a time', async () => {
    const { text } = await render(
      { kind: 'chase', holder: 'Nikita', record: 72, toBeat: 32 },
      41,
      'seconds',
    );
    expect(text).toContain("32 s more to beat Nikita's record of 1:12");
    expect(text).toContain('0:41 now');
  });

  it('is full and congratulates past the record', async () => {
    const { text, fill } = await render({ kind: 'beaten', record: 31 }, 40);
    expect(text).toContain('New record!');
    expect(fill.style.width).toBe('100%');
  });

  it('asks to beat your own record', async () => {
    expect((await render({ kind: 'own', record: 31 }, 5)).text).toContain('Beat your own record');
  });

  it('has no flag before the first record', async () => {
    const { text, page } = await render({ kind: 'none' }, 3);
    expect(text).toContain('First game sets the record');
    expect(page.querySelector('.flag')).toBeNull();
  });
});
