import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { playerParam } from './player-param';

describe('playerParam', () => {
  it('reads a positive whole number and rejects everything else', () => {
    const params = new BehaviorSubject(convertToParamMap({ player: '7' }));
    const route = { queryParamMap: params } as unknown as ActivatedRoute;
    const id = TestBed.runInInjectionContext(() => playerParam(route));
    expect(id()).toBe(7);
    for (const bad of ['abc', '0', '-1', '1.5', '']) {
      params.next(convertToParamMap({ player: bad }));
      expect(id()).toBeUndefined();
    }
    params.next(convertToParamMap({}));
    expect(id()).toBeUndefined();
  });
});
