# Discipline iOS MVP - Development Task Breakdown

## 0. Confirmed Decisions

- UI language: English only
- Stack: React Native + Expo (managed workflow)
- Navigation: full stack via React Navigation
- State management: hooks + context (minimal)
- Styling: Tailwind (NativeWind)
- `individual streak` is required for each task
- `no undo` is absolute (once marked done for a day, cannot be reverted)
- Day boundary: strict device local date
- Trial: exactly 72 hours from `trialStartDate`
- `Start New Cycle`: available any time after 21 days
- CI: not required for now
- Formal autotests: Jest included in MVP
- Post-trial behavior: full app lock when trial expired and subscription inactive

## 1. Project Bootstrap

1. Create Expo project scaffold (`TypeScript` template).
2. Install and configure React Navigation dependencies.
3. Add AsyncStorage package.
4. Add StoreKit/IAP dependency compatible with Expo managed workflow.
5. Add NativeWind/Tailwind dependencies and base config.
6. Create base folder structure:
   - `src/navigation`
   - `src/screens`
   - `src/components`
   - `src/context`
   - `src/services`
   - `src/utils`
   - `src/types`
7. Set up a dark theme constants file (colors, spacing, typography).
8. Add app-wide safe area and status bar setup.

## 2. Domain Models and Storage Contracts

1. Define TypeScript types for:
   - `Commitment`
   - `DailyLog`
   - `AppMetrics`
   - `SubscriptionState`
   - `AppState`
2. Define date utility contract (`YYYY-MM-DD` local date key).
3. Create AsyncStorage keys/constants.
4. Implement storage service:
   - `loadAppState`
   - `saveAppState`
   - `hydrateOrInitDefaultState`
5. Add migration/version field in state shape for future compatibility.

## 3. Core Logic Utilities

1. Implement helper: get current local date key.
2. Implement helper: detect date change between app sessions.
3. Implement helper: `isDaySuccessful(date)` (all active tasks done).
4. Implement helper: `recalculateCurrentStreakFromLogs`.
5. Implement helper: `recalculateLongestStreakIfNeeded`.
6. Implement helper: `recalculateTotalSuccessfulDays`.
7. Implement helper: `getIndividualTaskStreak(taskId)` using consecutive successful task completions by day.
8. Implement helper: check 21-day lock (`canStartNewCycle`).
9. Implement helper: check trial expiration (`trialStartDate + 72h`).
10. Add pure-function Jest unit tests for edge cases.

## 3.1 Test Setup (Jest)

1. Install Jest + React Native Testing Library dependencies.
2. Configure `jest.config` for Expo/React Native environment.
3. Add test utilities and common mocks (AsyncStorage, date/time helpers, IAP layer).
4. Add scripts:
   - `test`
   - `test:watch`
   - `test:coverage`

## 4. Global State (Context + Hooks)

1. Create `AppContext` with typed state/actions.
2. Add bootstrapping flow:
   - load persisted state
   - recalculate streaks/metrics on launch
   - persist normalized state
3. Add app lifecycle listener (foreground/background return) to trigger recalculation.
4. Implement actions:
   - `completeTaskForToday(taskId)`
   - `startNewCycle(newCommitments)`
   - `setInitialCommitments(commitments)` (on onboarding)
   - `refreshMetrics()`
5. Enforce `no undo` in action layer.
6. Enforce “today only” marking in action layer.
7. Persist after every mutating action.

## 5. Navigation Flow

1. Create root stack navigator.
2. Add screens:
   - `OnboardingScreen`
   - `MainScreen`
   - `SettingsScreen`
   - `PaywallScreen`
3. Implement route guard logic:
   - if no commitments -> Onboarding
   - if trial expired and no active subscription -> Paywall
   - otherwise -> Main
4. Add navigation from Main to Settings.
5. Add return flow from Settings to Main.

## 6. Onboarding Screen

