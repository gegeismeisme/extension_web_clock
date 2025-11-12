# WebClock Extension Plan

## 1. Vision
- Deliver a Chrome/Edge MV3 extension that combines school bells, productivity timers, and a lightweight audio studio.
- Keep every workflow inside the options tab so users can mix countdowns, timetables, intervals, and sounds without juggling popups.

## 2. Personas
1. **Campus coordinator** - manages bell schedules, assemblies, and quick day changes.
2. **Remote professional** - runs 40/10 or Pomodoro timers alongside calendar-driven reminders.
3. **Coach or tutor** - needs interval cues, custom sounds, and rapid reconfiguration on shared devices.

## 3. Current Scope & Status
| Area | Status |
| --- | --- |
| MV3 scaffold plus React/Vite/Zustand/Tailwind foundation | Done |
| Settings tab (Quick, Timetable, Interval, Sounds, Preferences) | Done |
| Background alarms, notifications, offscreen audio pipeline | Done |
| Localization engine plus theme and language preferences | Done |
| Quick Timer templates, auto-start, inline countdown display | Done |
| Timetable builder, JSON import/export, week templates | Done |
| Interval plans with multiple daily windows and stats | Done |
| Sound library with uploads, curated presets, defaults | Done |
| Notifications UX (badge, vibration, history) | In progress |
| QA automation, accessibility, Lighthouse, packaging assets | Planned |

## 4. Backlog
- [x] MV3 scaffold and tooling
- [x] Settings tab and navigation redesign
- [x] Background alarm engine plus offscreen audio
- [x] Localization and theming
- [x] Quick Timer improvements (templates, inline countdown, restart)
- [x] Timetable editor and template manager
- [x] Interval planner and focus stats
- [x] Sound library upgrade (preview, curated tones, defaults)
- [x] Notification center foundations (badge, vibration, history log)
- [ ] QA suites (unit, smoke E2E) plus Lighthouse and ARIA pass
- [ ] Packaging (promo assets, manifest polish, store copy)

## 5. Roadmap
1. **Quick Timer Excellence** - rapid entry, reusable templates, inline monitoring.
2. **Timetable Pro** - reusable week presets, import/export, clear slot editing.
3. **Interval Lab** - multi-window focus/break automation with stats.
4. **Sounds and Notifications** - curated audio, defaults, notification center (active).
5. **Launch Readiness** - QA automation, accessibility, packaging.

## 6. Tech Notes
- State lives in a Zustand store persisted to `chrome.storage.sync`, with background sync via `reminders:sync`.
- The service worker schedules alarms/notifications and streams playback through an offscreen page.
- The UI is a single React 19 + Tailwind app rendered inside `settings.html`, with bilingual copy via a custom i18n provider.
- Audio includes oscillator presets and uploaded base64 assets decoded in the offscreen context.

## 7. Risks and Mitigation
- **Scheduling drift** - add regression tests for `calculateUpcomingEvents` before QA sprint.
- **Offscreen lifecycle** - recreate the document on demand and keep it light to avoid Chrome reclaiming it.
- **Audio licensing** - retain CC0-style or synthesized tones; document upload size guidance.
- **Sync quota** - user audio lives in sync storage, so expose sizes and pruning hints in the sounds UI.

## 8. Next Steps
1. Finish the notification center UI (history view polish, snooze affordances, vibration patterns).
2. Stand up targeted unit/E2E coverage plus Lighthouse and ARIA checks.
3. Prepare packaging: promo images, manifest review, store description, and changelog template.
