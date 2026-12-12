import { HttpErrorResponse } from '@angular/common/http';
import { defaultIfEmpty, firstValueFrom, of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { reportError } from './report-error';

describe('reportError', () => {
  it('passes values through', async () => {
    const report = vi.fn();
    expect(await firstValueFrom(of(1).pipe(reportError(report)))).toBe(1);
    expect(report).not.toHaveBeenCalled();
  });

  it('reports a failure and completes without a value', async () => {
    const report = vi.fn();
    const error = new HttpErrorResponse({ status: 500 });
    const failed$ = throwError(() => error).pipe(reportError(report), defaultIfEmpty('empty'));
    expect(await firstValueFrom(failed$)).toBe('empty');
    expect(report).toHaveBeenCalledWith(error);
  });
});
