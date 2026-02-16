import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Screen } from '../components/Screen';
import { CommitmentCard } from '../components/CommitmentCard';
import { useApp, useIndividualTaskStreak } from '../context/AppContext';
import { isDaySuccessful } from '../utils/metrics';
import { toLocalDateKey } from '../utils/date';

type RootStackParamList = {
  Main: undefined;
  Settings: undefined;
};

type Props = NativeStackScreenProps<RootStackParamList, 'Main'>;

const TaskRow = ({
  taskId,
  title,
  done,
  disabled,
  onPress,
}: {
  taskId: string;
  title: string;
  done: boolean;
  disabled: boolean;
  onPress: () => void;
}) => {
  const { state } = useApp();
  const streak = useIndividualTaskStreak(taskId);

  return (
    <CommitmentCard
      commitment={{ id: taskId, title }}
      dailyLogs={state.dailyLogs}
      isDoneToday={done}
      disabled={disabled}
      individualStreak={streak}
      onPress={onPress}
    />
  );
};

export const MainScreen = ({ navigation }: Props) => {
  const { state, completeTaskForToday } = useApp();
  const [showConfetti, setShowConfetti] = useState(false);
  const today = toLocalDateKey();
  const todayLog = state.dailyLogs[today] ?? {};

  const dayLocked = useMemo(
    () => isDaySuccessful(today, state.commitments, state.dailyLogs),
    [today, state.commitments, state.dailyLogs]
  );

  const onComplete = async (taskId: string) => {
    const wasSuccessful = isDaySuccessful(today, state.commitments, state.dailyLogs);
    await completeTaskForToday(taskId);
    const nowSuccessful = isDaySuccessful(today, state.commitments, {
      ...state.dailyLogs,
      [today]: {
        ...(state.dailyLogs[today] ?? {}),
        [taskId]: true,
      },
    });

    if (!wasSuccessful && nowSuccessful) {
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 1800);
    }
  };

  return (
    <Screen>
      <View className="mb-6 flex-row items-center justify-between">
        <View>
          <Text className="text-3xl font-bold text-text">🔥 {state.currentStreak} Days</Text>
          <Text className="text-textSecondary">of Discipline</Text>
        </View>
        <Pressable className="rounded-lg border border-muted px-3 py-2" onPress={() => navigation.navigate('Settings')}>
          <Text className="text-text">Settings</Text>
        </Pressable>
      </View>

      {showConfetti ? (
        <View className="mb-4 rounded-xl border border-accent bg-card p-3">
          <Text className="text-center font-semibold text-accent">All tasks done. Great day.</Text>
        </View>
      ) : null}

      <ScrollView contentContainerClassName="pb-6">
        {state.commitments.map((item) => (
          <TaskRow
            key={item.id}
            taskId={item.id}
            title={item.title}
            done={todayLog[item.id] === true}
            disabled={dayLocked || todayLog[item.id] === true}
            onPress={() => onComplete(item.id)}
          />
        ))}
      </ScrollView>
    </Screen>
  );
};
