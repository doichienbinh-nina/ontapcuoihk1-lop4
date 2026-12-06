import { useEffect, useRef } from 'react';

interface FireworkRocket {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  pattern: 'chrysanthemum' | 'ring' | 'star' | 'willow';
  trail: Array<{ x: number; y: number }>;
}

interface FireworkSpark {
  active: boolean;
  x: number;
  y: number;
  px: number;
  py: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
  secondaryColor: string;
  gravity: number;
  drag: number;
  twinkle: boolean;
  isStar: boolean;
}

interface FlashHalo {
  active: boolean;
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  color: string;
}

interface FireworksCanvasProps {
  active: boolean;
  /** Increment to replay the celebratory salvo on demand */
  replayNonce?: number;
}

const MAX_ROCKETS = 12;
const MAX_SPARKS = 360;
const MAX_HALOS = 12;

const FESTIVE_PALETTES = [
  ['#F59E0B', '#FEF08A'], // Golden Sunburst
  ['#0EA5E9', '#BAE6FD'], // Sky Azure
  ['#F43F5E', '#FECDD3'], // Ruby Blossom
  ['#10B981', '#A7F3D0'], // Emerald Spark
  ['#8B5CF6', '#DDD6FE'], // Royal Violet
  ['#FB923C', '#FED7AA'], // Festive Tangerine
];

const PATTERNS: FireworkRocket['pattern'][] = ['chrysanthemum', 'star', 'ring', 'willow'];

/**
 * Full-viewport HTML5 Canvas fireworks celebration triggered exclusively
 * when a student achieves a perfect matrix score on a quiz/exam set.
 * Transparent overlay (`pointer-events-none`) so all UI buttons stay clickable.
 */
