import type { DateKey } from '../types/app';

export const toLocalDateKey = (date: Date = new Date()): DateKey => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

export const dateFromDateKey = (dateKey: DateKey): Date => {
  const [year, month, day] = dateKey.split('-').map(Number);
  return new Date(year, (month ?? 1) - 1, day ?? 1, 0, 0, 0, 0);
};

export const getPreviousDateKey = (dateKey: DateKey): DateKey => {
  const date = dateFromDateKey(dateKey);
  date.setDate(date.getDate() - 1);
  return toLocalDateKey(date);
};

export const getLastNDaysKeys = (days: number, from: Date = new Date()): DateKey[] => {
  const output: DateKey[] = [];
  const cursor = new Date(from);

  for (let i = 0; i < days; i += 1) {
    output.unshift(toLocalDateKey(cursor));
    cursor.setDate(cursor.getDate() - 1);
  }

  return output;
};

export const hasAtLeastNDaysPassed = (startDateKey: DateKey, days: number, now: Date = new Date()): boolean => {
  const start = dateFromDateKey(startDateKey);
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffMs = todayStart.getTime() - start.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  return diffDays >= days;
};

export const isTrialExpired = (trialStartDate: string | null, now: Date = new Date()): boolean => {
  if (!trialStartDate) {
    return false;
  }

  const trialStart = new Date(trialStartDate);
  const expiresAt = trialStart.getTime() + 72 * 60 * 60 * 1000;
  return now.getTime() >= expiresAt;
};
