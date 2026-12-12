import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { API } from './api';
import { App } from './app';
import { Home } from './home';

describe('App', () => {
  it('links to the two pages', async () => {
    TestBed.configureTestingModule({ imports: [App], providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();

    const links = (fixture.nativeElement as HTMLElement).querySelectorAll('nav a');
    expect([...links].map((a) => a.getAttribute('href'))).toEqual(['/', '/players']);
  });
});

describe('Home', () => {
  async function endGameWith(remainingMs: number) {
    TestBed.configureTestingModule({
      imports: [Home],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(Home);
    const http = TestBed.inject(HttpTestingController);
    http
      .expectOne(`${API}/api/games/current`)
      .flush({ id: 7, playerName: 'Bob', minutes: 1, remainingMs, hits: 4 });
    await fixture.whenStable();

    const page = fixture.nativeElement as HTMLElement;
    const text = page.textContent;
    page.querySelector('button')!.click();
    return { text, body: http.expectOne(`${API}/api/games/7/end`).request.body };
  }

  it('discards when ended while the countdown is running', async () => {
    const { text, body } = await endGameWith(59_500);
    expect(text).toContain('1:00');
    expect(body).toEqual({ save: false });
  });

  it('saves when ended after time is up', async () => {
    const { text, body } = await endGameWith(0);
    expect(text).toContain('Time up!');
    expect(body).toEqual({ save: true });
  });
});
