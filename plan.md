# WebClock Extension Plan / 浏览器插件开发计划

## 1. Vision 愿景
- **Goal**: Deliver a Chrome/Edge extension that behaves like a “school bell + mobile timer studio”, covering ad‑hoc countdowns, class timetables, interval focus cycles, and per-device sound control.
- **目标**：打造兼具手机闹钟、校园铃声及番茄时间管理的浏览器插件，提供多语言、可视化、可自定义音频与提醒体验。

## 2. Personas 用户画像
1. **Campus administrator** – 课程表铃声模板、差异化音频、周次切换。
2. **Remote worker** – 40/10 或自定义循环提醒，需要一键启停。
3. **Student / 家庭用户** – 想要简单倒计时与课前提醒，偏好中/英文界面。

## 3. Current Scope & Status 现状与范围
| 功能块 | 状态 |
| --- | --- |
| 架构（MV3 + React + Zustand + Tailwind） | ✅ 完成 |
| 设置页（新标签导航、Quick timer / Timetable / Interval / Sounds / Preferences） | ✅ 完成 |
| 数据层（多提醒类型、声音库、主题/语言偏好） | ✅ 完成 |
| 后台（`chrome.alarms` + offscreen 音频 + 通知） | ✅ 完成 |
| 多语言/主题切换（EN/zh，系统/手动主题） | ✅ 完成 |
| 图标点击 -> 直接打开 settings tab | ✅ 完成 |
| QA 脚本 / 全局导入导出 / 统计 | ⏳ 未完成 |

## 4. Backlog with Checkboxes 产品待办
- [x] MV3 scaffold + Vite/React/TS setup
- [x] Settings tab (含导航、课程表、间隔、声音、偏好)
- [x] Background alarm engine + notification/offscreen audio
- [x] Audio handler（默认音 + 本地上传）
- [x] Localization & theme presets
- [ ] QA suites（定时算法、i18n 覆盖、E2E smoke）
- [ ] Packaging & store assets

## 5. 新界面 Roadmap（经理人视角）
1. **Quick Timer 增强（Sprint 1）**
   - 保存常用模板（5/10/15 分钟等），支持命名与排序。
   - 运行中倒计时提供剩余时间可视反馈、结束通知选择默认声音。
   - “历史记录”便于复用同一配置。
2. **Timetable Pro（Sprint 2）**
   - 周模板管理：复制/批量启用、节假日跳过。
   - Lead reminder 组合：提前 N 分钟 + 课中/课后提示。
   - 概览视图（卡片 + 日历）和导入/导出（JSON）。
3. **Interval & Focus Lab（Sprint 3）**
   - 多窗口（上午/下午）+ 自动跳转下一阶段提示。
   - 统计面板：今日/本周专注总时长、周期完成率。
4. **声音与通知（Sprint 4）**
   - 在线模板/推荐音效、试听、单独音量设置。
   - 通知中心：可选 badge、桌面通知、可选震动（支持设备）。
5. **发布前收尾（Sprint 5）**
   - QA + Lighthouse + ARIA 校验。
   - 打包提交流程、资产（screenshots、promo copy）。

## 6. 技术笔记
- 继续依赖 `chrome.storage.sync` + Zustand persist；背景脚本负责所有定时/通知。
- UI 统一在 `settings.html` 里分 tab 呈现；扩展图标仅负责打开此页面。
- i18n 使用自建 Provider（摆脱 React 19 / `useSyncExternalStore` 冲突）。
- 顶部导航聚合通用功能（语言、主题、声音上传），侧边导航负责各定时类型。

## 7. 风险 & 对策
- **提醒准确性**：需更多单元测试覆盖 `calculateUpcomingEvents`/间隔算法；重点关注 lead reminder 与循环叠加。
- **扩展唤醒**：继续使用 offscreen + alarms；若未来 Chrome 策略改变，需要 fallback（长期监控）。
- **音频版权**：默认音效使用自制或 CC0；用户上传仅本地引用，隐私政策已覆盖。
- **复杂度上涨**：通过导航与模板化控件保持体验清晰；持续收敛每个 tab 的“首要动作”。

## 8. 下一步（近期迭代）
1. Quick Timer 模板化（新增模板管理 store + UI）；
2. Timetable 批量操作（复制/清空/导入导出）；
3. Sounds：试听 & 设为默认，以及在线示例列表；
4. QA/Lighthouse 自动脚本。
