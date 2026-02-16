import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { Screen } from '../components/Screen';
import { COMMITMENT_TEMPLATES } from '../constants/commitmentTemplates';
import { useApp } from '../context/AppContext';
import type { Commitment } from '../types/app';

export const OnboardingScreen = () => {
  const { setInitialCommitments } = useApp();
  const [selected, setSelected] = useState<string[]>([]);
  const [custom, setCustom] = useState('');

  const canSubmit = selected.length >= 1 && selected.length <= 3;

  const allOptions = useMemo(() => {
    const pool = [...COMMITMENT_TEMPLATES, ...selected.filter((s) => !COMMITMENT_TEMPLATES.includes(s))];
    return Array.from(new Set(pool));
  }, [selected]);

  const toggle = (title: string) => {
    setSelected((prev) => {
      if (prev.includes(title)) {
        return prev.filter((item) => item !== title);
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

  const onConfirm = async () => {
    const commitments: Commitment[] = selected.map((title, index) => ({
      id: `${Date.now()}-${index}`,
      title,
    }));
    await setInitialCommitments(commitments);
  };

  return (
    <Screen>
      <Text className="text-3xl font-bold text-text">Discipline</Text>
      <Text className="mt-2 text-base text-textSecondary">Pick 1-3 commitments for the next 21 days.</Text>

      <ScrollView className="mt-6" contentContainerClassName="pb-8">
        {allOptions.map((title) => {
          const active = selected.includes(title);
          return (
            <Pressable
              key={title}
              className={`mb-3 rounded-xl border px-4 py-3 ${active ? 'border-accent bg-card' : 'border-muted bg-card'}`}
              onPress={() => toggle(title)}
            >
              <Text className="text-base text-text">{title}</Text>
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
          <Pressable
            className="items-center justify-center rounded-xl bg-muted px-4"
            onPress={addCustom}
          >
            <Text className="text-text">Add</Text>
          </Pressable>
        </View>

        <Text className="mt-4 text-sm text-danger">You can't change commitments for 21 days.</Text>
      </ScrollView>

      <Pressable
        className={`rounded-xl px-4 py-4 ${canSubmit ? 'bg-accent' : 'bg-muted'}`}
        disabled={!canSubmit}
        onPress={onConfirm}
      >
        <Text className={`text-center font-semibold ${canSubmit ? 'text-black' : 'text-textSecondary'}`}>
          Confirm commitments
        </Text>
      </Pressable>
    </Screen>
  );
};
