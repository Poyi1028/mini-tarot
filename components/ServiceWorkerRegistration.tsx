'use client';
import { useEffect } from 'react';

export function ServiceWorkerRegistration() {
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;

    if (process.env.NODE_ENV !== 'production') {
      // A production worker left on localhost can serve stale Next chunks and
      // make current UI work appear broken. Keep development network-only.
      void navigator.serviceWorker
        .getRegistrations()
        .then((registrations) => Promise.all(registrations.map((registration) => registration.unregister())))
        .catch(() => undefined);

      if ('caches' in window) {
        void window.caches
          .keys()
          .then((keys) =>
            Promise.all(keys.filter((key) => key.startsWith('mini-tarot-')).map((key) => window.caches.delete(key))),
          )
          .catch(() => undefined);
      }
      return;
    }

    void navigator.serviceWorker.register('/sw.js').catch(() => undefined);
  }, []);
  return null;
}