export function FireworksCanvas({ active, replayNonce = 0 }: FireworksCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    // If reduced motion is enabled, draw a single crisp static festive star-burst frame
    if (prefersReduced) {
      ctx.clearRect(0, 0, width, height);
      const bursts = [
        { x: width * 0.22, y: height * 0.26, color: '#F59E0B' },
        { x: width * 0.78, y: height * 0.24, color: '#0EA5E9' },
        { x: width * 0.5, y: height * 0.16, color: '#F43F5E' },
      ];
      for (const b of bursts) {
        for (let i = 0; i < 16; i++) {
          const a = (Math.PI * 2 * i) / 16;
          ctx.strokeStyle = b.color;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(b.x + Math.cos(a) * 10, b.y + Math.sin(a) * 10);
          ctx.lineTo(b.x + Math.cos(a) * 44, b.y + Math.sin(a) * 44);
          ctx.stroke();
        }
      }
      window.addEventListener('resize', resize);
      return () => window.removeEventListener('resize', resize);
    }

    const rockets: FireworkRocket[] = Array.from({ length: MAX_ROCKETS }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      targetY: 0,
      color: '#F59E0B',
      pattern: 'chrysanthemum',
      trail: [],
    }));

    const sparks: FireworkSpark[] = Array.from({ length: MAX_SPARKS }, () => ({
      active: false,
      x: 0,
      y: 0,
      px: 0,
      py: 0,
      vx: 0,
      vy: 0,
      size: 3,
      life: 0,
      maxLife: 1,
      color: '#F59E0B',
      secondaryColor: '#FEF08A',
      gravity: 220,
      drag: 0.97,
      twinkle: false,
      isStar: false,
    }));

    const halos: FlashHalo[] = Array.from({ length: MAX_HALOS }, () => ({
      active: false,
      x: 0,
      y: 0,
      radius: 0,
      maxRadius: 90,
      life: 0,
      maxLife: 0.42,
      color: '#FEF08A',
    }));

    let rocketCursor = 0;
    let sparkCursor = 0;
    let haloCursor = 0;
    let patternCursor = 0;

    const launchRocket = (normX?: number, normTargetY?: number) => {
      const r = rockets[rocketCursor];
      rocketCursor = (rocketCursor + 1) % MAX_ROCKETS;
      const palette = FESTIVE_PALETTES[Math.floor(Math.random() * FESTIVE_PALETTES.length)];
      const startX = (normX ?? 0.14 + Math.random() * 0.72) * width;
      const targetY = (normTargetY ?? 0.14 + Math.random() * 0.28) * height;
      const riseHeight = Math.max(160, height - targetY);
      const vy = -Math.sqrt(2 * 820 * riseHeight);

      r.active = true;
      r.x = startX;
      r.y = height + 10;
      r.vx = (Math.random() - 0.5) * 48;
      r.vy = vy;
      r.targetY = targetY;
      r.color = palette[0];
      r.pattern = PATTERNS[patternCursor % PATTERNS.length];
      patternCursor++;
      r.trail = [{ x: r.x, y: r.y }];
    };

    const detonate = (r: Pick<FireworkRocket, 'x' | 'y' | 'color' | 'pattern'>) => {
      const palette =
        FESTIVE_PALETTES.find((p) => p[0] === r.color) ?? FESTIVE_PALETTES[0];

      // Expanding bright apex flash halo
      const halo = halos[haloCursor];
      haloCursor = (haloCursor + 1) % MAX_HALOS;
      halo.active = true;
      halo.x = r.x;
      halo.y = r.y;
      halo.radius = 8;
      halo.maxRadius = 78 + Math.random() * 34;
      halo.life = 0;
      halo.maxLife = 0.42;
      halo.color = palette[1];

      const sparkCount = r.pattern === 'ring' ? 38 : r.pattern === 'star' ? 48 : 56;

      for (let i = 0; i < sparkCount; i++) {
        const s = sparks[sparkCursor];
        sparkCursor = (sparkCursor + 1) % MAX_SPARKS;

        let angle = (Math.PI * 2 * i) / sparkCount;
        let speed = 180;

        if (r.pattern === 'chrysanthemum') {
          angle += (Math.random() - 0.5) * 0.18;
          speed = 115 + Math.random() * 185;
        } else if (r.pattern === 'ring') {
          speed = 190 + (Math.random() - 0.5) * 18;
        } else if (r.pattern === 'star') {
          // 5-pointed star radial velocity modulation
          const arm = Math.abs(Math.cos(2.5 * angle));
          speed = 95 + arm * 175 + (Math.random() - 0.5) * 14;
        } else {
          // willow: long cascading golden arcs
          angle += (Math.random() - 0.5) * 0.25;
          speed = 95 + Math.random() * 150;
        }

        s.active = true;
        s.x = r.x;
        s.y = r.y;
        s.px = r.x;
        s.py = r.y;
        s.vx = Math.cos(angle) * speed;
        s.vy = Math.sin(angle) * speed;
        s.size = r.pattern === 'willow' ? 3.0 : 2.8 + Math.random() * 2.2;
        s.life = 0;
        s.maxLife = r.pattern === 'willow' ? 1.6 + Math.random() * 0.45 : 1.15 + Math.random() * 0.45;
        s.color = i % 4 === 0 ? palette[1] : palette[0];
        s.secondaryColor = palette[1];
        s.gravity = r.pattern === 'willow' ? 255 : 190;
        s.drag = r.pattern === 'willow' ? 0.962 : 0.972;
        s.twinkle = i % 3 === 0;
        s.isStar = i % 6 === 0;
      }
    };

    const drawFiveStar = (cx: number, cy: number, outerR: number) => {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? outerR : outerR * 0.45;
        const a = (Math.PI * i) / 5 - Math.PI / 2;
        const px = cx + Math.cos(a) * r;
        const py = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    };

    // Instant opening high-altitude celebratory bursts so the sky blooms immediately
    const openingBursts: Array<{
      delay: number;
      normX: number;
      normY: number;
      paletteIdx: number;
      pattern: FireworkRocket['pattern'];
    }> = [
      { delay: 80, normX: 0.2, normY: 0.22, paletteIdx: 0, pattern: 'chrysanthemum' },
      { delay: 240, normX: 0.8, normY: 0.2, paletteIdx: 2, pattern: 'star' },
      { delay: 420, normX: 0.5, normY: 0.16, paletteIdx: 1, pattern: 'ring' },
    ];

    // Choreographed ascending rocket salvo (8.5 seconds of staggered bursts)
    const launchScheduleMs = [
      120, 420,
      980, 1340,
      1900, 2250, 2600,
      3350, 3800,
      4600, 5050, 5450,
      6400, 7000,
    ];
    const presetCoords: Array<[number, number]> = [
      [0.3, 0.25], [0.7, 0.23],
      [0.18, 0.22], [0.82, 0.2],
      [0.16, 0.2], [0.5, 0.19], [0.84, 0.2],
      [0.26, 0.24], [0.74, 0.22],
      [0.18, 0.22], [0.5, 0.15], [0.82, 0.22],
      [0.36, 0.2], [0.64, 0.2],
    ];

    const scheduledTimers: number[] = [
      ...openingBursts.map((b) =>
        window.setTimeout(() => {
          detonate({
            x: b.normX * width,
            y: b.normY * height,
            color: FESTIVE_PALETTES[b.paletteIdx][0],
            pattern: b.pattern,
          });
        }, b.delay)
      ),
      ...launchScheduleMs.map((delay, idx) =>
        window.setTimeout(() => {
          const coords = presetCoords[idx];
          launchRocket(coords?.[0], coords?.[1]);
        }, delay)
      ),
    ];

    let rafTimer: number | null = null;
    let lastTime = performance.now();
    let elapsed = 0;

    const tick = (now: number) => {
      const dt = Math.min(Math.max((now - lastTime) / 1000, 0), 0.05);
      lastTime = now;
      elapsed += dt;

      ctx.clearRect(0, 0, width, height);

      let anyAlive = elapsed < 8.4;

      // Update & draw ascending rockets
      for (let i = 0; i < MAX_ROCKETS; i++) {
        const r = rockets[i];
        if (!r.active) continue;
        anyAlive = true;

        r.vy += 820 * dt;
        r.x += r.vx * dt;
        r.y += r.vy * dt;
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 7) r.trail.shift();

        // Draw rocket tail streak
        if (r.trail.length >= 2) {
          ctx.save();
          ctx.lineCap = 'round';
          for (let t = 1; t < r.trail.length; t++) {
            const p0 = r.trail[t - 1];
            const p1 = r.trail[t];
            const alpha = t / r.trail.length;
            ctx.strokeStyle = r.color;
            ctx.globalAlpha = alpha * 0.85;
            ctx.lineWidth = 2 + alpha * 2;
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.stroke();
          }
          // Glowing rocket head
          ctx.globalAlpha = 1;
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(r.x, r.y, 3.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        if (r.y <= r.targetY || r.vy >= -40) {
          r.active = false;
          detonate(r);
        }
      }

      // Draw expanding flash halos
      for (let i = 0; i < MAX_HALOS; i++) {
        const h = halos[i];
        if (!h.active) continue;
        anyAlive = true;
        h.life += dt;
        if (h.life >= h.maxLife) {
          h.active = false;
          continue;
        }
        const p = h.life / h.maxLife;
        const rad = h.radius + (h.maxRadius - h.radius) * (1 - Math.pow(1 - p, 2));
        ctx.save();
        ctx.globalAlpha = (1 - p) * 0.45;
        const grad = ctx.createRadialGradient(h.x, h.y, 2, h.x, h.y, rad);
        grad.addColorStop(0, '#FFFFFF');
        grad.addColorStop(0.45, h.color);
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(h.x, h.y, rad, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Update & draw firework sparks
      const dragPow = Math.pow(0.97, dt * 60);
      for (let i = 0; i < MAX_SPARKS; i++) {
        const s = sparks[i];
        if (!s.active) continue;
        anyAlive = true;

        s.life += dt;
        if (s.life >= s.maxLife) {
          s.active = false;
          continue;
        }

        s.px = s.x;
        s.py = s.y;
        const localDrag = s.drag === 0.972 ? dragPow : Math.pow(s.drag, dt * 60);
        s.vx *= localDrag;
        s.vy *= localDrag;
        s.vy += s.gravity * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;

        const progress = s.life / s.maxLife;
        let alpha = progress < 0.65 ? 1 : (1 - progress) / 0.35;
        if (s.twinkle && progress > 0.45) {
          alpha *= 0.45 + 0.55 * Math.abs(Math.sin(elapsed * 26 + i));
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
        ctx.strokeStyle = s.color;
        ctx.lineWidth = s.size * 0.9;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(s.px, s.py);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();

        ctx.fillStyle = progress < 0.25 ? '#FFFFFF' : s.color;
        if (s.isStar) {
          drawFiveStar(s.x, s.y, s.size * 1.65);
        } else {
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.size * 0.72, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      if (anyAlive && !document.hidden) {
        rafTimer = window.setTimeout(() => tick(performance.now()), 25);
      } else if (!anyAlive) {
        ctx.clearRect(0, 0, width, height);
      }
    };

    tick(performance.now());
    window.addEventListener('resize', resize);

    return () => {
      for (const t of scheduledTimers) clearTimeout(t);
      if (rafTimer !== null) clearTimeout(rafTimer);
      window.removeEventListener('resize', resize);
    };
  }, [active, replayNonce]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      data-testid="fireworks-canvas"
      data-active="true"
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-40"
    />
  );
}
