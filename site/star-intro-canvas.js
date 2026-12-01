/* A finite constellation drawing; the opening controller owns its single RAF. */
(() => {
  'use strict';
  const COLORS = ['54,207,224', '132,96,255', '243,126,191'];
  const clamp = value => Math.max(0, Math.min(1, value));
  const smooth = value => { const t = clamp(value); return t * t * (3 - 2 * t); };
  const mix = (from, to, amount) => from + (to - from) * amount;
  const anchors = [[-.5, -.23], [-.25, .23], [0, -.13], [.25, .23], [.5, -.23]];

  function create(canvas) {
    const context = canvas.getContext('2d');
    if (!context) throw new Error('The opening canvas is unavailable.');
    let width = 1, height = 1, scale = 1, lastProgress = 0, disposed = false;
    let seed = 5122;
    const random = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const stars = Array.from({length: 64}, (_, index) => {
      const x = random(), y = random();
      return {
        x, y: y > .49 && y < .72 && x > .18 && x < .82 ? y - .35 : y,
        endX: index % 2 ? .04 + random() * .23 : .73 + random() * .23,
        endY: .04 + random() * .92,
        phase: random() * Math.PI * 2,
        radius: .8 + random() * .9,
        color: COLORS[Math.min(2, Math.floor(index / 7)) % 3],
        point: null
      };
    });
    // Twenty-one points trace the four strokes without adding a second logo asset.
    for (let i = 0; i < 21; i++) {
      const segment = Math.min(3, Math.floor(i / 5));
      const t = (i - segment * 5) / 5;
      stars[i].point = [mix(anchors[segment][0], anchors[segment + 1][0], t),
        mix(anchors[segment][1], anchors[segment + 1][1], t)];
    }
    stars.forEach((star, index) => {
      if (index >= 21) star.color = COLORS[index % COLORS.length];
    });

    function coordinates(star, index, progress) {
      const gather = smooth((progress - .015 - (index % 5) * .006) / .28);
      const release = smooth((progress - .73) / .27);
      let x = star.x * width, y = star.y * height;
      if (star.point) {
        x = mix(x, width * .5 + star.point[0] * scale, gather);
        y = mix(y, height * .36 + star.point[1] * scale, gather);
        x = mix(x, star.endX * width, release);
        y = mix(y, star.endY * height, release);
      } else {
        x += Math.cos(star.phase + progress * .8) * 9;
        y += Math.sin(star.phase + progress * .8) * 9;
      }
      return {x, y};
    }

    function line(from, to, fraction, color, opacity, thickness = .7) {
      if (fraction <= 0 || opacity <= 0) return;
      context.beginPath();
      context.moveTo(from.x, from.y);
      context.lineTo(mix(from.x, to.x, clamp(fraction)), mix(from.y, to.y, clamp(fraction)));
      context.lineWidth = thickness;
      context.strokeStyle = `rgba(${color},${opacity})`;
      context.stroke();
    }

    function draw(progress) {
      if (disposed) return;
      lastProgress = clamp(Number.isFinite(progress) ? progress : 0);
      const p = lastProgress;
      context.clearRect(0, 0, width, height);
      const points = stars.map((star, index) => coordinates(star, index, p));
      const entrance = .2 + .8 * smooth(p / .13);
      const constellation = smooth((p - .19) / .12) * (1 - smooth((p - .76) / .2));
      const connectionDistance = Math.min(145, width * .27);

      // Distant links retain the existing site's quiet, sparse star-chain texture.
      context.shadowBlur = 0;
      for (let i = 21; i < points.length; i++) {
        for (let j = i + 1; j < points.length; j++) {
          const distance = Math.hypot(points[i].x - points[j].x, points[i].y - points[j].y);
          if (distance < connectionDistance) {
            line(points[i], points[j], 1, '143,160,217',
              (1 - distance / connectionDistance) * .2 * entrance);
          }
        }
      }

      // Subtle construction lines connect the W's vertices like an architectural study.
      const guides = [[0, 10], [10, 20], [5, 15], [0, 15], [5, 20]];
      guides.forEach(([from, to], index) => {
        line(points[from], points[to], smooth((p - .3 - index * .025) / .2),
          '161,156,214', .2 * constellation);
      });
      context.lineCap = 'round';
      for (let i = 0; i < 20; i++) {
        const fraction = clamp((p - .19) / .36 * 20 - i);
        const color = COLORS[Math.min(2, Math.floor(i / 7))];
        context.shadowBlur = 9;
        context.shadowColor = `rgba(${color},.45)`;
        line(points[i], points[i + 1], fraction, color, .88 * constellation, 1.15);
      }
      context.shadowBlur = 0;

      points.forEach((point, index) => {
        const star = stars[index];
        const core = index < 21;
        const vertex = core && index % 5 === 0;
        const opacity = entrance * (core ? .5 + constellation * .45 : .38);
        const radius = star.radius + (vertex ? constellation * 1.3 : 0);
        if (vertex) {
          const glow = context.createRadialGradient(point.x, point.y, 0, point.x, point.y, 16);
          glow.addColorStop(0, `rgba(${star.color},${constellation * .24})`);
          glow.addColorStop(1, `rgba(${star.color},0)`);
          context.fillStyle = glow;
          context.beginPath();context.arc(point.x, point.y, 16, 0, Math.PI * 2);context.fill();
        }
        context.fillStyle = `rgba(${star.color},${opacity})`;
        context.beginPath();context.arc(point.x, point.y, radius, 0, Math.PI * 2);context.fill();
        if (vertex && constellation > 0) {
          context.fillStyle = `rgba(237,244,255,${constellation * .85})`;
          context.beginPath();context.arc(point.x, point.y, .85, 0, Math.PI * 2);context.fill();
        }
      });
    }

    function resize() {
      if (disposed) return;
      width = Math.max(1, canvas.clientWidth);
      height = Math.max(1, canvas.clientHeight);
      scale = Math.min(width * .68, 560, height * .52);
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw(lastProgress);
    }

    function destroy() {
      if (disposed) return;
      context.clearRect(0, 0, width, height);
      disposed = true;
    }
    resize();
    return {draw, resize, destroy};
  }

  window.WhisperStarIntroRenderer = {create};
})();
