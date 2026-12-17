import { TestBed } from '@angular/core/testing';
import { ModeLobby } from './mode-lobby';

describe('ModeLobby', () => {
  it('names the mode and explains it', async () => {
    const fixture = TestBed.createComponent(ModeLobby);
    fixture.componentRef.setInput('mode', 'last breath');
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;

    expect(page.querySelector('h1')!.textContent).toBe('Last Breath');
    expect(page.querySelector('.lead')!.textContent).toContain('time you survive');
  });
});
