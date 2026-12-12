import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { API } from '../shared/api';
import { Players } from './players';

describe('Players', () => {
  it('saves a player, clears the name and reloads', async () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(Players);
    const http = TestBed.inject(HttpTestingController);
    const page = fixture.nativeElement as HTMLElement;
    const settle = async () => {
      fixture.detectChanges();
      await new Promise((resolve) => setTimeout(resolve));
      fixture.detectChanges();
    };
    const list = () => http.expectOne({ method: 'GET', url: `${API}/api/players` });
    list().flush([]);
    await settle();

    const input = page.querySelector<HTMLInputElement>('input')!;
    const add = async (status: number) => {
      page.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
      const post = http.expectOne({ method: 'POST', url: `${API}/api/players` });
      expect(post.request.body).toEqual({ name: 'Ann' });
      post.flush({ error: 'Taken' }, { status, statusText: '' });
      await settle();
    };
    input.value = 'Ann';
    input.dispatchEvent(new Event('input'));
    await add(409);
    expect(input.value).toBe('Ann');
    expect(page.querySelector('[role=status]')!.textContent).toBe('Taken');

    await add(200);
    list().flush([{ id: 1, name: 'Ann' }]);
    await settle();
    expect(input.value).toBe('');
    expect(page.querySelector('[role=status]')!.textContent).toBe('Saved.');
    page.querySelector<HTMLButtonElement>('button[aria-label="Edit Ann"]')!.click();
    await settle();
    const rename = page.querySelector<HTMLInputElement>('li[app-player-card] input')!;
    expect(rename.value).toBe('Ann');
  });
});
