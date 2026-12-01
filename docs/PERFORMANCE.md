# Performance & Size Budgets — Edumate

## 1. Target Device Floor ("Test Phone")

- **Minimum spec:** **4 GB RAM, Android 8.0 (API 26) or newer**.
- All budgets below **must hold on the test phone** using a **release build**.
- Always log the **device model, RAM, and Android version** with every measurement. Results from a stronger device do **not** prove the budget.
- **Android 8 (API 26) functional checks** (API 26 emulator acceptable for function, not performance): notification channels, haptics, theme choice (Android 8 may lack system dark mode), splash screen, and Android Auto Backup.
- **Newer-only graceful degradation:** `POST_NOTIFICATIONS` (Android 13+) and `SCHEDULE_EXACT_ALARM` (Android 12+/14+).
- Verify every approved package supports **API 26+**.

---

## 2. Hard Budgets

| Metric | Target | Hard Limit | Measurement Condition |
| --- | --- | --- | --- |
| **Installed APK size** | ~50 MB | **70 MB** | Fresh install of **release** build (`Android Settings > Apps`) |
| **Cold start time** (`PD-14`) | ≤ 2.0 s | **≤ 2.5 s** | Release build on test phone, from icon tap to interactive first screen |
| **Main screen swipe** | 60 fps | No visible frame drop / blank flash | Native pager (`TopTabs`), test phone |
| **Long list scroll** | 60 fps | Smooth momentum scroll | Virtualized lists (`FlashList`), stable keys, memoized rows, indexed SQLite queries |

### Size & Startup Optimization Rules
- Build per ABI (`arm64-v8a`, `armeabi-v7a`) instead of universal fat APKs.
- Enable **R8 minification** and **resource shrinking** in Android release builds.
- Remove unused template packages and assets.
- Bundle only Geist font weights `400`, `500`, `600`, `700`.
- Keep themed splash screen visible until fonts, theme, and Drizzle migrations are ready (prevents blank flash).

---

## 3. Measurement Log

> **Rule:** Never report a number you did not measure on a release build on a real device. A budget breach blocks the chunk.

Measure at **`FND-01`** (baseline), after each wave (or key feature waves), and at **`REL-01`** after both backup chunks.

| Date | Chunk | Device (Model / RAM / Android) | Build Type | Installed Size (MB) | Cold Start (s) | Scroll & Swipe Check | Pass? |
| --- | --- | --- | --- | --- | --- | --- | --- |
| *(empty)* | `FND-01` | | | | | | |
