# WebClock Privacy Policy / WebClock 隐私政策

_Last updated / 最后更新：2025-11-12_

## 1. Overview / 概述
WebClock 是一款运行在浏览器本地的 Chrome/Edge 扩展。我们不运行服务器，不收集、不出售、不分享任何可识别个人身份的信息。所有数据都仅保存在您的设备上，可由您完全控制。

## 2. Data We Store Locally / 本地存储内容
- **Timers & schedules / 计时与课程表**：倒计时、课程表、间隔提醒等，通过 `chrome.storage.sync`（若超限则退回 `chrome.storage.local`）保存。
- **Audio metadata / 音频元数据**：用户上传的提示音仅存储文件名、大小、Base64 缓存用于本地播放，文件不会离开设备。
- **Preferences / 偏好设置**：主题、语言、音量、通知、默认铃声等 UI 配置。

## 3. Data We Do NOT Collect / 我们不会收集
- 不访问联系人、浏览历史、账号或支付信息。
- 不包含广告组件、第三方分析 SDK、跟踪脚本。
- 不会把任何数据发送到云端或第三方服务。

## 4. Audio Handling / 音频处理
- 上传音频只在浏览器沙箱内解码，并通过 offscreen 文档播放。
- 随扩展提供的示例音频为自制合成音，不涉及版权风险。

## 5. Permissions & Rationale / 权限及用途
| Permission | Purpose |
| --- | --- |
| `storage` | 持久化您的定时、课表、声音与偏好设置。 |
| `alarms` | 调度倒计时和课程提醒。 |
| `notifications` | 在提醒触发时显示系统通知。 |
| `offscreen` | 在后台播放提示音和可选震动。 |
| `scripting` | 仅用于扩展自有页面的注入（无站外脚本）。 |

所有权限都只用于上述功能，不会被重定向或共享给其他服务。

## 6. Data Retention & Deletion / 数据保留与删除
- 数据只存在于您的浏览器，卸载扩展或清空浏览器数据即可彻底删除。
- 设置页提供清空课表/声音等按钮，随时可以重置。

## 7. Security / 安全承诺
- 扩展基于 Manifest V3，采用 service worker 限制驻留后台时间。
- 源码使用现代 React/Vite 架构，可接受安全审计。
- 浏览器沙箱及权限模型阻止我们访问超出声明范围的资源。

## 8. Contact / 联系方式
如需更多隐私信息或希望报告漏洞问题，请联系：`260316514@qq.com`。我们将在 7 个工作日内回复。