1. Build commitments selection UI (templates list).
2. Add custom commitment input.
3. Enforce min/max commitments (1..3).
4. Show warning text: “You can't change commitments for 21 days.”
5. Add confirm button state validation.
6. On confirm:
   - set commitments
   - set `startDate`
   - set `trialStartDate` if first launch
   - initialize empty `dailyLogs`
7. Persist and navigate to Main.

## 7. Main Screen

1. Build header: `🔥 X Days of Discipline`.
2. Render 1..3 commitment cards.
3. On each card display:
   - title
   - 7 weekly dots visualization
   - individual streak text/value
4. Implement card tap action to mark done for current day.
5. Disable interaction when task already completed today.
6. Disable all day interactions once all tasks are complete for today.
7. Trigger confetti only when final remaining task is completed.
8. Ensure no undo UI/logic exists.
9. Recompute and display current streak after completion.

## 8. Settings Screen

1. Show metrics:
   - Total Successful Days
   - Current Streak
   - Longest Streak
2. Add `Start New Cycle` button.
3. Enable button only when `canStartNewCycle === true`.
4. Build new cycle flow:
   - select up to 3 new commitments
   - confirm replacement
5. On cycle start:
   - replace commitments
   - reset `currentStreak = 0`
   - keep `totalSuccessfulDays`
   - keep `longestStreak`
   - set new `startDate`
   - clear per-day progress for new commitment set (new daily logs scope)
6. Persist and return to Main.

## 9. Paywall and Subscription

1. Create paywall UI with:
   - “Trial ended”
   - monthly subscribe button
2. Integrate product fetch from StoreKit config.
3. Implement purchase flow.
4. Implement restore purchases flow.
5. Update `subscriptionActive` from purchase state.
6. Add startup subscription check/refresh.
7. Block app content when trial expired and no active subscription.
8. Ensure locked users cannot open Main or Settings routes.

## 10. Date/Edge-Case Handling

1. Validate “last task at 23:58 counts for that day” behavior.
2. Validate multi-day app inactivity recalculation.
3. Validate “2 of 3 tasks done” does not count as successful day.
4. Validate no edits to yesterday/tomorrow.
5. Validate strict local-date behavior after timezone change.
6. Validate new cycle availability exactly after 21 full days.
7. Validate trial expiration exactly at 72-hour boundary.

## 11. UX/Visual Polish (MVP-safe)

1. Apply consistent dark theme across all screens.
2. Use green accent for completed tasks.
3. Ensure no tab bar/bottom nav/add-habit button exists.
4. Keep animations minimal (only success confetti).
5. Verify layout on small and large iPhone screens.

## 12. QA Checklist Before Beta

1. Fresh install happy path: onboarding -> main -> complete day.
2. Trial active path (before 72h).
3. Trial expired path (paywall lock).
4. Subscription purchase unlock path.
5. Subscription restore path.
6. New cycle path after 21+ days.
7. App restart persistence checks.
8. Background/foreground recalculation checks.

## 12.1 Automated Test Scope (Jest)

1. Date key generation uses device local date correctly.
2. Day success requires 100% completion of active commitments.
3. Current streak recalculates correctly with gaps.
4. Longest streak updates only when exceeded.
5. Total successful days never decrements.
6. Individual task streak calculation works across consecutive days.
7. No-undo behavior prevents revert after task completion.
8. Trial expiration triggers exactly at `trialStartDate + 72h`.
9. Route guard blocks Main/Settings when trial expired and subscription inactive.
10. `Start New Cycle` available only after 21+ days and preserves required metrics.

## 13. Release Preparation (Internal)

1. Configure app icons/splash.
2. Set iOS bundle identifier.
3. Configure IAP product IDs in App Store Connect.
4. Prepare StoreKit testing config for sandbox.
5. Build internal iOS test build via EAS.
6. Run final smoke test on physical device.

## Finalized Clarifications

1. Expired trial fully locks app content when subscription is inactive.
2. Formal automated tests (Jest) are included in MVP.
