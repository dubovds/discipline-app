import React from 'react';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ActivityIndicator, Text, View } from 'react-native';
import { useApp } from '../context/AppContext';
import { MainScreen } from '../screens/MainScreen';
import { OnboardingScreen } from '../screens/OnboardingScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { PaywallScreen } from '../screens/PaywallScreen';

type RootStackParamList = {
  Onboarding: undefined;
  Main: undefined;
  Settings: undefined;
  Paywall: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const AppLoading = () => (
  <View className="flex-1 items-center justify-center bg-bg">
    <ActivityIndicator size="large" color="#2EEA72" />
    <Text className="mt-3 text-textSecondary">Loading...</Text>
  </View>
);

export const AppNavigator = () => {
  const { state, loading, isTrialExpired } = useApp();

  if (loading) {
    return <AppLoading />;
  }

  const hasCommitments = state.commitments.length > 0;
  const fullLock = isTrialExpired && !state.subscriptionActive;

  return (
    <NavigationContainer theme={DarkTheme}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!hasCommitments ? (
          <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        ) : fullLock ? (
          <Stack.Screen name="Paywall" component={PaywallScreen} />
        ) : (
          <>
            <Stack.Screen name="Main" component={MainScreen} />
            <Stack.Screen name="Settings" component={SettingsScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};
