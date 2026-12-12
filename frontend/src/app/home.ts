import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { HubConnection, HubConnectionBuilder } from '@microsoft/signalr';
import { catchError, EMPTY, Subject, switchMap } from 'rxjs';
import { API, GameState, LeaderboardEntry, Player } from './api';

@Component({
  selector: 'app-home',
  imports: [FormsModule],
  templateUrl: './home.html',
})
export class Home {
  private readonly http = inject(HttpClient);
  private readonly refresh$ = new Subject<void>();
  private deadline = 0;

  // undefined until the server has answered, so the idle form does not flash during a game.
  protected readonly game = signal<GameState | null | undefined>(undefined);
  protected readonly players = signal<Player[]>([]);
  protected readonly leaderboard = signal<LeaderboardEntry[]>([]);
  protected readonly playerId = signal<number | null>(null);
  protected readonly minutes = signal<number | null>(1);
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  protected readonly remainingMs = signal(0);
  protected readonly timeUp = computed(() => this.remainingMs() === 0);
  protected readonly clock = computed(() => {
    const s = Math.ceil(this.remainingMs() / 1000);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  });
  protected readonly canStart = computed(() => {
    const minutes = this.minutes();
    return (
      this.playerId() !== null && minutes !== null && Number.isInteger(minutes) && minutes >= 1
    );
  });

  constructor() {
    // switchMap drops older answers so a late response cannot overwrite a newer state.
    this.refresh$
      .pipe(
        switchMap(() =>
          this.http
            .get<GameState | null>(`${API}/api/games/current`)
            .pipe(catchError((e) => this.fail(e))),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((game) => this.apply(game));
    this.refresh$.next();

    const connection: HubConnection = new HubConnectionBuilder()
      .withUrl(`${API}/hubs/hits`)
      .withAutomaticReconnect()
      .build();
    connection.on('HitReceived', () => this.refresh$.next());
    connection.onreconnected(() => this.refresh$.next());
    connection
      .start()
      .then(() => this.refresh$.next())
      .catch((err) => console.error('SignalR connect failed', err));

    // performance.now() is monotonic; the server's clock is never compared with ours.
    const timer = setInterval(() => this.tick(), 200);
    inject(DestroyRef).onDestroy(() => {
      clearInterval(timer);
      connection.stop();
    });
  }

  protected start(): void {
    this.send(`${API}/api/games`, { playerId: this.playerId(), minutes: this.minutes() });
  }

  protected end(gameId: number): void {
    this.send(`${API}/api/games/${gameId}/end`, { save: this.timeUp() });
  }

  private send(url: string, body: object): void {
    this.busy.set(true);
    this.error.set('');
    this.http.post(url, body).subscribe({
      next: () => this.refresh$.next(),
      error: (e: HttpErrorResponse) => {
        this.fail(e);
        this.refresh$.next();
      },
    });
  }

  private apply(game: GameState | null): void {
    this.busy.set(false);
    this.deadline = performance.now() + (game?.remainingMs ?? 0);
    this.remainingMs.set(game?.remainingMs ?? 0);
    this.game.set(game);
    if (!game) this.loadIdle();
  }

  private loadIdle(): void {
    this.http.get<Player[]>(`${API}/api/players`).subscribe({
      next: (p) => this.players.set(p),
      error: (e) => this.fail(e),
    });
    this.http.get<LeaderboardEntry[]>(`${API}/api/leaderboard`).subscribe({
      next: (l) => this.leaderboard.set(l),
      error: (e) => this.fail(e),
    });
  }

  private tick(): void {
    if (this.timeUp()) return;
    this.remainingMs.set(Math.max(0, this.deadline - performance.now()));
    // Fetch the final count once when the countdown reaches zero.
    if (this.timeUp()) this.refresh$.next();
  }

  private fail(e: HttpErrorResponse) {
    this.busy.set(false);
    this.error.set(e.error?.error ?? 'Cannot reach the server.');
    return EMPTY;
  }
}
