import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { routes } from './app.routes';
import { LastBreath } from './play/last-breath/last-breath';
import { NoGame } from './play/no-game/no-game';
import { MinuteRush } from './play/minute-rush/minute-rush';

describe('routes', () => {
  it.each([
    ['/play/minute%20rush', MinuteRush],
    ['/play/last%20breath', LastBreath],
    ['/play/dummy-a', NoGame],
  ])('shows the right page for %s', async (url, page) => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    const router = TestBed.inject(Router);
    await router.navigateByUrl(url);
    expect(router.routerState.snapshot.root.firstChild!.component).toBe(page);
  });
});
