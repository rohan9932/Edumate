# FND-02: Theme, Library Components, Top Bar, Bottom Nav, Swipeable Main Screens, Splash

- **Depends:** `FND-01`
- **PD items to settle:** `PD-09`, `PD-11`, `PD-15`
- **Read first:** `docs/DESIGN_SYSTEM.md`, `docs/PRODUCT_SPEC.md` (Section 1), `docs/reference/README.md`

## Goal
Set up the monochrome NativeWind design tokens, Geist font (`400`/`500`/`600`/`700`), React Native Reusables base components, fixed `"Edumate"` `TopBar` (main variant fixed above `TopTabs`, secondary variant with ghost `ChevronLeft` back button), custom `BottomNav` with optimistic swipe and direct-tap highlight, swipeable 5-tab `TopTabs` pager, thin route stubs, and themed splash screen.

## Overview for Learners
This creates the "app shell" — like Django's `base.html` plus your Tailwind `theme.css` and URL router. Once this is done, every future feature simply plugs its screen component into a ready-made route.

## Files Owned
- `src/global.css`, `src/lib/theme.ts`
- `src/components/ui/**` (CLI-installed React Native Reusables)
- `src/components/layout/ScreenShell.tsx`, `TopBar.tsx`, `BottomNav.tsx`
- `src/app/_layout.tsx`, `src/app/(tabs)/_layout.tsx`, and thin route stubs for all screens

## Specification
1. **Tokens & Font:** Copy CSS variables from `docs/DESIGN_SYSTEM.md` verbatim into `src/global.css` and mirror in `src/lib/theme.ts`. Bundle Geist `400`, `500`, `600`, `700` only.
2. **Library UI:** Add core React Native Reusables components via `npx @react-native-reusables/cli@latest add ...` at phone sizes.
3. **TopBar & Back Button:** Main variant (fixed above `TopTabs`, showing bold Geist `700` `"Edumate"` app title + Bell + Gear icons) and Secondary variant (top-left `lucide-react-native` `ChevronLeft` inside a `h-10 w-10` ghost icon button, plain foreground colour, no label/border/fill + bold Geist `700` screen title). Handle Android system back consistently (fallback to Home if no history).
4. **Swipeable Main Screens:** Configure Expo Router `TopTabs` (`tabBarPosition="bottom"`) with custom `BottomNav` (Home, Tasks, Pomodoro, Habits, Courses), no wrap-around, native pager gesture, optimistic `position`-driven highlight during swipes (bold Geist `700` active label) and direct target-only highlight on tap without lighting up intermediate tabs, preserving scroll/state, and disabling swipe when a modal/sheet is open.
5. **Splash:** Keep themed splash screen visible until fonts and theme are ready (no blank flash).

## Tasks
- [x] Configure `src/global.css`, `src/lib/theme.ts`, and Geist fonts (`400`/`500`/`600`/`700`)
- [x] Install React Native Reusables primitives into `src/components/ui/`
- [x] Build `ScreenShell`, `TopBar` (main + secondary back button), and `BottomNav`
- [x] Wire `TopTabs` swipeable 5-tab layout and thin route stubs in `src/app/`
- [x] Configure themed splash screen and Light/Dark/System theme provider

## Acceptance Checks
- [x] `npm run check` passes
- [ ] **Manual (test phone):** Swipe smoothly across all 5 tabs in both directions; verify no wrap-around, no blank flash on first visit, Android edge-back gesture works, and Light/Dark themes match `docs/reference/`

## Out of Scope
- Database client/migrations wiring (`FND-03` / `FND-04`), custom `StatRing`/`RoutineGrid` (`FND-04`), or real screen content.
