# Discipline --- iOS App (MVP Specification)

## 1. Overview

Discipline is a minimalistic iOS application for tracking 1--3 daily
commitments.

The app functions as a discipline contract:

-   User selects 1--3 daily tasks
-   Tasks are locked for a minimum of 21 days
-   A day counts only if 100% of tasks are completed
-   No editing past days
-   No undo of completed tasks
-   No gamification beyond basic streak logic

Monetization model: - 3-day free trial - Monthly subscription after
trial

------------------------------------------------------------------------

## 2. Platform & Tech

-   iOS only
-   React Native (Expo)
-   Local storage via AsyncStorage
-   StoreKit / In-App Purchases for subscription

------------------------------------------------------------------------

## 3. Core Logic

### 3.1 Commitments

-   Minimum: 1 task
-   Maximum: 3 tasks
-   Selection: templates + custom
-   Binary completion model (done / not done)
-   Once marked complete for the day → final
-   No undo allowed

------------------------------------------------------------------------

### 3.2 21-Day Minimum Rule

-   After selecting commitments, a minimum 21-day period begins
-   Tasks cannot be changed during the first 21 days
-   After 21 days, user can manually start a new cycle
-   21 days is a restriction period, not a success metric

------------------------------------------------------------------------

### 3.3 Daily Rules

-   Day is determined by device local date
-   Tasks can only be marked for the current day
-   Not allowed:
    -   Mark yesterday
    -   Mark tomorrow
    -   Edit past days

------------------------------------------------------------------------

### 3.4 Day Completion

A day is successful only if all active tasks are completed.

When the last task is marked: - Confetti animation plays - Current
streak increases - The day becomes read-only

If the day is not fully completed: - At next calendar day →
currentStreak = 0 - No failure notifications

------------------------------------------------------------------------

## 4. Metrics

### 4.1 Current Streak

Number of consecutive fully completed days.

If any day is missed → currentStreak resets to 0.

### 4.2 Total Successful Days

Total number of fully completed days over lifetime. Never resets.

### 4.3 Longest Streak

Maximum streak achieved historically.

------------------------------------------------------------------------

## 5. Streak Recalculation Logic

Streak is recalculated from dailyLogs.

Recalculation triggers: - App launch - App returns from background -
Task completion - Date change

Algorithm: 1. Take today's date 2. Check if today is successful 3. Walk
backwards through previous days 4. Count consecutive successful days 5.
Stop at first missed day

------------------------------------------------------------------------

## 6. Edge Cases

-   If user does not open app for several days → streak recalculates
    correctly
-   If 2 of 3 tasks completed → day does not count
-   If last task completed at 23:58 → day counts
-   Once all tasks completed → day is locked
-   Task changes only allowed via "Start New Cycle" (after 21 days)
-   Starting new cycle:
    -   currentStreak = 0
    -   commitments replaced
    -   totalSuccessfulDays remains
    -   longestStreak remains

------------------------------------------------------------------------

## 7. Screens

### 7.1 Onboarding

-   Select 1--3 commitments
-   Templates + custom entry
-   Warning: "You can't change commitments for 21 days."
-   Confirmation button
-   Save startDate

------------------------------------------------------------------------

### 7.2 Main Screen

Header:

🔥 X Days of Discipline

Below: 1--3 commitment cards

Each card contains: - Title - 7 weekly dots - Individual streak

Interaction: - Tap card → mark complete - Color changes - No undo - No
extra animations

------------------------------------------------------------------------

### 7.3 Settings

-   Total Successful Days
-   Current Streak
-   Longest Streak
-   Start New Cycle (available after ≥21 days)

------------------------------------------------------------------------

### 7.4 Paywall

Shown after trial ends.

Message: Trial ended.

Button: Subscribe (Monthly)

------------------------------------------------------------------------

## 8. Subscription Model

-   3-day free trial
-   Monthly subscription only
-   No free limited tier
-   No ads
-   No annual plan

If subscription inactive and trial expired → app access blocked.

------------------------------------------------------------------------

## 9. Data Storage (AsyncStorage)

Example structure:

{ "commitments": \[ { "id": "1", "title": "Read" } \], "startDate":
"2026-02-14", "currentStreak": 6, "longestStreak": 12,
"totalSuccessfulDays": 18, "trialStartDate": "2026-02-14",
"subscriptionActive": false, "dailyLogs": { "2026-02-14": { "1": true }
} }

------------------------------------------------------------------------

## 10. Design System

-   Dark theme
-   Minimalist UI
-   No tab bar
-   No bottom navigation
-   No "Add Habit" button
-   Green accent for completed tasks
-   No complex visual effects

------------------------------------------------------------------------

## 11. Out of Scope (MVP)

-   Backend
-   Accounts
-   Cloud sync
-   Notifications
-   Widgets
-   Advanced analytics
-   Editing history
-   Grace days
-   Recovery mechanics
