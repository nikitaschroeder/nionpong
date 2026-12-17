import { TestBed } from '@angular/core/testing';
import { LifeClock } from './life-clock';

describe('LifeClock', () => {
  async function setup(remainingMs: number, inputs: Record<string, unknown> = {}) {
    const fixture = TestBed.createComponent(LifeClock);
    fixture.componentRef.setInput('remainingMs', remainingMs);
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('shows the time left, rounded up', async () => {
    const page = await setup(24_200);
    expect(page.querySelector('.clock')!.textContent).toContain('0:25');
    expect(page.querySelector('.rules')).toBeNull();
  });

  it('shows the flash and the rules of the cups', async () => {
    const page = await setup(60_000, {
      flash: { id: 1, deltaSeconds: -5 },
      rules: [{ value: '−5 s', label: 'red cup', bad: true }],
    });
    expect(page.querySelector('app-time-flash')!.textContent).toContain('−5 s');
    expect(page.querySelector('.rules .bad')!.textContent).toContain('red cup');
  });
});
