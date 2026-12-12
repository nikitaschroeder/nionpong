import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { App } from './app';

describe('App', () => {
  it('posts a hit and shows the response', async () => {
    TestBed.configureTestingModule({
      imports: [App],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(App);
    const el = fixture.nativeElement as HTMLElement;
    el.querySelector('button')!.click();

    const req = TestBed.inject(HttpTestingController).expectOne('http://localhost:5215/api/hits');
    expect(req.request.body).toEqual({ cupId: 1 });
    req.flush({ id: 1, cupId: 1 });
    await fixture.whenStable();

    expect(el.querySelector('pre')?.textContent).toContain('"cupId":1');
  });
});
