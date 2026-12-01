// Registers the PWA service worker (public/sw.js) in production builds only,
// so the Vite dev server and its /api proxy keep working without caching.
export function registerServiceWorker({
  enabled = import.meta.env.PROD,
  navigatorRef = globalThis.navigator,
  windowRef = globalThis.window,
} = {}) {
  if (!enabled || !navigatorRef || !('serviceWorker' in navigatorRef) || !windowRef) {
    return false;
  }
  windowRef.addEventListener('load', () => {
    navigatorRef.serviceWorker.register('/sw.js').catch(() => {
      // The app works the same without the service worker.
    });
  });
  return true;
}
