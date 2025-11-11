# WebClock Extension Delivery Plan / WebClock 浏览器扩展开发计划

## 1. Vision / 愿景
- **Goal**: Deliver a Chrome/Edge extension that mimics school bell + mobile alarm behaviors with rich scheduling, localized UI, and delightful audio cues.
- **目标**：打造兼具手机闹钟与校园铃声的浏览器插件，提供复杂排程、双语界面、可自定义音频提醒。

## 2. Personas & Needs / 用户画像与需求
1. **Campus administrator** – Sets bell timetable, needs differentiated tones, weekday templates.
2. **Remote worker** – Wants Pomodoro-like cycles (40 min work + 10 min break) with desktop alerts.
3. **Student** – Needs early reminders ahead of class, uses bilingual interface.

## 3. MVP Scope / 最小可行功能
- Countdown & scheduled alarms with custom or default sounds, optional looping.
- Lead-time reminders (e.g., 5 minutes before class) configurable per slot.
- Repeating interval reminders with optional start/end windows (e.g., 08:00–20:00).
- Timetable mode with per-period audio assets (e.g., 2nd period plays exercise track).
- Setting UI opens in pinned tab/new window; icon-driven controls; locale auto-detected with manual toggle (globe icon).
- Theme presets (light/dark/high-contrast) applied across popup & settings.

Out of scope for MVP: cloud sync, multi-user sharing, mobile support, analytics.

## 4. Success Metrics / 成功指标
- <50 ms alarm trigger variance (using `chrome.alarms` + service worker keep-alive strategy).
- <1 second popup interaction response.
- Localization coverage: 100% strings in EN/zh-CN.
- User can configure full school-day schedule (<10 min onboarding).

## 5. Architecture / 技术方案
- **Manifest V3** extension with service-worker background.
- UI stack: React + TypeScript + Vite targeting `chrome-extension`.
- State & storage: Zustand (or Redux Toolkit) + `chrome.storage.sync` fallback to `local`.
- Audio: Web Audio API with cached blobs for local files (via `<input type="file">` + FileReader) plus bundled default chimes.
- Notifications: combination of badged browser action, HTML5 notifications, and optional `chrome.offscreen` document for precise playback when popup closed.
- Internationalization: i18next with JSON locale packs.
- Styling: Tailwind (for fast theming) + CSS variables for theme switch.

## 6. Key Components / 关键组件
| Component | Purpose |
| --- | --- |
| `popup` | Quick start/stop timers, show upcoming events |
| `settings` page (standalone tab) | Full timetable editor, sound library |
| `background` service worker | Owns alarms, notifications, audio trigger routing |
| `offscreen` document | Plays audio reliably when no UI open |
| `shared` lib | Time math, recurrence engine, localization helpers |

## 7. Flows / 用户流程
1. **Create countdown** – Popup → choose duration → assign sound → optional loop → background sets `chrome.alarms`.
2. **Add timetable slot** – Settings → timetable grid → choose start/end, lead reminder, audio → stored in `chrome.storage` → background recalculates next triggers.
3. **Interval reminder** – Settings → interval editor (work/break) → specify window + weekdays → engine expands to alarm series.
4. **Locale switching** – Globe icon → dropdown (System/English/中文) → writes to storage + reloads i18n.

## 8. Product Backlog (MVP) / 产品待办
1. Extension scaffold (Vite + Manifest V3 config)
2. Popup UX (countdown/timer control, theme toggle)
3. Settings tab (timetable, interval editor, sound manager)
4. Background alarm engine + notification bus
5. Audio handler (default pack + local upload)
6. Localization + theme presets
7. QA scripts (unit tests for recurrence calculations, timers, i18n coverage)
8. Packaging + store assets

## 9. Risks & Mitigations / 风险与对策
- **Background suspension**: use `chrome.alarms`, `setKeepAlive` (Offscreen doc) to ensure alarms fire; graceful degradation message if permission denied.
- **Audio permission**: ask for `notifications` + `alarms`; for local files store references only, not actual binary, respecting privacy.
- **Time drift**: align with system clock each load, recalc alarms on resume.
- **Localization debt**: enforce lint that fails if translation key missing.

## 10. Timeline / 里程碑
| Week | Deliverable |
| --- | --- |
| 1 | Scaffold, architecture setup, basic popup timer |
| 2 | Settings tab + timetable data model |
| 3 | Audio engine + interval reminders |
| 4 | Polishing, localization, documentation, store assets |

