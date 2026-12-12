import { Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  private readonly http = inject(HttpClient);
  protected readonly result = signal('');

  protected doStuff() {
    this.http.post('http://localhost:5215/api/hits', { cupId: 1 }).subscribe({
      next: (res) => this.result.set(JSON.stringify(res)),
      error: (err) => this.result.set(`Error: ${err.message}`),
    });
  }
}
