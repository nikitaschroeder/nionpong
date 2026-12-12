import { toSignal } from '@angular/core/rxjs-interop';
import { TestBed } from '@angular/core/testing';
import { HubConnection } from '@microsoft/signalr';
import { scan } from 'rxjs';
import { vi } from 'vitest';
import { HitsConnection } from './hits-connection';

describe('HitsConnection', () => {
  afterEach(() => vi.restoreAllMocks());

  function setup(start: Promise<void>) {
    const on = vi.spyOn(HubConnection.prototype, 'on');
    const reconnected = vi.spyOn(HubConnection.prototype, 'onreconnected');
    vi.spyOn(HubConnection.prototype, 'start').mockReturnValue(start);
    const stop = vi.spyOn(HubConnection.prototype, 'stop');
    TestBed.configureTestingModule({ providers: [HitsConnection] });
    const connection = TestBed.inject(HitsConnection);
    const { hits, connects } = TestBed.runInInjectionContext(() => ({
      hits: toSignal(connection.hit$.pipe(scan((all, cupId) => [...all, cupId], [] as number[])), {
        initialValue: [] as number[],
      }),
      connects: toSignal(connection.connected$.pipe(scan((count) => count + 1, 0)), {
        initialValue: 0,
      }),
    }));
    return {
      connection,
      hits,
      connects,
      stop,
      hit: (cupId: number) => on.mock.calls[0][1]({ cupId }),
      reconnect: () => reconnected.mock.calls[0][0](),
    };
  }

  it('emits the cup of every hit and every connect', async () => {
    const { connection, hits, connects, hit, reconnect } = setup(Promise.resolve());
    await Promise.resolve();
    hit(3);
    hit(3);
    reconnect();
    expect(hits()).toEqual([3, 3]);
    expect(connects()).toBe(2);
    expect(connection.offline()).toBe(false);
  });

  it('is offline when it cannot connect', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const { connection } = setup(Promise.reject(new Error('down')));
    await new Promise((resolve) => setTimeout(resolve));
    expect(connection.offline()).toBe(true);
  });

  it('stops the connection on destroy', () => {
    const { stop } = setup(new Promise<void>(() => {}));
    TestBed.resetTestingModule();
    expect(stop).toHaveBeenCalled();
  });
});
