import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatButton } from '@angular/material/button';
import { scan } from 'rxjs';
import { HitCount } from '../shared/hit-count/hit-count';
import { HitsConnection } from '../shared/hits-connection';

@Component({
  selector: 'app-debug',
  imports: [HitCount, MatButton],
  providers: [HitsConnection],
  templateUrl: './debug.html',
  styleUrl: './debug.css',
  host: { class: 'page-container' },
})
export class Debug {
  protected readonly connection = inject(HitsConnection);
  private readonly total = toSignal(this.connection.hit$.pipe(scan((count) => count + 1, 0)), {
    initialValue: 0,
  });
  private readonly baseline = signal(0);
  protected readonly hits = computed(() => this.total() - this.baseline());

  protected reset(): void {
    this.baseline.set(this.total());
  }
}
