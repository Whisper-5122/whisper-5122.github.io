/* Local reference study: decorative feedback never replaces content or native input. */
(() => {
  if (document.documentElement.dataset.study !== 'reference') return;

  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const hero = document.querySelector('.ref-hero');
  const canvas = document.getElementById('reference-particles');
  const context = canvas?.getContext('2d');
  const cursor = document.querySelector('.ref-cursor');
  const magnets = [...document.querySelectorAll('[data-ref-magnetic]')];
  const tilts = [...document.querySelectorAll('[data-ref-tilt]')];
  const revealAnimations = new Set();
  let enabled = false;
  let heroVisible = true;
  let particleFrame = 0;
  let cursorFrame = 0;
  let lastFrameTime = 0;
  let width = 1;
  let height = 1;
  let particles = [];
  const pointer = {x: -9999, y: -9999};
  const cursorPoint = {x: 0, y: 0};
  const colors = ['132,96,255', '54,207,224', '243,126,191'];
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

  function resetMagnet(element) {
    element.style.setProperty('--ref-magnetic-x', '0px');
    element.style.setProperty('--ref-magnetic-y', '0px');
  }
  function resetTilt(element) {
    element.style.setProperty('--ref-tilt-x', '0deg');
    element.style.setProperty('--ref-tilt-y', '0deg');
    element.classList.remove('ref-tilt-active');
  }
  function hideCursor() {
    cursor?.classList.remove('ref-cursor-visible', 'ref-cursor-hover');
    if (cursorFrame) cancelAnimationFrame(cursorFrame);
    cursorFrame = 0;
  }

  magnets.forEach(element => {
    resetMagnet(element);
    element.addEventListener('pointermove', event => {
      if (!enabled || event.pointerType === 'touch') return;
      const rect = element.getBoundingClientRect();
      const x = clamp((event.clientX - rect.left - rect.width / 2) * .1, -5, 5);
      const y = clamp((event.clientY - rect.top - rect.height / 2) * .1, -5, 5);
      element.style.setProperty('--ref-magnetic-x', `${x.toFixed(2)}px`);
      element.style.setProperty('--ref-magnetic-y', `${y.toFixed(2)}px`);
    }, {passive: true});
    element.addEventListener('pointerleave', () => resetMagnet(element));
    element.addEventListener('blur', () => resetMagnet(element));
  });

  tilts.forEach(element => {
    resetTilt(element);
    element.addEventListener('pointermove', event => {
      if (!enabled || event.pointerType === 'touch') return;
      const rect = element.getBoundingClientRect();
      const x = clamp((event.clientX - rect.left) / Math.max(rect.width, 1) - .5, -.5, .5);
      const y = clamp((event.clientY - rect.top) / Math.max(rect.height, 1) - .5, -.5, .5);
      element.style.setProperty('--ref-tilt-x', `${(-y * 6).toFixed(2)}deg`);
      element.style.setProperty('--ref-tilt-y', `${(x * 6).toFixed(2)}deg`);
      element.classList.add('ref-tilt-active');
    }, {passive: true});
    element.addEventListener('pointerleave', () => resetTilt(element));
    element.addEventListener('blur', () => resetTilt(element));
  });

  if (cursor) {
    cursor.setAttribute('aria-hidden', 'true');
    document.addEventListener('pointermove', event => {
      if (!enabled || event.pointerType === 'touch') { hideCursor(); return; }
      cursorPoint.x = event.clientX;
      cursorPoint.y = event.clientY;
      cursor.classList.add('ref-cursor-visible');
      cursor.classList.toggle('ref-cursor-hover', !!event.target.closest('a, button, [data-ref-tilt]'));
      if (!cursorFrame) cursorFrame = requestAnimationFrame(() => {
        cursorFrame = 0;
        cursor.style.transform = `translate3d(${cursorPoint.x}px, ${cursorPoint.y}px, 0) translate(-50%, -50%)`;
      });
    }, {passive: true});
    document.documentElement.addEventListener('pointerleave', hideCursor);
    window.addEventListener('blur', hideCursor);
  }

  function seedParticles() {
    const count = clamp(Math.round(width / 24), 40, 65);
    particles = Array.from({length: count}, (_, index) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - .5) * .22,
      vy: (Math.random() - .5) * .22,
      baseX: (Math.random() - .5) * .18,
      baseY: (Math.random() - .5) * .18,
      radius: 1 + Math.random() * 1.2,
      color: colors[index % colors.length]
    }));
  }

  function drawParticles(move, elapsed = 16.7) {
    if (!context) return;
    context.clearRect(0, 0, width, height);
    const step = Math.min(elapsed / 16.7, 2);
    for (const particle of particles) {
      if (move) {
        const dx = particle.x - pointer.x;
        const dy = particle.y - pointer.y;
        const distance = Math.hypot(dx, dy);
        if (distance > 0 && distance < 140) {
          const force = (1 - distance / 140) * .25;
          particle.vx += dx / distance * force;
          particle.vy += dy / distance * force;
        }
        particle.vx += (particle.baseX - particle.vx) * .025;
        particle.vy += (particle.baseY - particle.vy) * .025;
        particle.x += particle.vx * step;
        particle.y += particle.vy * step;
        if (particle.x < -10) particle.x = width + 10;
        if (particle.x > width + 10) particle.x = -10;
        if (particle.y < -10) particle.y = height + 10;
        if (particle.y > height + 10) particle.y = -10;
      }
      context.beginPath();
      context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      context.fillStyle = `rgba(${particle.color}, .65)`;
      context.fill();
    }
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const first = particles[i], second = particles[j];
        const distance = Math.hypot(first.x - second.x, first.y - second.y);
        if (distance >= 145) continue;
        context.strokeStyle = `rgba(143,160,217,${(1 - distance / 145) * .23})`;
        context.lineWidth = .7;
        context.beginPath();
        context.moveTo(first.x, first.y);
        context.lineTo(second.x, second.y);
        context.stroke();
      }
    }
  }

  function tick(time) {
    particleFrame = 0;
    if (!enabled || !heroVisible || document.hidden || ['pending', 'playing'].includes(root.dataset.starIntro)) return;
    drawParticles(true, lastFrameTime ? time - lastFrameTime : 16.7);
    lastFrameTime = time;
    particleFrame = requestAnimationFrame(tick);
  }
  function syncParticles() {
    if (particleFrame) cancelAnimationFrame(particleFrame);
    particleFrame = 0;
    lastFrameTime = 0;
    if (!context) return;
    if (enabled && heroVisible && !document.hidden && !['pending', 'playing'].includes(root.dataset.starIntro)) particleFrame = requestAnimationFrame(tick);
    else if (!document.hidden && heroVisible) drawParticles(false);
  }
  function resizeCanvas() {
    if (!canvas || !context) return;
    const rect = canvas.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    const ratio = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    seedParticles();
    drawParticles(false);
  }

  if (canvas && context && hero) {
    canvas.setAttribute('aria-hidden', 'true');
    resizeCanvas();
    if ('ResizeObserver' in window) new ResizeObserver(resizeCanvas).observe(hero);
    else window.addEventListener('resize', resizeCanvas, {passive: true});
    hero.addEventListener('pointermove', event => {
      if (!enabled || event.pointerType === 'touch') return;
      const rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
    }, {passive: true});
    hero.addEventListener('pointerleave', () => { pointer.x = pointer.y = -9999; });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(entries => {
        heroVisible = entries[0].isIntersecting;
        syncParticles();
      }, {threshold: 0}).observe(hero);
    }
  }

  const revealElements = [...document.querySelectorAll('[data-ref-reveal]')];
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const element = entry.target;
        revealObserver.unobserve(element);
        element.classList.add('ref-revealed');
        if (!enabled || !element.animate) continue;
        const animation = element.animate([
          {opacity: 0, transform: 'translateY(24px)'},
          {opacity: 1, transform: 'translateY(0)'}
        ], {duration: 650, easing: 'cubic-bezier(.16,1,.3,1)'});
        revealAnimations.add(animation);
        animation.onfinish = animation.oncancel = () => revealAnimations.delete(animation);
      }
    }, {threshold: .08, rootMargin: '0px 0px -5% 0px'});
    revealElements.forEach(element => revealObserver.observe(element));
  }

  function updatePreferences() {
    enabled = !reduced.matches && fine.matches;
    root.classList.toggle('ref-motion-enabled', enabled);
    if (!enabled) {
      hideCursor();
      magnets.forEach(resetMagnet);
      tilts.forEach(resetTilt);
      pointer.x = pointer.y = -9999;
      [...revealAnimations].forEach(animation => animation.cancel());
    }
    syncParticles();
  }
  reduced.addEventListener('change', updatePreferences);
  document.addEventListener('whisper:intro-start', syncParticles);
  document.addEventListener('whisper:intro-end', syncParticles);
  fine.addEventListener('change', updatePreferences);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) hideCursor();
    syncParticles();
  });
  updatePreferences();
})();
