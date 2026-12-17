import { DestroyRef, inject, Injectable, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { HubConnection, HubConnectionBuilder } from '@microsoft/signalr';
import { scan, Subject } from 'rxjs';

export interface TimeChange {
  deltaSeconds: number;
}

// Provide it on the page that uses it: the connection lives and stops with that page.
@Injectable()
export class HitsConnection {
  private readonly hits = new Subject<number>();
  private readonly timeChanges = new Subject<TimeChange>();
  private readonly redCupMoves = new Subject<void>();
  private readonly greenCupMoves = new Subject<void>();
  private readonly gameStarts = new Subject<void>();
  private readonly gameEnds = new Subject<void>();
  private readonly connects = new Subject<void>();
  private readonly closed = signal(false);

  readonly hit$ = this.hits.asObservable();
  // How often each cup was hit since the page opened.
  readonly cupHits = toSignal(
    this.hit$.pipe(
      scan(
        (hits, cupId) => ({ ...hits, [cupId]: (hits[cupId] ?? 0) + 1 }),
        {} as Record<number, number>,
      ),
    ),
    { initialValue: {} as Record<number, number> },
  );
  readonly timeChanged$ = this.timeChanges.asObservable();
  readonly redCupMoved$ = this.redCupMoves.asObservable();
  readonly greenCupMoved$ = this.greenCupMoves.asObservable();
  readonly gameStarted$ = this.gameStarts.asObservable();
  readonly gameEnded$ = this.gameEnds.asObservable();
  // Emits after the first connect and after every reconnect.
  readonly connected$ = this.connects.asObservable();
  readonly offline = this.closed.asReadonly();

  constructor() {
    const connection: HubConnection = new HubConnectionBuilder()
      // Absolute, because SignalR rejects a relative address when it runs under Node (tests).
      .withUrl(new URL('/hubs/hits', document.baseURI).href)
      .withAutomaticReconnect()
      .build();
    connection.on('HitReceived', ({ cupId }: { cupId: number }) => this.hits.next(cupId));
    connection.on('TimeChanged', (change: TimeChange) => this.timeChanges.next(change));
    connection.on('RedCupMoved', () => this.redCupMoves.next());
    connection.on('GreenCupMoved', () => this.greenCupMoves.next());
    connection.on('GameStarted', () => this.gameStarts.next());
    connection.on('GameEnded', () => this.gameEnds.next());
    connection.onreconnected(() => this.connects.next());
    connection.onclose(() => this.closed.set(true));
    connection
      .start()
      .then(() => this.connects.next())
      .catch((err) => {
        this.closed.set(true);
        console.error('SignalR connect failed', err);
      });
    inject(DestroyRef).onDestroy(() => connection.stop());
  }
}
