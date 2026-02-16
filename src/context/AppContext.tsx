import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { AppState, AppContextValue, Commitment } from '../types/app';
import { buildDefaultState, hydrateOrInitDefaultState, saveAppState } from '../services/storage';
import { hasAtLeastNDaysPassed, isTrialExpired as isTrialExpiredFn, toLocalDateKey } from '../utils/date';
import {
  getIndividualTaskStreak,
  isDaySuccessful,
  recalculateCurrentStreakFromLogs,
  recalculateLongestStreakIfNeeded,
  recalculateTotalSuccessfulDays,
} from '../utils/metrics';
import { AppStateStatus, AppState as RNAppState } from 'react-native';

const AppContext = createContext<AppContextValue | undefined>(undefined);

const recalculateStateMetrics = (state: AppState, options?: { initializeTotalFromLogs?: boolean }): AppState => {
  const now = new Date();
  const currentStreak = recalculateCurrentStreakFromLogs(state.commitments, state.dailyLogs, now);
  const totalSuccessfulDays = options?.initializeTotalFromLogs
    ? recalculateTotalSuccessfulDays(state.commitments, state.dailyLogs)
    : state.totalSuccessfulDays;

  return {
    ...state,
    currentStreak,
    longestStreak: recalculateLongestStreakIfNeeded(currentStreak, state.longestStreak),
    totalSuccessfulDays,
    lastOpenedDateKey: toLocalDateKey(now),
  };
};

export const AppProvider = ({ children }: { children: React.ReactNode }) => {
  const [state, setState] = useState<AppState>(buildDefaultState());
  const [loading, setLoading] = useState(true);

  const persistState = async (nextState: AppState) => {
    setState(nextState);
    await saveAppState(nextState);
  };

  const refreshMetrics = async () => {
    const recalculated = recalculateStateMetrics(state);
    await persistState(recalculated);
  };

  useEffect(() => {
    let mounted = true;

    const bootstrap = async () => {
      const hydrated = await hydrateOrInitDefaultState();
      const normalized = recalculateStateMetrics(hydrated, { initializeTotalFromLogs: true });

      if (mounted) {
        setState(normalized);
        setLoading(false);
      }

      await saveAppState(normalized);
    };

    void bootstrap();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    let currentStatus: AppStateStatus = RNAppState.currentState;

    const sub = RNAppState.addEventListener('change', (nextStatus) => {
      const fromBackground = currentStatus.match(/inactive|background/) && nextStatus === 'active';
      currentStatus = nextStatus;

      if (fromBackground) {
        void refreshMetrics();
      }
    });

    return () => {
      sub.remove();
    };
  });

  const completeTaskForToday = async (taskId: string) => {
    const today = toLocalDateKey();
    const todayLog = state.dailyLogs[today] ?? {};

    if (todayLog[taskId]) {
      return;
    }

    if (isDaySuccessful(today, state.commitments, state.dailyLogs)) {
      return;
    }

    const wasSuccessful = isDaySuccessful(today, state.commitments, state.dailyLogs);
    const nextLogs = {
      ...state.dailyLogs,
      [today]: {
        ...todayLog,
        [taskId]: true,
      },
    };

    const nowSuccessful = isDaySuccessful(today, state.commitments, nextLogs);
    const nextTotalSuccessfulDays = !wasSuccessful && nowSuccessful
      ? state.totalSuccessfulDays + 1
      : state.totalSuccessfulDays;

    const nextState = recalculateStateMetrics({
      ...state,
      dailyLogs: nextLogs,
      totalSuccessfulDays: nextTotalSuccessfulDays,
    });
    await persistState(nextState);
  };

  const startNewCycle = async (commitments: Commitment[]) => {
    if (!state.startDate || !hasAtLeastNDaysPassed(state.startDate, 21)) {
      return false;
    }

    const nextState = recalculateStateMetrics({
      ...state,
      commitments,
      startDate: toLocalDateKey(),
      dailyLogs: {},
      currentStreak: 0,
    });

    await persistState(nextState);
    return true;
  };

  const setInitialCommitments = async (commitments: Commitment[]) => {
    if (state.commitments.length > 0) {
      return;
    }

    const nextState = recalculateStateMetrics({
      ...state,
      commitments,
      startDate: toLocalDateKey(),
      trialStartDate: state.trialStartDate ?? new Date().toISOString(),
      dailyLogs: {},
    });

    await persistState(nextState);
  };

  const setSubscriptionActive = async (active: boolean) => {
    const nextState = { ...state, subscriptionActive: active };
    await persistState(nextState);
  };

  const value = useMemo<AppContextValue>(
    () => ({
      state,
      loading,
      isTrialExpired: isTrialExpiredFn(state.trialStartDate),
      canStartNewCycle: !!state.startDate && hasAtLeastNDaysPassed(state.startDate, 21),
      completeTaskForToday,
      startNewCycle,
      setInitialCommitments,
      refreshMetrics,
      setSubscriptionActive,
    }),
    [state, loading]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = (): AppContextValue => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used inside AppProvider');
  }

  return context;
};

export const useIndividualTaskStreak = (taskId: string): number => {
  const { state } = useApp();
  return getIndividualTaskStreak(taskId, state.dailyLogs);
};
