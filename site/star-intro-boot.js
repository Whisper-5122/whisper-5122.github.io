/* Decide before first paint; a missing animation must never hide the website. */
(() => {
  const root = document.documentElement;
  if (root.dataset.study !== 'reference') return;
  const key = 'whisper:intro:seen:v1';
  let seen = false;
  try { seen = sessionStorage.getItem(key) === '1'; } catch {}
  const navigation = performance.getEntriesByType('navigation')[0];
  const internalVisit = document.referrer && new URL(document.referrer).origin === location.origin;
  if (seen || location.hash || internalVisit || navigation?.type === 'back_forward' ||
      matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  root.dataset.starIntro = 'pending';
  window.whisperIntroFallback = setTimeout(() => {
    document.dispatchEvent(new Event('whisper:intro-failsafe'));
    document.getElementById('star-intro')?.close();
    delete root.dataset.starIntro;
    document.dispatchEvent(new Event('whisper:intro-end'));
  }, 4200);
})();
