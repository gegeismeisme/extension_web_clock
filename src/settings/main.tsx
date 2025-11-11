import React from 'react';
import ReactDOM from 'react-dom/client';
import '../styles/global.css';
import { initI18n } from '../shared/i18n';
import SettingsApp from './App';

initI18n();

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <SettingsApp />
  </React.StrictMode>,
);
