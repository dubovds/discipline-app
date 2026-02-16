import AsyncStorage from '@react-native-async-storage/async-storage';
import { STATE_VERSION, STORAGE_KEYS } from '../constants/storage';
import { toLocalDateKey } from '../utils/date';
import type { AppState } from '../types/app';

export const buildDefaultState = (): AppState => ({
  version: STATE_VERSION,
  commitments: [],
  startDate: null,
  trialStartDate: null,
  subscriptionActive: false,
  currentStreak: 0,
  longestStreak: 0,
  totalSuccessfulDays: 0,
  dailyLogs: {},
  lastOpenedDateKey: toLocalDateKey(),
});

export const loadAppState = async (): Promise<AppState | null> => {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.appState);
  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw) as AppState;
  } catch {
    return null;
  }
};

export const saveAppState = async (state: AppState): Promise<void> => {
  await AsyncStorage.setItem(STORAGE_KEYS.appState, JSON.stringify(state));
};

export const hydrateOrInitDefaultState = async (): Promise<AppState> => {
  const existing = await loadAppState();
  if (!existing || existing.version !== STATE_VERSION) {
    const fallback = buildDefaultState();
    await saveAppState(fallback);
    return fallback;
  }

  return existing;
};
