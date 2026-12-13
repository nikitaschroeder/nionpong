import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NoGame } from './no-game';

describe('NoGame', () => {
  it('says so and links home', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(NoGame);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;

    expect(page.textContent).toContain('This mode has no game yet');
    expect(page.querySelector('a')!.getAttribute('href')).toBe('/');
  });
});
