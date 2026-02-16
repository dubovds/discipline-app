import {
  getIndividualTaskStreak,
  isDaySuccessful,
  recalculateCurrentStreakFromLogs,
  recalculateLongestStreakIfNeeded,
  recalculateTotalSuccessfulDays,
} from '../utils/metrics';
import { hasAtLeastNDaysPassed, isTrialExpired } from '../utils/date';
import type { Commitment, DailyLogs } from '../types/app';

const commitments: Commitment[] = [
  { id: '1', title: 'Read' },
  { id: '2', title: 'Workout' },
];

describe('metrics', () => {
  it('requires 100% completion for day success', () => {
    const logs: DailyLogs = {
      '2026-02-10': { '1': true },
    };

    expect(isDaySuccessful('2026-02-10', commitments, logs)).toBe(false);
  });

  it('recalculates current streak using consecutive successful days', () => {
    const logs: DailyLogs = {
      '2026-02-09': { '1': true, '2': true },
      '2026-02-10': { '1': true, '2': true },
      '2026-02-11': { '1': true, '2': true },
    };

    const now = new Date(2026, 1, 11, 10, 0, 0);
    expect(recalculateCurrentStreakFromLogs(commitments, logs, now)).toBe(3);
  });

  it('returns previous streak during unfinished today', () => {
    const logs: DailyLogs = {
      '2026-02-10': { '1': true, '2': true },
      '2026-02-11': { '1': true },
    };

    const now = new Date(2026, 1, 11, 12, 0, 0);
    expect(recalculateCurrentStreakFromLogs(commitments, logs, now)).toBe(1);
  });

  it('counts total successful days over lifetime', () => {
    const logs: DailyLogs = {
      '2026-02-10': { '1': true, '2': true },
      '2026-02-11': { '1': true },
      '2026-02-12': { '1': true, '2': true },
    };

    expect(recalculateTotalSuccessfulDays(commitments, logs)).toBe(2);
  });

  it('updates longest streak only when exceeded', () => {
    expect(recalculateLongestStreakIfNeeded(5, 3)).toBe(5);
    expect(recalculateLongestStreakIfNeeded(2, 4)).toBe(4);
  });

  it('calculates individual task streak', () => {
    const logs: DailyLogs = {
      '2026-02-09': { '1': true },
      '2026-02-10': { '1': true },
      '2026-02-11': { '1': true },
    };

    const now = new Date(2026, 1, 11, 10, 0, 0);
    expect(getIndividualTaskStreak('1', logs, now)).toBe(3);
  });
});

describe('rules', () => {
  it('trial expires exactly at 72-hour mark', () => {
    const start = new Date(2026, 1, 10, 9, 0, 0).toISOString();
    const before = new Date(2026, 1, 13, 8, 59, 59);
    const at = new Date(2026, 1, 13, 9, 0, 0);

    expect(isTrialExpired(start, before)).toBe(false);
    expect(isTrialExpired(start, at)).toBe(true);
  });

  it('allows new cycle after 21 full days', () => {
    expect(hasAtLeastNDaysPassed('2026-02-01', 21, new Date(2026, 1, 22, 0, 1, 0))).toBe(true);
    expect(hasAtLeastNDaysPassed('2026-02-01', 21, new Date(2026, 1, 21, 23, 59, 0))).toBe(false);
  });
});
