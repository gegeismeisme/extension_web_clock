import React from 'react';
import ReactDOM from 'react-dom/client';
import '../styles/global.css';
import { I18nProvider, initI18n } from '../shared/i18n';
import SettingsApp from './App';

initI18n();

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <I18nProvider>
      <SettingsApp />
    </I18nProvider>
  </React.StrictMode>,
);
