import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { routes } from './app.routes';
import { NoGame } from './play/no-game/no-game';
import { Timed } from './play/timed/timed';

describe('routes', () => {
  it.each([
    ['/play/timed', Timed],
    ['/play/dummy-a', NoGame],
  ])('shows the right page for %s', async (url, page) => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    const router = TestBed.inject(Router);
    await router.navigateByUrl(url);
    expect(router.routerState.snapshot.root.firstChild!.component).toBe(page);
  });
});
