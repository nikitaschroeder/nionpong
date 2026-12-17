import { GameModeKey, LASTBREATH_MODE, SURVIVAL_MODE, MINUTE_RUSH_MODE } from '../shared/game-mode';

export interface Rule {
  value: string;
  label: string;
  // A rule that costs time.
  bad?: boolean;
}

interface ModeRules {
  title: string;
  explanation: string;
  startSeconds: number | null;
  anyCupSeconds: number | null;
  // The red cup (negative) or the green cup (positive).
  specialDeltaSeconds: number | null;
  moveIntervalSeconds: number | null;
}

// The only place the numbers of the rules live on this side; the server has the real ones.
export const MODE_RULES: Record<GameModeKey, ModeRules> = {
  [MINUTE_RUSH_MODE]: {
    title: 'Minute Rush',
    explanation: 'Hit as many cups as you can in one minute. Your score is your hits.',
    startSeconds: null,
    anyCupSeconds: null,
    specialDeltaSeconds: null,
    moveIntervalSeconds: null,
  },
  [SURVIVAL_MODE]: {
    title: 'Survival',
    explanation: 'Stay alive as long as you can. Your score is the time you survive.',
    startSeconds: 30,
    anyCupSeconds: 3,
    specialDeltaSeconds: -5,
    moveIntervalSeconds: 5,
  },
  [LASTBREATH_MODE]: {
    title: 'Last Breath',
    explanation: 'Keep the clock alive with the green cup. Your score is the time you survive.',
    startSeconds: 60,
    anyCupSeconds: 1,
    specialDeltaSeconds: 5,
    moveIntervalSeconds: 5,
  },
};

// Every Minute Rush game lasts this long; mirrors RankedMinutes in backend RankedGames.cs.
export const MINUTE_RUSH_MINUTES = 1;

export const signedSeconds = (seconds: number) =>
  `${seconds < 0 ? '−' : '+'}${Math.abs(seconds)} s`;

function specialName(mode: GameModeKey): string {
  return mode === SURVIVAL_MODE ? 'red' : 'green';
}

// The two rules that change the clock, shown beside it.
export function cupRules(mode: GameModeKey): Rule[] {
  const { anyCupSeconds, specialDeltaSeconds } = MODE_RULES[mode];
  if (anyCupSeconds === null || specialDeltaSeconds === null) return [];
  return [
    { value: signedSeconds(anyCupSeconds), label: 'any cup' },
    {
      value: signedSeconds(specialDeltaSeconds),
      label: `${specialName(mode)} cup`,
      bad: specialDeltaSeconds < 0,
    },
  ];
}

// The rules as numbers, in the order of the rule bar.
export function ruleLabels(mode: GameModeKey): Rule[] {
  const { startSeconds, moveIntervalSeconds } = MODE_RULES[mode];
  if (startSeconds === null || moveIntervalSeconds === null) {
    return [
      { value: `${MINUTE_RUSH_MINUTES} min`, label: 'game length' },
      { value: '1 hit', label: 'for every cup' },
    ];
  }
  const [any, special] = cupRules(mode);
  return [
    { value: `${startSeconds} s`, label: 'to start' },
    { ...any, label: 'for any cup' },
    { ...special, label: `for the ${specialName(mode)} cup` },
    { value: `${moveIntervalSeconds} s`, label: `until the ${specialName(mode)} cup moves` },
  ];
}

// The line under the cups.
export function caption(mode: GameModeKey, specialCup: number | null): string {
  if (mode === MINUTE_RUSH_MODE) return 'Every cup counts the same.';
  if (specialCup === null) return '';
  if (mode === SURVIVAL_MODE) return `Avoid cup ${specialCup}.`;
  return `Hit cup ${specialCup} for ${signedSeconds(MODE_RULES[mode].specialDeltaSeconds!)}.`;
}
