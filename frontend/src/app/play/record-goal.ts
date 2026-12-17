import { LeaderboardEntry } from '../shared/api';

export type RecordGoal =
  | { kind: 'none' }
  | { kind: 'own'; record: number }
  | { kind: 'chase'; holder: string; record: number; toBeat: number }
  | { kind: 'beaten'; record: number };

// What a running game is chasing: the best saved score, in hits or seconds.
export function recordGoal(
  entries: LeaderboardEntry[],
  playerId: number,
  current: number,
): RecordGoal {
  // Entries come best first from the server.
  const best = entries[0];
  if (best === undefined) return { kind: 'none' };
  if (current > best.score) return { kind: 'beaten', record: best.score };
  if (best.playerId === playerId) return { kind: 'own', record: best.score };
  return {
    kind: 'chase',
    holder: best.playerName,
    record: best.score,
    toBeat: best.score - current + 1,
  };
}
