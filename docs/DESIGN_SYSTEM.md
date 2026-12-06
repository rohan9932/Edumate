# Design System — Edumate

Source of truth: **React Native Reusables** (`https://reactnativereusables.com`), **NativeWind** variant.
Use its components, spacing, border radius, typography, and variants unmodified. Visual reference screenshots live in `docs/reference/`.

---

## 1. Core Rules

1. **CLI-managed UI primitives:** Add library components with `npx @react-native-reusables/cli@latest add <name>`. Never hand-rewrite a component the library provides.
2. **Phone sizes:** Keep default phone sizes (`Button` default `h-10`, small `h-9`, icon `h-10 w-10`; body text `text-sm`). No oversized controls.
3. **Typography:** Use the device's **default system font** (`Roboto` / user-configured font on Android, `San Francisco` on iOS) with standard weights `400` (`font-normal`), `500` (`font-medium`), `600` (`font-semibold`), and `700` (`font-bold` used for `TopBar` titles and highlighted `BottomNav` labels).
   Section headings should be noticeable without dominating the screen: use semibold 17 px for main content headings, 14 px for uppercase section labels, and 12 px for nested compact labels. Keep ordinary field labels and item text at their existing sizes.
4. **Icons:** `lucide-react-native` only.
5. **Monochrome discipline:** Monochrome everywhere. Colour is allowed **only** in:
   - Destructive / error states (`destructive`)
   - Task priority `P1`–`P4` (always paired with its text label, never colour alone; `PD-15`: P1 red, P2 amber, P3 blue, P4 muted grey)
   - Habit calendar heatmap (uses `chart-*` tokens)
   - Dashboard stat rings (uses `chart-*` tokens)
6. **Theory vs Lab:** Distinguished **without colour** (text badge `"Theory"` / `"Lab"` and distinct bar/border style).
7. **No hard-coded colours:** Never use hex/rgb literals in components. Every screen must be verified in both **Light** and **Dark** themes.
8. **Motion & scrolling:** Native momentum scrolling (Lenis-like feel without installing Lenis). Keep JS thread free; run animations with Reanimated on the UI thread; never drive scroll position from JS. Haptics are light, routed through `src/services/haptics.ts`, and respect the Settings toggle.
   Core UI-thread micro-interactions:
   - **Toggle (`Switch`) & Checkbox:** Spring thumb translation and check-icon scale pop.
   - **Tactile Press (`Button`, `FloatingAddButton`):** Subtle press-in scale (`0.97` / `0.94`) with spring release.
   - **Progress (`Progress`, `StatRing`):** Smooth spring bar and animated `strokeDashoffset` ring transitions.
   - **Modal Pop (`FormDialog`) & Skeleton (`PageSkeleton`):** Spring scale/fade entrance and clipped Reanimated shimmer.
   - **Tab Switch (`BottomNav`):** Active tab icon scale (`1.06`) paired with bold `700`.
9. **5 UI Layout & Depth Rules:**
   - **Concentric Border Radius:** Nested corners follow `inner = max(0, outer - padding)` (`concentricRadius()` in `src/lib/theme.ts`).
   - **4-Point Spacing:** Use 4 px multiples (`4, 8, 12, 16, 20, 24, 32`) for gaps, padding, and margins.
   - **Three-Layer Depth:** Combine hairline border + surface contrast + subtle shadow on cards, buttons, and overlays.
   - **Surface Elevation ("Lighter = closer"):** 4-tier hierarchy — Base (`background`, `#09090B` dark / `#FAFAFA` light) → Primary (`card` / `secondary`, `#18181B` dark / `#FFFFFF` light) → Elevated (`popover` / `muted`, `#27272A` dark) → Overlay border (`border` / `input`, `#3F3F46` dark).
   - **60:30:10 Color Rule:** 60% dominant `background`, 30% secondary `card`/`muted` structure, 10% `primary`/`foreground`/`chart-*` accents and actions.

---

## 2. Design Tokens (`src/global.css` & `src/lib/theme.ts`)

