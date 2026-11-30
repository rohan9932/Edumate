# FND-02: Theme, Library Components, Top Bar, Bottom Nav, Swipeable Main Screens, Splash

**Builder / Agent:** Rohan / Antigravity  
**Date:** 2026-11-30

## 1. What Was Built
We added Edumate's monochrome Light/Dark/System design tokens, loaded only Geist font weights `400`, `500`, `600`, and `700`, installed 16 React Native Reusables UI components into `src/components/ui/`, and built the shared `ScreenShell`, fixed main `"Edumate"` / secondary back-button `TopBar`, and custom 5-tab `BottomNav`. We also wired Expo Router's `TopTabs` swipe pager across the 5 main screens (`Home`, `Tasks`, `Pomodoro`, `Habits`, `Courses`) with optimistic swipe highlighting and flicker-free direct-tap highlighting, kept the themed splash screen visible until fonts are ready, and created thin route stubs for all secondary screens.

## 2. Key Concepts (Plain Words)
- **CSS Variables + `THEME_TOKENS`:** Just like Tailwind CSS custom properties on the web, `src/global.css` defines `--background`, `--foreground`, `--border`, and `--chart-1..5` for Light and Dark modes, while `src/lib/theme.ts` mirrors those values in TypeScript for React Navigation (`NAV_THEME`) and future SVG components.
- **`PortalHost` for Overlays:** React Native has no DOM portals, so `@rn-primitives/portal` mounts `<PortalHost />` at the root of `src/app/_layout.tsx` so `Dialog`, `AlertDialog`, `Select`, and `DropdownMenu` render cleanly above all screens.
- **`TopTabs` (`expo-router/js-top-tabs`) with `tabBarPosition="bottom"`:** Instead of a static bottom tab bar, `TopTabs` uses `react-native-tab-view` + `react-native-pager-view` to give smooth native horizontal swiping between the 5 main screens while rendering our custom `BottomNav` at the bottom.
- **`SwipeLockProvider`:** Tracks open modals or bottom sheets via a reference counter so `swipeEnabled` turns off while an overlay is open and turns back on when closed.

## 3. Data Flow
Theme and navigation flow from root providers down to thin routes and shared layout primitives:
`RootLayout (Splash + Fonts + ThemePreferenceProvider + SwipeLockProvider) -> Stack -> (tabs)/_layout (TopTabs + BottomNav) -> Thin Route -> Screen Component (ScreenShell + TopBar)`

## 4. File Tour
- `src/global.css`, `src/lib/theme.ts`, & `src/lib/tabIndicator.ts` — Monochrome Light/Dark tokens, `NAV_THEME`, `PD-15` priority colours, and `BottomNav` swipe interpolation curves.
- `src/lib/utils.ts` — `cn()` Tailwind class merge helper used by React Native Reusables.
- `src/hooks/useThemePreference.tsx` & `src/hooks/useSwipeLock.tsx` — Light/Dark/System state and modal swipe-lock counter.
- `src/components/ui/**` — CLI-managed React Native Reusables components (`button`, `text`, `card`, `input`, `textarea`, `checkbox`, `switch`, `badge`, `dialog`, `alert-dialog`, `select`, `dropdown-menu`, `separator`, `progress`).
- `src/components/layout/ScreenShell.tsx`, `TopBar.tsx`, `BottomNav.tsx` — Shared app shell, main/secondary headers, and 5-tab bar.
- `src/components/common/StubScreen.tsx` — Temporary placeholder view rendered by thin route stubs.
- `src/app/_layout.tsx`, `src/app/(tabs)/_layout.tsx`, `src/app/**` — Root navigator, swipeable 5-tab pager, and thin route files.

## 5. Try It Yourself (Small Exercise)
Open `src/app/settings.tsx` on your phone, tap **Light**, **Dark**, and **System** in the Settings stub card, and then swipe across the 5 main tabs and open **Routine** to verify the `TopBar` `ChevronLeft` back button and Android hardware back gesture both return cleanly.
