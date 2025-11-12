# WebClock QA & Release Guide

## 1. Automated Checks
| Command | Description |
| --- | --- |
| `npm run test` | Runs Vitest in CI mode with V8 coverage (`coverage/` output). |
| `npm run test:watch` | Local watch mode for fast TDD loops. |
| `npm run build` | Type-check (`tsc -b`) + Vite production build. |

### Current Coverage Focus
- `src/shared/utils/scheduler.ts` (event ordering, intervals).
- `src/shared/state/reminderStore.ts` (countdown lifecycle, template guards).

### Upcoming
- State persistence & hydration flows (chrome storage mocks).
- i18n/theme toggles (`usePreferences`, LanguageSwitcher).
- Notification hub behaviors (badge mode, snooze, history).

## 2. Manual Smoke Checklist
1. **Settings shell**
   - Switch between Quick/Timetable/Intervals/Sounds/Notifications/Preferences.
   - Verify language toggle (EN ⇆ 中文) updates strings.
   - Theme toggle (system/light/dark/high contrast) updates `<html data-theme>`.
2. **Quick Timer**
   - Create timer, ensure inline countdown + restart/resume.
   - Save template, launch from template card.
3. **Timetable**
   - Add slot, export JSON, reimport, clear.
   - Apply built-in week template.
4. **Intervals**
   - Create plan with multiple windows, toggle enable/disable.
5. **Sounds**
   - Upload audio (≤ 5MB), set as default for modules, preview curated tone.
6. **Notifications**
   - Start countdown and verify upcoming list, snooze, stop.
   - Check history logging and clear button.

## 3. Accessibility & Performance
- Run Lighthouse (Chrome DevTools) on `dist/settings.html` targeting Performance ≥ 90, Accessibility ≥ 90.
- Keyboard navigation: all controls reachable; focus styles visible.
- Screen reader spot-check (NVDA or VoiceOver) for nav and timer cards.

## 4. Release Checklist
1. Bump `manifest.config.ts` + `package.json` version.
2. `npm run test` (ensure green).
3. `npm run build` and validate `dist/` contents.
4. Capture latest screenshots & promo images (1280×800, 640×400) showing new UI.
5. Update `README.md` with highlights + changelog section.
6. Zip production bundle (`webclock-vX.Y.Z.zip`) for Chrome Web Store.
7. Publish release notes + QA evidence (Lighthouse scores, coverage summary).
