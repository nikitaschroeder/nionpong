import { DestroyRef, inject, Injectable, signal } from '@angular/core';
import { HubConnection, HubConnectionBuilder } from '@microsoft/signalr';
import { Subject } from 'rxjs';

// Provide it on the page that uses it: the connection lives and stops with that page.
@Injectable()
export class HitsConnection {
  private readonly hits = new Subject<number>();
  private readonly connects = new Subject<void>();
  private readonly closed = signal(false);

  readonly hit$ = this.hits.asObservable();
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
