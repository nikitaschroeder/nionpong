import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { ViewTransitionRunner } from './view-transition-runner';

describe('ViewTransitionRunner', () => {
  const doc = document as unknown as { startViewTransition?: unknown };
  afterEach(() => {
    delete doc.startViewTransition;
    vi.unstubAllGlobals();
  });

  const stubMotion = (reduced: boolean) =>
    vi.stubGlobal('matchMedia', () => ({ matches: reduced }));
  const runner = () => TestBed.inject(ViewTransitionRunner);

  it('just runs the update without the API', async () => {
    stubMotion(false);
    const update = vi.fn().mockResolvedValue(undefined);
    await runner().run(update);
    expect(update).toHaveBeenCalledOnce();
  });

  it('skips the transition with reduced motion', async () => {
    stubMotion(true);
    const start = vi.fn();
    doc.startViewTransition = start;
    const update = vi.fn().mockResolvedValue(undefined);
    await runner().run(update);
    expect(update).toHaveBeenCalledOnce();
    expect(start).not.toHaveBeenCalled();
  });

  it('runs the update inside the transition', async () => {
    stubMotion(false);
    const tick = vi.spyOn(TestBed.inject(ApplicationRef), 'tick');
    let done!: Promise<void>;
    doc.startViewTransition = (callback: () => Promise<void>) => {
      done = callback();
      return { updateCallbackDone: done };
    };
    const update = vi.fn().mockResolvedValue(undefined);
    await runner().run(update);
    expect(update).toHaveBeenCalledOnce();
    expect(tick).toHaveBeenCalled();
  });

  it('passes an error of the update on', async () => {
    stubMotion(false);
    doc.startViewTransition = (callback: () => Promise<void>) => ({
      updateCallbackDone: callback(),
    });
    await expect(runner().run(() => Promise.reject(new Error('nope')))).rejects.toThrow('nope');
  });
});
