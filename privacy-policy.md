# WebClock Privacy Policy / 隐私政策

_Last updated: 2024-__ (update when publishing)_

## 1. Overview / 概述
WebClock 是一款运行在用户本地浏览器内的扩展。我们不运行后端服务器，也不会收集、出售或共享任何可识别个人身份的信息。

## 2. Data We Store Locally / 本地存储的数据
- **Timers & schedules**：倒计时、课程表、间隔提醒配置保存在 `chrome.storage`（优先 `sync`，容量不足时退回 `local`）。
- **Audio metadata**：当用户选择本地音频时，仅在浏览器内保存文件名、长度、Base64 缓存片段以便重播；文件本身不上传。
- **Preferences**：主题、语言、音量、通知偏好等界面设置。

## 3. Data We Do NOT Collect / 我们不收集
- 不访问或上传任何联系人、浏览器历史、账户信息。
- 不包含广告、分析 SDK、第三方追踪脚本。
- 不会将数据发送到云端或第三方服务。

## 4. Audio Handling / 音频处理
- 上传音频仅在用户设备内解码与播放。
- 可选的广播体操等示例音频随扩展包发布，不涉及版权风险。

## 5. Permissions / 权限
- `alarms`：调度提醒。
- `notifications`：展示系统通知。
- `storage`：保存用户配置。
- `offscreen`：在后台播放音频。
- `scripting`：仅用于扩展自有页面。

这些权限仅服务于核心功能，不会被用作其他用途。

## 6. Data Retention & Deletion / 保留与删除
- 所有数据仅存在于用户浏览器内，随浏览器卸载或手动清除存储即被删除。
- 设置页面提供“一键重置”功能，用于删除所有配置和缓存音频。

## 7. Security / 安全
- 扩展代码开源，可供审计。
- 采用 Manifest V3 service worker，限制长驻后台以减少攻击面。
- 本地数据通过浏览器沙箱机制保护，开发团队无法访问。

## 8. Contact / 联系方式
如需更多隐私说明或希望报告漏洞，请发送邮件至 `privacy@webclock.app`（示例地址，可根据实际发布渠道调整）。
