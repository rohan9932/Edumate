# FND-04: Custom Shared Components

**Builder / Agent:** Rohan / Antigravity  
**Date:** 2026-11-30

## 1. What Was Built
We built all seven custom shared UI components in `src/components/common/` (`StatRing`, `BottomSheet`, `DateTimePicker`, `FloatingAddButton`, `EmptyState`, `ConfirmModal`, and `Toast`) plus pure SVG ring math in `src/lib/ringMath.ts` with Jest unit tests. We also wired `DbProvider` and `ToastProvider` into `src/app/_layout.tsx` so the splash screen stays visible until Geist fonts, theme, and SQLite migrations/singleton seeding are ready.

## 2. Key Concepts (Plain Words)
- **Pure Math Outside SVG (`ringMath.ts`):** Separating `computeRingMetrics()` from `StatRing.tsx` keeps division-by-zero (`0/0`) and clamping edge cases testable with Jest in milliseconds—no device or SVG renderer required.
- **Swipe-Lock + Android Back in Overlays:** `BottomSheet` and `ConfirmModal` acquire `useSwipeLock()` while open so horizontal tab swipes pause, and `BottomSheet` uses React Native `Modal.onRequestClose` so Android system back closes the sheet first before navigating away from the screen.
- **Boot Gate (`fontsReady && dbReady`):** Instead of flashing unstyled or empty screens before SQLite migrations finish, `RootNavigator` holds `SplashScreen.hideAsync()` until both fonts and `useDbStatus().isReady` complete.
- **Non-Blocking Feedback (`ToastProvider`):** `pointerEvents="box-none"` lets the toast float above `BottomNav` without blocking taps on the rest of the screen, animated on the UI thread with Reanimated (`FadeInDown` / `FadeOutDown`).

## 3. Data Flow
Overlays and shared widgets connect cleanly to root context providers without touching repositories directly:
`RootLayout (DbProvider + ThemePreferenceProvider + SwipeLockProvider + ToastProvider) -> Screens -> Shared Components (StatRing / BottomSheet / DateTimePicker / ConfirmModal / Toast)`

## 4. File Tour
- `src/lib/ringMath.ts` & `src/lib/__tests__/ringMath.test.ts` — Pure SVG circumference/dash-offset math and unit tests (`0/0` safe).
- `src/components/common/StatRing.tsx` — Circular progress ring using `react-native-svg` and `THEME_TOKENS` (`chart1`..`chart5`).
- `src/components/common/BottomSheet.tsx` — Slide-up modal sheet with swipe-lock and Android back dismissal.
- `src/components/common/DateTimePicker.tsx` — Native `@react-native-community/datetimepicker` wrapper for `YYYY-MM-DD` and `HH:MM`.
- `src/components/common/FloatingAddButton.tsx` — Monochrome `h-12 w-12` FAB using primary tokens.
- `src/components/common/EmptyState.tsx` — Centered monochrome icon, title, subtitle, and optional CTA button.
- `src/components/common/ConfirmModal.tsx` — Warning/destructive confirmation modal built on RNR `AlertDialog`.
- `src/components/common/Toast.tsx` — `ToastProvider` and `useToast()` hook for non-blocking banners.
- `src/app/_layout.tsx` — Wires `DbProvider` + `ToastProvider` behind the splash gate.

## 5. Try It Yourself (Small Exercise)
Temporarily render `<StatRing title="Tasks" done={0} total={0} colorKey="chart1" />` and `<StatRing title="Habits" done={3} total={4} colorKey="chart2" />` inside a screen, verify `0/0` renders cleanly with an empty muted track, and try opening a `<BottomSheet>` and pressing the Android back button to confirm it closes before the screen navigates back.
