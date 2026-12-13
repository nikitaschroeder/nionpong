import { toSignal } from '@angular/core/rxjs-interop';
import { Signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';

// The player id of ?player=<id>, undefined when missing or not a positive whole number.
export function playerParam(route: ActivatedRoute): Signal<number | undefined> {
  return toSignal(
    route.queryParamMap.pipe(
      map((params) => {
        const id = Number(params.get('player'));
        return Number.isInteger(id) && id > 0 ? id : undefined;
      }),
    ),
  );
}
