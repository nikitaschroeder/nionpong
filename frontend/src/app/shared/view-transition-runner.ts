import { ApplicationRef, inject, Injectable } from '@angular/core';

// Runs a change of the page inside a view transition, or plainly without the API or with
// reduced motion. Errors of the update reach the caller.
@Injectable({ providedIn: 'root' })
export class ViewTransitionRunner {
  private readonly app = inject(ApplicationRef);

  async run(update: () => Promise<unknown>): Promise<void> {
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      await update();
      return;
    }
    const transition = document.startViewTransition(async () => {
      await update();
      // The transition takes its "after" picture when this returns, so draw the page first.
      this.app.tick();
    });
    await transition.updateCallbackDone;
  }
}
