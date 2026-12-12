import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { Navbar } from './navbar';

@Component({ template: '' })
class Page {}

describe('Navbar', () => {
  it('links to every page and marks only the current one', async () => {
    TestBed.configureTestingModule({
      imports: [Navbar],
      providers: [
        provideRouter(['', 'players', 'debug'].map((path) => ({ path, component: Page }))),
      ],
    });
    const fixture = TestBed.createComponent(Navbar);
    await TestBed.inject(Router).navigateByUrl('/players');
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;

    const pills = [...page.querySelectorAll('.navbar-links a')];
    expect(pills.map((a) => a.getAttribute('href'))).toEqual(['/', '/players', '/debug']);
    const current = [...page.querySelectorAll('a[aria-current=page]')];
    expect(current.map((a) => a.textContent!.trim())).toEqual(['Players']);
  });
});
