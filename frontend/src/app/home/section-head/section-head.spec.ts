import { TestBed } from '@angular/core/testing';
import { SectionHead } from './section-head';

describe('SectionHead', () => {
  it('shows the title and the text', async () => {
    const fixture = TestBed.createComponent(SectionHead);
    fixture.componentRef.setInput('title', 'Pick a game');
    fixture.componentRef.setInput('text', 'Minute Rush is the real game.');
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    expect(page.querySelector('h2')!.textContent).toBe('Pick a game');
    expect(page.querySelector('p')!.textContent).toBe('Minute Rush is the real game.');
  });
});
