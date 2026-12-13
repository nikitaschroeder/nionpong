import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { PlayerSummary } from './api';

@Injectable({ providedIn: 'root' })
export class PlayerApi {
  private readonly http = inject(HttpClient);

  list() {
    return this.http.get<PlayerSummary[]>('/api/players');
  }

  add(name: string) {
    return this.http.post('/api/players', { name });
  }

  rename(id: number, name: string) {
    return this.http.put(`/api/players/${id}`, { name });
  }
}
