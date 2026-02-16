import React from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { View } from 'react-native';

export const Screen = ({ children }: { children: React.ReactNode }) => (
  <SafeAreaView className="flex-1 bg-bg">
    <View className="flex-1 px-5 py-4">{children}</View>
  </SafeAreaView>
);
