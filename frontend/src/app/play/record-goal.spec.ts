import { LeaderboardEntry } from '../shared/api';
import { recordGoal } from './record-goal';

const entry = (playerId: number, playerName: string, score: number): LeaderboardEntry => ({
  playerId,
  playerName,
  score,
});

describe('recordGoal', () => {
  const board = [entry(2, 'Bob', 31), entry(1, 'Ann', 20), entry(3, 'Cy', 5)];

  it('has no record before the first saved game', () => {
    expect(recordGoal([], 1, 0)).toEqual({ kind: 'none' });
  });

  it('takes the first entry as the best and asks for one more than the record', () => {
    expect(recordGoal(board, 1, 17)).toEqual({
      kind: 'chase',
      holder: 'Bob',
      record: 31,
      toBeat: 15,
    });
  });

  it('knows when the player holds the record', () => {
    expect(recordGoal(board, 2, 10)).toEqual({ kind: 'own', record: 31 });
  });

  it('is beaten only above the record, also for the holder', () => {
    expect(recordGoal(board, 1, 31)).toMatchObject({ kind: 'chase', toBeat: 1 });
    expect(recordGoal(board, 1, 32)).toEqual({ kind: 'beaten', record: 31 });
    expect(recordGoal(board, 2, 32)).toEqual({ kind: 'beaten', record: 31 });
  });
});
