export type DateKey = string;

export type Commitment = {
  id: string;
  title: string;
};

export type DailyLogs = Record<DateKey, Record<string, boolean>>;

export type AppState = {
  version: number;
  commitments: Commitment[];
  startDate: DateKey | null;
  trialStartDate: string | null;
  subscriptionActive: boolean;
  currentStreak: number;
  longestStreak: number;
  totalSuccessfulDays: number;
  dailyLogs: DailyLogs;
  lastOpenedDateKey: DateKey | null;
};

export type AppContextValue = {
  state: AppState;
  loading: boolean;
  isTrialExpired: boolean;
  canStartNewCycle: boolean;
  completeTaskForToday: (taskId: string) => Promise<void>;
  startNewCycle: (commitments: Commitment[]) => Promise<boolean>;
  setInitialCommitments: (commitments: Commitment[]) => Promise<void>;
  refreshMetrics: () => Promise<void>;
  setSubscriptionActive: (active: boolean) => Promise<void>;
};
