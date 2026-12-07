import {createRoot} from 'react-dom/client';
import {registerSW} from 'virtual:pwa-register';
import App from './App.tsx';
import { CloudErrorBoundary } from './components/CloudErrorBoundary.tsx';
import './index.css';

if (
  typeof window !== 'undefined' &&
  (window.location.protocol === 'http:' || window.location.protocol === 'https:') &&
  'serviceWorker' in navigator
) {
  if (import.meta.env.DEV) {
    navigator.serviceWorker
      .getRegistrations()
      .then((regs) => Promise.all(regs.map((r) => r.unregister())))
      .catch(() => {});
    if ('caches' in window) {
      caches
        .keys()
        .then((keys) =>
          Promise.all(
            keys
              .filter((k) => k.includes('workbox') || k.includes('precache'))
              .map((k) => caches.delete(k)),
          ),
        )
        .catch(() => {});
    }
  } else {
    const hadController = Boolean(navigator.serviceWorker.controller);
    let refreshing = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController || refreshing) return;
      try {
        if (sessionStorage.getItem('wc_sw_reloaded') === '1') return;
        sessionStorage.setItem('wc_sw_reloaded', '1');
      } catch {
        // Ignore storage restrictions
      }
      refreshing = true;
      window.location.reload();
    });

    registerSW({
      immediate: true,
      onRegisteredSW(_swUrl, registration) {
        if (registration) {
          registration.update().catch(() => {});
        }
      },
    });
  }
}

createRoot(document.getElementById('root')!).render(
  <CloudErrorBoundary>
    <App />
  </CloudErrorBoundary>,
);
