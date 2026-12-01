/* Shared controls for every page in the local preview. */
(() => {
  // Give revised local pages a new address so previously cached HTML is not reused.
  document.querySelectorAll('a[href]').forEach(link => {
    const raw = link.getAttribute('href');
    if (!raw || raw.startsWith('#') || link.hasAttribute('download')) return;
    const url = new URL(raw, location.href);
    if (url.origin !== location.origin || !/\/(?:index|images|awards|projects\/[a-zA-Z0-9_-]+)\.html$/.test(url.pathname)) return;
    url.searchParams.set('v', '20261202-dark');
    link.href = url.pathname + url.search + url.hash;
  });
  const topButton = document.createElement('button');
  topButton.type = 'button';
  topButton.className = 'site-top';
  topButton.textContent = 'TOP';
  topButton.setAttribute('aria-label', 'TOP · 回到页面顶部');
  topButton.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
    });
  });
  document.body.append(topButton);
})();
