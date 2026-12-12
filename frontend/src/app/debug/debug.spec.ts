import { TestBed } from '@angular/core/testing';
import { HubConnection } from '@microsoft/signalr';
import { vi } from 'vitest';
import { Debug } from './debug';

describe('Debug', () => {
  afterEach(() => vi.restoreAllMocks());

  it('counts hits and resets', async () => {
    const on = vi.spyOn(HubConnection.prototype, 'on');
    vi.spyOn(HubConnection.prototype, 'start').mockResolvedValue();
    const fixture = TestBed.createComponent(Debug);
    const hit = () => on.mock.calls[0][1]({ cupId: 1 });
    const page = fixture.nativeElement as HTMLElement;

    hit();
    hit();
    await fixture.whenStable();
    expect(page.querySelector('.hits')!.textContent).toBe('2');

    page.querySelector('button')!.click();
    await fixture.whenStable();
    expect(page.querySelector('.hits')!.textContent).toBe('0');

    hit();
    await fixture.whenStable();
    expect(page.querySelector('.hits')!.textContent).toBe('1');
  });
});
