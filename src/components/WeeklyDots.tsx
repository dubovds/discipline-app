import React from 'react';
import { View } from 'react-native';
import type { DailyLogs } from '../types/app';
import { getLastNDaysKeys } from '../utils/date';

export const WeeklyDots = ({ taskId, dailyLogs }: { taskId: string; dailyLogs: DailyLogs }) => {
  const keys = getLastNDaysKeys(7);

  return (
    <View className="flex-row gap-2">
      {keys.map((key) => {
        const done = dailyLogs[key]?.[taskId] === true;
        return (
          <View
            key={`${taskId}-${key}`}
            className={`h-2.5 w-2.5 rounded-full ${done ? 'bg-accent' : 'bg-muted'}`}
          />
        );
      })}
    </View>
  );
};
