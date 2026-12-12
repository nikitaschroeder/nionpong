import { HttpErrorResponse } from '@angular/common/http';

export function errorMessage(e: HttpErrorResponse): string {
  return e.error?.error ?? 'Cannot reach the server.';
}
