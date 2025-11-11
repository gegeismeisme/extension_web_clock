# WebClock 浏览器扩展 / Browser Extension

WebClock 是一款面向 Chrome / Edge 的 Manifest V3 插件，将手机闹钟的易用体验与校园铃声的规律排程结合在一起，适合教师、学生、远程办公人士管理课程表、倒计时和 40/10 等规律性提醒。

## ✨ 核心亮点
- **多种提醒形态**：倒计时、定时铃声、课程表式课节提醒、间隔循环（如 40 分钟课程 + 10 分钟课间）。
- **自定义音频**：内置 3 组默认提示音，可上传本地音频文件，并为不同时段/课节配置不同声音。
- **提前提醒**：任意课节都可设置提前 N 分钟通知。
- **时间窗口**：限定提醒的星期与每日启用时段（如 08:00–20:00）。
- **多语言 & 主题**：默认匹配浏览器语言（中/英），并提供自动/浅色/深色/高对比主题；设置页通过小地球图标切换语言。
- **独立设置页**：点击“设置”会在新标签页打开 options 页面，符合 Chrome Web Store 发布规范。

## 🧩 技术架构
- **UI**：React + TypeScript + TailwindCSS，Vite 构建多入口（popup、settings、offscreen）。
- **状态**：Zustand + `chrome.storage.sync`，配合 service worker 监听变更。
- **后台**：Manifest V3 service worker + `chrome.alarms` 负责所有定时、通知与音频调度，并按需唤起 `offscreen` 文档进行无界面播放。
- **国际化**：i18next + JSON 语言包，MVP 提供中/英两种。
- **设计稿**：`plan.md`（产品/技术协同计划）与 `privacy-policy.md`（隐私声明）同步更新，可直接用于 Chrome/Edge 商店备案。

## 📁 目录结构
```
webclock/
├── popup.html                  # 工具栏弹窗入口
├── settings.html               # Options / 设置页
├── offscreen.html              # 背景音频播放页
├── manifest.config.ts          # CRX Manifest（通过 @crxjs 生成）
├── public/
│   └── icon-*.png              # 多尺寸图标
├── src/
│   ├── popup/                  # Popup React 入口
│   ├── settings/               # 设置页 React 入口
│   ├── background/             # MV3 Service Worker
│   ├── offscreen/              # Offscreen 音频播放逻辑
│   ├── shared/                 # Zustand store、i18n、utils
│   └── styles/                 # Tailwind 全局样式
├── plan.md
├── privacy-policy.md
└── README.md
```

## 🚀 开发与调试
1. 安装依赖：`npm install`
2. 开发模式：`npm run dev`（@crxjs 将启动扩展调试环境）
3. 构建发行包：`npm run build`，产物输出至 `dist/`
4. 加载调试：Chrome 打开 `chrome://extensions` → 开发者模式 → “加载已解压的扩展程序” 选择 `dist/`

> 提示：`npm run dev` 时，@crxjs 会在浏览器中自动加载未打包的扩展，设备无需手动刷新。

## 🏗️ 功能概览
- **Popup 快速倒计时**：输入名称、时长、提示音，可立即开始/停止倒计时，右侧展示下一组即将触发的提醒。
- **课程表模式**：在设置页中以课节为单位录入开始/结束时间、重复星期、提前提醒分钟、音频等信息。
- **间隔提醒**：配置工作/休息分钟数与每日启用时段，可用于 40/10 课间或番茄钟。
- **声音库**：内置铃声、广播体操等示例，可以追加本地音频（仅存储 base64 metadata，不离开本机）。
- **个性化偏好**：语言、主题、全局音量、默认提前分钟、桌面通知等都可在设置页中调节。

## 🔐 权限说明
| 权限 | 用途 |
| --- | --- |
| `alarms` | 创建倒计时、课节与间隔提醒 |
| `notifications` | 在桌面通知中心展示提醒卡片 |
| `storage` | 存储排程、音频、偏好等数据 |
| `offscreen` | 当 popup 关闭时在后台播放提示音 |

隐私政策详见 `privacy-policy.md`，扩展不上传任何个人数据。

## 🗺️ Roadmap
1. **MVP**（当前）：倒计时、课程表、间隔提醒、声音库、双语界面。
2. **v1.1**：课表模板导入导出、更多主题、快捷键。
3. **v1.2**：可选云同步、统计报表、课堂广播模式。

欢迎通过 issue / PR 反馈，建议附上截图 + 复现步骤，方便我们快速定位问题。*** End Patch*** 
