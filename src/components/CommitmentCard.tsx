import React from 'react';
import { Pressable, Text, View } from 'react-native';
import type { Commitment, DailyLogs } from '../types/app';
import { WeeklyDots } from './WeeklyDots';

export const CommitmentCard = ({
  commitment,
  dailyLogs,
  disabled,
  isDoneToday,
  individualStreak,
  onPress,
}: {
  commitment: Commitment;
  dailyLogs: DailyLogs;
  disabled: boolean;
  isDoneToday: boolean;
  individualStreak: number;
  onPress: () => void;
}) => (
  <Pressable
    className={`mb-3 rounded-2xl border p-4 ${isDoneToday ? 'border-accent bg-card' : 'border-muted bg-card'} ${disabled ? 'opacity-60' : 'opacity-100'}`}
    disabled={disabled}
    onPress={onPress}
  >
    <Text className="text-lg font-semibold text-text">{commitment.title}</Text>
    <View className="mt-3">
      <WeeklyDots taskId={commitment.id} dailyLogs={dailyLogs} />
    </View>
    <Text className="mt-2 text-sm text-textSecondary">Task streak: {individualStreak} day(s)</Text>
  </Pressable>
);
