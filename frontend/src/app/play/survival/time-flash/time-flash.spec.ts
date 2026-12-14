import { TestBed } from '@angular/core/testing';
import { TimeFlash } from './time-flash';

describe('TimeFlash', () => {
  async function setup() {
    const fixture = TestBed.createComponent(TimeFlash);
    const page = fixture.nativeElement as HTMLElement;
    const show = async (id: number, deltaSeconds: number) => {
      fixture.componentRef.setInput('latest', { id, deltaSeconds });
      await fixture.whenStable();
    };
    await fixture.whenStable();
    return { page, show };
  }

  it('shows nothing before the first event', async () => {
    const { page } = await setup();
    expect(page.querySelector('.flash')).toBeNull();
  });

  it('shows a bonus and a loss', async () => {
    const { page, show } = await setup();
    await show(1, 3);
    expect(page.querySelector('.flash')!.textContent).toBe('+3 s');
    expect(page.querySelector('.loss')).toBeNull();

    await show(2, -5);
    expect(page.querySelector('.flash')!.textContent).toBe('−5 s');
    expect(page.querySelector('.loss')).not.toBeNull();
  });

  it('restarts the animation on every event', async () => {
    const { page, show } = await setup();
    await show(1, 3);
    const first = page.querySelector('.flash');
    await show(2, 3);
    expect(page.querySelector('.flash')).not.toBe(first);
  });
});
