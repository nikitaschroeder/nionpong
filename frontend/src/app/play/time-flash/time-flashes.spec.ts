import { TestBed } from '@angular/core/testing';
import { Subject } from 'rxjs';
import { TimeChange } from '../../shared/hits-connection';
import { timeFlashes } from './time-flashes';

describe('timeFlashes', () => {
  it('starts empty and gives every change, even an equal one, a new id', () => {
    const timeChanged$ = new Subject<TimeChange>();
    const flash = TestBed.runInInjectionContext(() => timeFlashes({ timeChanged$ }));
    expect(flash()).toBeNull();

    timeChanged$.next({ deltaSeconds: 5 });
    expect(flash()).toEqual({ id: 1, deltaSeconds: 5 });
    timeChanged$.next({ deltaSeconds: 5 });
    expect(flash()).toEqual({ id: 2, deltaSeconds: 5 });
  });
});
