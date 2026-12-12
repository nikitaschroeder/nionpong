import { TestBed } from '@angular/core/testing';
import { MatIconRegistry } from '@angular/material/icon';
import { firstValueFrom } from 'rxjs';
import { provideIcons } from './icons';

describe('provideIcons', () => {
  it.each(['add', 'check', 'edit', 'groups'])('registers the %s icon', async (name) => {
    TestBed.configureTestingModule({ providers: [provideIcons()] });
    const icon = await firstValueFrom(TestBed.inject(MatIconRegistry).getNamedSvgIcon(name));
    expect(icon.querySelector('path')!.getAttribute('d')).not.toBe('');
  });
});
