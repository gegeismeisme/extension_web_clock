import { defineManifest } from '@crxjs/vite-plugin';
import packageJson from './package.json' with { type: 'json' };

export default defineManifest({
  manifest_version: 3,
  name: 'WebClock',
  description:
    'School-bell inspired timers with countdowns, timetable alerts, and multilingual UI for Chrome & Edge.',
  version: packageJson.version ?? '0.1.0',
  default_locale: 'en',
  action: {
    default_title: 'WebClock',
    default_popup: 'popup.html',
  },
  options_ui: {
    page: 'settings.html',
    open_in_tab: true,
  },
  background: {
    service_worker: 'src/background/index.ts',
    type: 'module',
  },
  permissions: ['alarms', 'storage', 'notifications', 'offscreen'],
  icons: {
    '16': 'icon-16.png',
    '32': 'icon-32.png',
    '48': 'icon-48.png',
    '128': 'icon-128.png',
  },
  web_accessible_resources: [
    {
      resources: ['offscreen.html', 'icon-16.png', 'icon-32.png', 'icon-48.png', 'icon-128.png'],
      matches: ['<all_urls>'],
    },
  ],
});
