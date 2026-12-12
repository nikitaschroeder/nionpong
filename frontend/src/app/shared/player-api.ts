import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { API, Player } from './api';

@Injectable({ providedIn: 'root' })
export class PlayerApi {
  private readonly http = inject(HttpClient);

  list() {
    return this.http.get<Player[]>(`${API}/api/players`);
  }

  add(name: string) {
    return this.http.post(`${API}/api/players`, { name });
  }

  rename(id: number, name: string) {
    return this.http.put(`${API}/api/players/${id}`, { name });
  }
}
