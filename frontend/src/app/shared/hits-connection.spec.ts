import { toSignal } from '@angular/core/rxjs-interop';
import { TestBed } from '@angular/core/testing';
import { HubConnection } from '@microsoft/signalr';
import { Observable, scan } from 'rxjs';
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
      on,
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

  it('emits time changes, red and green cup moves and game starts and ends', () => {
    const { connection, on } = setup(new Promise<void>(() => {}));
    const handler = (event: string) => on.mock.calls.find(([name]) => name === event)![1];
    const all = <T>(source: Observable<T>) =>
      TestBed.runInInjectionContext(() =>
        toSignal(source.pipe(scan((list, value) => [...list, value], [] as T[])), {
          initialValue: [] as T[],
        }),
      );
    const changes = all(connection.timeChanged$);
    const moves = all(connection.redCupMoved$);
    const greenMoves = all(connection.greenCupMoved$);
    const starts = all(connection.gameStarted$);
    const ends = all(connection.gameEnded$);
    handler('TimeChanged')({ deltaSeconds: -5 });
    handler('RedCupMoved')();
    handler('GreenCupMoved')();
    handler('GameStarted')({ gameId: 1 });
    handler('GameEnded')({ gameId: 1 });
    expect(changes()).toEqual([{ deltaSeconds: -5 }]);
    expect(moves().length).toBe(1);
    expect(greenMoves().length).toBe(1);
    expect(starts().length).toBe(1);
    expect(ends().length).toBe(1);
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
