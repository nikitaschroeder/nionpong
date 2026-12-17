import { toSignal } from '@angular/core/rxjs-interop';
import { scan } from 'rxjs';
import { HitsConnection } from '../../shared/hits-connection';
import { TimeFlashEvent } from './time-flash';

// The latest time change as a new object per event, so that two equal changes in a row still flash twice.
export function timeFlashes(connection: Pick<HitsConnection, 'timeChanged$'>) {
  return toSignal(
    connection.timeChanged$.pipe(
      scan(
        (last, change): TimeFlashEvent => ({
          id: (last?.id ?? 0) + 1,
          deltaSeconds: change.deltaSeconds,
        }),
        null as TimeFlashEvent | null,
      ),
    ),
    { initialValue: null },
  );
}
