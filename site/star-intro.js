/* Local opening sequence: once per tab, cancellable, and independent of image loading. */
(() => {
  const root = document.documentElement;
  if (root.dataset.study !== 'reference') return;
  const dialog = document.getElementById('star-intro');
  const canvas = dialog?.querySelector('canvas');
  const copy = dialog?.querySelector('.star-intro-copy');
  const skip = dialog?.querySelector('.star-intro-skip');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const DURATION = 2400;
  let renderer = null, frame = 0, started = null, deadline = 0, running = false;
  let originalFocus = null, replaying = false;
  const smooth = (start, end, value) => {
    const t = Math.max(0, Math.min(1, (value - start) / (end - start)));
    return t * t * (3 - 2 * t);
  };

  function finish(focus = true) {
    if (!running && !root.dataset.starIntro) return;
    running = false;
    cancelAnimationFrame(frame); frame = 0;
    clearTimeout(deadline); clearTimeout(window.whisperIntroFallback);
    renderer?.destroy(); renderer = null;
    delete root.dataset.starIntro;
    if (dialog?.open) dialog.close();
    if (dialog) dialog.style.opacity = '';
    document.dispatchEvent(new Event('whisper:intro-end'));
    if (focus && !document.hidden) {
      const target = replaying && originalFocus?.isConnected ? originalFocus : document.getElementById('hero-title');
      if (target) {
        if (!target.matches('button,a')) target.setAttribute('tabindex', '-1');
        target.focus({preventScroll: true});
      }
    }
  }

  function tick(now) {
    if (!running) return;
    if (started === null) started = now;
    const progress = Math.min(1, (now - started) / DURATION);
    try {
      renderer.draw(progress);
      const enter = smooth(.26, .49, progress), exit = smooth(.74, .92, progress);
      copy.style.opacity = String(enter * (1 - exit));
      copy.style.transform = `translateY(${(1 - enter) * 12}px)`;
      dialog.style.opacity = String(1 - smooth(.79, 1, progress));
      if (progress >= .79 && root.dataset.starIntro !== 'revealing') {
        root.dataset.starIntro = 'revealing';
        document.dispatchEvent(new Event('whisper:intro-end'));
      }
    } catch {
      finish(); return;
    }
    if (progress >= 1) finish();
    else frame = requestAnimationFrame(tick);
  }

  function start(manual = false) {
    if (running) return;
    if (!dialog || !canvas || !copy || !window.WhisperStarIntroRenderer || reduced.matches || document.hidden) {
      finish(false); return;
    }
    originalFocus = document.activeElement;
    replaying = manual;
    try {
      renderer = window.WhisperStarIntroRenderer.create(canvas);
      running = true; started = null;
      root.dataset.starIntro = 'playing';
      dialog.style.opacity = '1'; copy.style.opacity = '0';
      if (manual) window.scrollTo({top: 0, behavior: 'instant'});
      dialog.showModal();
      renderer.resize(); renderer.draw(0);
      skip.focus({preventScroll: true});
      try { sessionStorage.setItem('whisper:intro:seen:v1', '1'); } catch {}
      document.dispatchEvent(new Event('whisper:intro-start'));
      clearTimeout(window.whisperIntroFallback);
      deadline = setTimeout(() => finish(), DURATION + 700);
      frame = requestAnimationFrame(tick);
    } catch { finish(false); }
  }

  skip?.addEventListener('click', () => finish());
  dialog?.addEventListener('cancel', event => { event.preventDefault(); finish(); });
  dialog?.addEventListener('close', () => { if (running) finish(false); });
  document.addEventListener('whisper:intro-failsafe', () => finish(false));
  document.addEventListener('visibilitychange', () => { if (document.hidden) finish(false); });
  window.addEventListener('pagehide', () => finish(false));
  window.addEventListener('resize', () => { if (running) renderer?.resize(); }, {passive: true});
  reduced.addEventListener('change', () => { if (reduced.matches) finish(); });
  if (root.dataset.starIntro === 'pending') start();
})();
