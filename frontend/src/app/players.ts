import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { API, Player } from './api';

@Component({
  selector: 'app-players',
  templateUrl: './players.html',
})
export class Players {
  private readonly http = inject(HttpClient);

  protected readonly players = signal<Player[]>([]);
  protected readonly message = signal('');

  constructor() {
    this.load();
  }

  protected add(input: HTMLInputElement): void {
    this.save(
      this.http.post(`${API}/api/players`, { name: input.value }),
      () => (input.value = ''),
    );
  }

  protected rename(id: number, name: string): void {
    this.save(this.http.put(`${API}/api/players/${id}`, { name }));
  }

  private save(request: Observable<unknown>, done?: () => void): void {
    this.message.set('');
    request.subscribe({
      next: () => {
        done?.();
        this.message.set('Saved.');
        this.load();
      },
      error: (e) => this.fail(e),
    });
  }

  private load(): void {
    this.http.get<Player[]>(`${API}/api/players`).subscribe({
      next: (p) => this.players.set(p),
      error: (e) => this.fail(e),
    });
  }

  private fail(e: HttpErrorResponse): void {
    this.message.set(e.error?.error ?? 'Cannot reach the server.');
  }
}
