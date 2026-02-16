import { getPreviousDateKey, toLocalDateKey } from './date';
import type { Commitment, DailyLogs, DateKey } from '../types/app';

const allCommitmentIds = (commitments: Commitment[]): string[] => commitments.map((c) => c.id);

export const isDaySuccessful = (
  dateKey: DateKey,
  commitments: Commitment[],
  dailyLogs: DailyLogs
): boolean => {
  if (commitments.length === 0) {
    return false;
  }

  const log = dailyLogs[dateKey] ?? {};
  return allCommitmentIds(commitments).every((id) => log[id] === true);
};

export const recalculateTotalSuccessfulDays = (
  commitments: Commitment[],
  dailyLogs: DailyLogs
): number => Object.keys(dailyLogs).filter((dateKey) => isDaySuccessful(dateKey, commitments, dailyLogs)).length;

export const recalculateCurrentStreakFromLogs = (
  commitments: Commitment[],
  dailyLogs: DailyLogs,
  now: Date = new Date()
): number => {
  if (commitments.length === 0) {
    return 0;
  }

  const today = toLocalDateKey(now);
  let anchor = today;

  if (!isDaySuccessful(today, commitments, dailyLogs)) {
    anchor = getPreviousDateKey(today);
    if (!isDaySuccessful(anchor, commitments, dailyLogs)) {
      return 0;
    }
  }

  let streak = 0;
  let cursor = anchor;

  while (isDaySuccessful(cursor, commitments, dailyLogs)) {
    streak += 1;
    cursor = getPreviousDateKey(cursor);
  }

  return streak;
};

export const recalculateLongestStreakIfNeeded = (currentStreak: number, longestStreak: number): number =>
  Math.max(currentStreak, longestStreak);

export const getIndividualTaskStreak = (
  taskId: string,
  dailyLogs: DailyLogs,
  now: Date = new Date()
): number => {
  let streak = 0;
  let cursor = toLocalDateKey(now);

  if ((dailyLogs[cursor] ?? {})[taskId] !== true) {
    cursor = getPreviousDateKey(cursor);
  }

  while ((dailyLogs[cursor] ?? {})[taskId] === true) {
    streak += 1;
    cursor = getPreviousDateKey(cursor);
  }

  return streak;
};
