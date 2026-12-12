import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { API } from '../shared/api';
import { PlayerRoster } from './player-roster';

describe('PlayerRoster', () => {
  it('drops a pending list and reloads after a rename', async () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), PlayerRoster],
    });
    const roster = TestBed.inject(PlayerRoster);
    const http = TestBed.inject(HttpTestingController);
    const first = http.expectOne(`${API}/api/players`);

    const renamed = roster.rename(1, 'Anna');
    const put = http.expectOne(`${API}/api/players/1`);
    expect(put.request.method).toBe('PUT');
    expect(put.request.body).toEqual({ name: 'Anna' });
    put.flush(null);

    expect(await renamed).toBe(true);
    expect(first.cancelled).toBe(true);
    http.expectOne(`${API}/api/players`).flush([{ id: 1, name: 'Anna' }]);
    expect(roster.players()).toEqual([{ id: 1, name: 'Anna' }]);
    expect(roster.message()).toBe('Saved.');
  });
});
