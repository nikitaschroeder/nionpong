import { Component, DestroyRef, inject, signal } from '@angular/core';
import { HubConnection, HubConnectionBuilder } from '@microsoft/signalr';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  styles: `
    :host { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 100vh; font-size: 3rem; }
  `,
})
export class App {
  protected readonly cupId = signal<number | null>(null);

  constructor() {
    const connection: HubConnection = new HubConnectionBuilder()
      .withUrl('http://localhost:5215/hubs/hits')
      .withAutomaticReconnect()
      .build();
    connection.on('HitReceived', (hit: { cupId: number }) => this.cupId.set(hit.cupId));
    connection.start().catch((err) => console.error('SignalR connect failed', err));
    inject(DestroyRef).onDestroy(() => connection.stop());
  }
}
