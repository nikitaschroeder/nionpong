import { HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { firstValueFrom, Observable, startWith, Subject, switchMap } from 'rxjs';
import { PlayerSummary } from '../shared/api';
import { errorMessage } from '../shared/error-message';
import { PlayerApi } from '../shared/player-api';
import { reportError } from '../shared/report-error';

@Injectable()
export class PlayerRoster {
  private readonly api = inject(PlayerApi);
  private readonly reload$ = new Subject<void>();
  private readonly status = signal('');

  readonly message = this.status.asReadonly();
  // switchMap so that the list asked for after a save replaces an older, still pending one.
  readonly players = toSignal(
    this.reload$.pipe(
      startWith(undefined),
      switchMap(() => this.api.list().pipe(reportError((e) => this.fail(e)))),
    ),
    { initialValue: [] as PlayerSummary[] },
  );

  add(name: string): Promise<boolean> {
    return this.save(this.api.add(name));
  }

  rename(id: number, name: string): Promise<boolean> {
    return this.save(this.api.rename(id, name));
  }

  private async save(request: Observable<unknown>): Promise<boolean> {
    this.status.set('');
    try {
      await firstValueFrom(request);
    } catch (e) {
      this.fail(e as HttpErrorResponse);
      return false;
    }
    this.status.set('Saved.');
    this.reload$.next();
    return true;
  }

  private fail(e: HttpErrorResponse): void {
    this.status.set(errorMessage(e));
  }
}