Copy these tokens **verbatim** into `src/global.css` and mirror them in `src/lib/theme.ts`:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 0 0% 98%;
    --foreground: 240 10% 3.9%;
    --card: 0 0% 100%;
    --card-foreground: 240 10% 3.9%;
    --popover: 0 0% 100%;
    --popover-foreground: 240 10% 3.9%;
    --primary: 240 5.9% 10%;
    --primary-foreground: 0 0% 98%;
    --secondary: 240 4.8% 95.9%;
    --secondary-foreground: 240 5.9% 10%;
    --muted: 240 4.8% 95.9%;
    --muted-foreground: 240 3.8% 46.1%;
    --accent: 240 4.8% 95.9%;
    --accent-foreground: 240 5.9% 10%;
    --destructive: 0 84.2% 60.2%;
    --border: 240 5.9% 90%;
    --input: 240 5.9% 90%;
    --ring: 240 5% 64.9%;
    --radius: 0.75rem;
    --chart-1: 12 76% 61%;
    --chart-2: 173 58% 39%;
    --chart-3: 197 37% 24%;
    --chart-4: 43 74% 66%;
    --chart-5: 27 87% 67%;
  }

  .dark:root {
    --background: 240 10% 3.9%;
    --foreground: 0 0% 98%;
    --card: 240 5.9% 10%;
    --card-foreground: 0 0% 98%;
    --popover: 240 3.7% 15.9%;
    --popover-foreground: 0 0% 98%;
    --primary: 0 0% 98%;
    --primary-foreground: 240 5.9% 10%;
    --secondary: 240 5.9% 10%;
    --secondary-foreground: 0 0% 98%;
    --muted: 240 3.7% 15.9%;
    --muted-foreground: 240 5% 64.9%;
    --accent: 240 3.7% 15.9%;
    --accent-foreground: 0 0% 98%;
    --destructive: 0 70.9% 59.4%;
    --border: 240 5.3% 26.1%;
    --input: 240 5.3% 26.1%;
    --ring: 240 5% 64.9%;
    --chart-1: 220 70% 50%;
    --chart-2: 160 60% 45%;
    --chart-3: 30 80% 55%;
    --chart-4: 280 65% 60%;
    --chart-5: 340 75% 55%;
  }
}
```

---

## 3. Component Inventory

### 3.1 Library Components (`src/components/ui/`)
Installed via `@react-native-reusables/cli`:
- `button` (including `variant="ghost"` `size="icon"` `h-10 w-10` for back button)
- `text`
- `card`
- `input`
- `textarea`
- `checkbox`
- `switch`
- `badge`
- `dialog` / `alert-dialog`
- `select` / `dropdown-menu`
- `separator`
- `progress`

### 3.2 Layout Components (`src/components/layout/`, Chunk `FND-02`)
- `ScreenShell`: Safe-area wrapper with consistent horizontal padding and background token.
- `TopBar`: Main screen variant (fixed above `TopTabs` pager; bold `700` `"Edumate"` app title + Notifications icon + Settings icon) and Secondary screen variant (left `ChevronLeft` ghost icon button + bold `700` screen title).
- `BottomNav`: Custom 5-item bottom bar that highlights optimistically during `TopTabs` swipes using bold `700` on the active tab, and highlights only the target tab when tapped directly (skipping intermediate tabs).

### 3.3 Custom Shared Components (`src/components/common/`, Chunk `FND-04` & `RTN-01`)
Built strictly from the CSS/theme tokens above:
- `StatRing`: Circular progress ring using `react-native-svg` and `chart-*` tokens.
- `FormDialog`: Centered overlayed modal dialog for all create/edit forms across the app, with `KeyboardAvoidingView` adjustment for the on-screen keyboard, scrollable body, swipe-lock while open, and Android system-back dismissal (`src/components/common/FormDialog.tsx`).
- `BottomSheet`: Accessible modal/sheet (for pickers/action sheets) with keyboard avoidance that closes on Android system back first.
- `DateTimePicker`: Custom monochrome calendar (`YYYY-MM-DD`) and 12-hour time picker with AM/PM (stored as 24-hour `HH:MM`) rendered inside `FormDialog` using design tokens (no system native picker dialogs). Always pass `minimumDate={new Date()}` for due-date and any future-only date fields to prevent past date selection. The calendar automatically disables days before `minimumDate`.
- `FloatingAddButton`: Quick-add FAB (`h-12 w-12` / `rounded-full`) using primary tokens.
- `EmptyState`: Centered monochrome icon, title, subtitle, and optional CTA button.
- `ConfirmModal`: Compact (`max-w-xs` / `82%` width) destructive/warning confirmation dialog built on `AlertDialog`, with left-aligned title/description and compact horizontal `flex-row` Cancel + Action buttons (`h-9 px-3`) aligned to the right.
- `Toast`: Deprecated/unused (screens rely on immediate reactive UI updates and haptics instead of toast banners).
- `CalendarHeatmap`: Habit completion grid using `chart-*` and `muted` tokens (in `src/components/habits/` or `common/`).
- `RoutineGrid`: Horizontal-scrolling timetable with fixed day column & time header, supporting edit and read-only modes (`RTN-01`, placed in `src/components/common/` so Archived Semesters can reuse it).

### 3.4 Input & Textarea Contrast Rules
- In Dark Mode, `Input` and `Textarea` fields render a lifted surface (`dark:bg-secondary/50`), visible border (`dark:border-foreground/30`), white/off-white focused border highlight (`dark:border-foreground`), and off-white placeholder text (`INPUT_PLACEHOLDER_COLORS.dark`) so labels and optional notes remain clearly highlighted against dark modal cards.
