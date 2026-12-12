import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  it('is empty until a hit arrives', async () => {
    TestBed.configureTestingModule({ imports: [App] });
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();

    expect((fixture.nativeElement as HTMLElement).textContent?.trim()).toBe('');
  });
});
