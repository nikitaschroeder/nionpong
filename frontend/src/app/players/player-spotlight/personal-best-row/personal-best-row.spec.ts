import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PersonalBest } from '../../../shared/api';
import { PersonalBestRow } from './personal-best-row';

describe('PersonalBestRow', () => {
  async function render(best?: PersonalBest, played = false) {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(PersonalBestRow);
    fixture.componentRef.setInput('mode', {
      name: 'Minute Rush',
      description: '',
      image: 'minute-rush.svg',
    });
    fixture.componentRef.setInput('best', best);
    fixture.componentRef.setInput('played', played);
    fixture.componentRef.setInput('playerId', 4);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('shows the result and a gradient badge for the top score', async () => {
    const row = await render({
      mode: 'Minute Rush',
      best: 14,
      unit: 'hits',
      rank: 1,
      rankedPlayers: 8,
    });
    expect(row.textContent).toContain('14 hits');
    expect(row.querySelector('.rank')!.textContent).toBe('Top score');
    expect(row.querySelector('.rank.top')).not.toBeNull();
  });

  it('shows survival bests as a time without a unit', async () => {
    const row = await render({
      mode: 'Survival',
      best: 102,
      unit: 'seconds',
      rank: 1,
      rankedPlayers: 2,
    });
    expect(row.querySelector('div span')!.textContent).toBe('1:42');
  });

  it('shows the rank among all ranked players', async () => {
    const row = await render({
      mode: 'Minute Rush',
      best: 6,
      unit: 'hits',
      rank: 3,
      rankedPlayers: 8,
    });
    expect(row.querySelector('.rank')!.textContent).toBe('#3 of 8');
    expect(row.querySelector('.rank.top')).toBeNull();
  });

  it('links to the mode with the player when it was never played', async () => {
    const row = await render();
    expect(row.textContent).toContain('Not played yet');
    const link = row.querySelector('a')!;
    expect(link.textContent).toBe('Try it');
    expect(link.getAttribute('href')).toBe('/play/minute%20rush?player=4');
  });

  it('says no 1-minute game yet when only longer games were played', async () => {
    const row = await render(undefined, true);
    expect(row.textContent).toContain('No 1-minute game yet');
    expect(row.textContent).not.toContain('Not played yet');
  });
});
