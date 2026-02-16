import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Screen } from '../components/Screen';
import { useApp } from '../context/AppContext';
import { COMMITMENT_TEMPLATES } from '../constants/commitmentTemplates';
import type { Commitment } from '../types/app';

type RootStackParamList = {
  Main: undefined;
  Settings: undefined;
};

type Props = NativeStackScreenProps<RootStackParamList, 'Settings'>;

const Metric = ({ label, value }: { label: string; value: number }) => (
  <View className="mb-3 rounded-xl border border-muted bg-card p-4">
    <Text className="text-sm text-textSecondary">{label}</Text>
    <Text className="mt-1 text-2xl font-semibold text-text">{value}</Text>
  </View>
);

export const SettingsScreen = ({ navigation }: Props) => {
  const { state, canStartNewCycle, startNewCycle } = useApp();
  const [showCycleBuilder, setShowCycleBuilder] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [custom, setCustom] = useState('');

  const canSubmit = selected.length >= 1 && selected.length <= 3;

  const options = useMemo(() => {
    const pool = [...COMMITMENT_TEMPLATES, ...selected.filter((s) => !COMMITMENT_TEMPLATES.includes(s))];
    return Array.from(new Set(pool));
  }, [selected]);

  const toggle = (title: string) => {
    setSelected((prev) => {
      if (prev.includes(title)) {
        return prev.filter((i) => i !== title);
      }
      if (prev.length >= 3) {
        return prev;
      }
      return [...prev, title];
    });
  };

  const addCustom = () => {
    const value = custom.trim();
    if (!value || selected.length >= 3) {
      return;
    }
    setSelected((prev) => (prev.includes(value) ? prev : [...prev, value]));
    setCustom('');
  };

  const submit = async () => {
    const commitments: Commitment[] = selected.map((title, index) => ({
      id: `${Date.now()}-${index}`,
      title,
    }));

    const ok = await startNewCycle(commitments);
    if (ok) {
      navigation.goBack();
    }
  };

  return (
    <Screen>
      <View className="mb-5 flex-row items-center justify-between">
        <Text className="text-3xl font-bold text-text">Settings</Text>
        <Pressable className="rounded-lg border border-muted px-3 py-2" onPress={() => navigation.goBack()}>
          <Text className="text-text">Back</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerClassName="pb-8">
        <Metric label="Total Successful Days" value={state.totalSuccessfulDays} />
        <Metric label="Current Streak" value={state.currentStreak} />
        <Metric label="Longest Streak" value={state.longestStreak} />

        <Pressable
          className={`mt-3 rounded-xl px-4 py-4 ${canStartNewCycle ? 'bg-accent' : 'bg-muted'}`}
          disabled={!canStartNewCycle}
          onPress={() => setShowCycleBuilder((v) => !v)}
        >
          <Text className={`text-center font-semibold ${canStartNewCycle ? 'text-black' : 'text-textSecondary'}`}>
            Start New Cycle
          </Text>
        </Pressable>

        {!canStartNewCycle ? (
          <Text className="mt-2 text-center text-sm text-textSecondary">Available after 21 full days.</Text>
        ) : null}

        {showCycleBuilder ? (
          <View className="mt-6">
            <Text className="mb-3 text-lg font-semibold text-text">Pick new commitments (1-3)</Text>
            {options.map((title) => {
              const active = selected.includes(title);
              return (
                <Pressable
                  key={title}
                  className={`mb-3 rounded-xl border px-4 py-3 ${active ? 'border-accent bg-card' : 'border-muted bg-card'}`}
                  onPress={() => toggle(title)}
                >
                  <Text className="text-text">{title}</Text>
                </Pressable>
              );
            })}

            <View className="mt-2 flex-row gap-2">
              <TextInput
                value={custom}
                onChangeText={setCustom}
                placeholder="Custom commitment"
                placeholderTextColor="#8A8A8A"
                className="flex-1 rounded-xl border border-muted bg-card px-4 py-3 text-text"
              />
              <Pressable className="items-center justify-center rounded-xl bg-muted px-4" onPress={addCustom}>
                <Text className="text-text">Add</Text>
              </Pressable>
            </View>

            <Pressable
              className={`mt-4 rounded-xl px-4 py-4 ${canSubmit ? 'bg-accent' : 'bg-muted'}`}
              disabled={!canSubmit}
              onPress={submit}
            >
              <Text className={`text-center font-semibold ${canSubmit ? 'text-black' : 'text-textSecondary'}`}>
                Confirm New Cycle
              </Text>
            </Pressable>
          </View>
        ) : null}
      </ScrollView>
    </Screen>
  );
};
