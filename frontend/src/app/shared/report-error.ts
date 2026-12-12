import { HttpErrorResponse } from '@angular/common/http';
import { catchError, EMPTY, MonoTypeOperatorFunction } from 'rxjs';

// Reports a failed request and carries on without a value.
export function reportError<T>(
  report: (e: HttpErrorResponse) => void,
): MonoTypeOperatorFunction<T> {
  return catchError((e: HttpErrorResponse) => {
    report(e);
    return EMPTY;
  });
}
