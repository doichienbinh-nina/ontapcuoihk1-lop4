import { useEffect, useRef } from 'react';

interface Cloud {
  x: number;
  y: number;
  scale: number;
  speed: number;
  layer: number; // 0 = far, 1 = mid
}

interface Mote {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  phase: number;
  hue: string;
}

interface BurstParticle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  vRot: number;
  life: number;
  maxLife: number;
  color: string;
  shape: 'star' | 'gem' | 'circle';
}

const BURST_POOL_SIZE = 72;
const BURST_COLORS = ['#F59E0B', '#0EA5E9', '#10B981', '#F43F5E', '#8B5CF6', '#FBBF24'];

export function triggerSkyLabCelebration(intensity: 'small' | 'big' = 'small'): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('skylab:celebrate', { detail: { intensity } }));
}

export function SkyLabCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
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

    // Pre-rendered static sunlit sky backdrop so we never recompute full-screen gradients every frame
    const skyCache = document.createElement('canvas');
    const skyCacheCtx = skyCache.getContext('2d');

    const rebuildSkyCache = () => {
      skyCache.width = Math.max(1, Math.floor(width));
      skyCache.height = Math.max(1, Math.floor(height));
      if (!skyCacheCtx) return;

      const skyGrad = skyCacheCtx.createLinearGradient(0, 0, 0, height);
      skyGrad.addColorStop(0, '#D7EEFF');
      skyGrad.addColorStop(0.42, '#ECF7FF');
      skyGrad.addColorStop(1, '#FFFDF7');
      skyCacheCtx.fillStyle = skyGrad;
      skyCacheCtx.fillRect(0, 0, width, height);

      const sunGrad = skyCacheCtx.createRadialGradient(
        width * 0.86,
        height * 0.12,
        12,
        width * 0.86,
        height * 0.12,
        Math.max(width, height) * 0.34
      );
      sunGrad.addColorStop(0, 'rgba(255, 247, 214, 0.78)');
      sunGrad.addColorStop(0.45, 'rgba(254, 243, 199, 0.28)');
      sunGrad.addColorStop(1, 'rgba(254, 243, 199, 0)');
      skyCacheCtx.fillStyle = sunGrad;
      skyCacheCtx.fillRect(0, 0, width, height);
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      rebuildSkyCache();
    };
    resize();

    // Seed volumetric cel-shaded clouds
    const clouds: Cloud[] = [
      { x: width * 0.08, y: height * 0.14, scale: 0.85, speed: 9, layer: 0 },
      { x: width * 0.52, y: height * 0.1, scale: 1.05, speed: 7, layer: 0 },
      { x: width * 0.84, y: height * 0.22, scale: 0.78, speed: 11, layer: 0 },
      { x: width * 0.24, y: height * 0.78, scale: 1.15, speed: 14, layer: 1 },
      { x: width * 0.76, y: height * 0.82, scale: 0.96, speed: 12, layer: 1 },
    ];

    // Seed floating sunlight energy motes
    const motes: Mote[] = Array.from({ length: 18 }, (_, i) => ({
      x: (((i * 197) % 1000) / 1000) * width,
      y: (((i * 353) % 1000) / 1000) * height,
      r: 2 + (i % 4),
      vy: -(6 + (i % 5) * 2.5),
      vx: ((i % 3) - 1) * 4,
      phase: i * 0.7,
      hue: i % 3 === 0 ? '#38BDF8' : i % 3 === 1 ? '#FBBF24' : '#34D399',
    }));

    // Pre-allocated zero-GC particle pool
    const pool: BurstParticle[] = Array.from({ length: BURST_POOL_SIZE }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      size: 8,
      rotation: 0,
      vRot: 0,
      life: 0,
      maxLife: 1,
      color: '#F59E0B',
      shape: 'star',
    }));

    let poolCursor = 0;

    const spawnBurst = (intensity: 'small' | 'big') => {
      if (prefersReduced) return;
      const count = intensity === 'big' ? 42 : 18;
      const originX = width * 0.5;
      const originY = intensity === 'big' ? height * 0.34 : height * 0.42;

      for (let i = 0; i < count; i++) {
        const p = pool[poolCursor];
        poolCursor = (poolCursor + 1) % BURST_POOL_SIZE;
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
        const speed = (intensity === 'big' ? 190 : 130) + Math.random() * 200;
        p.active = true;
        p.x = originX + (Math.random() - 0.5) * 60;
        p.y = originY + (Math.random() - 0.5) * 24;
        p.vx = Math.cos(angle) * speed;
        p.vy = Math.sin(angle) * speed - 120;
        p.size = 6 + Math.random() * 7;
        p.rotation = Math.random() * Math.PI * 2;
        p.vRot = (Math.random() - 0.5) * 8;
        p.life = 0;
        p.maxLife = 0.9 + Math.random() * 0.5;
        p.color = BURST_COLORS[i % BURST_COLORS.length];
        p.shape = i % 3 === 0 ? 'star' : i % 3 === 1 ? 'gem' : 'circle';
      }
    };

    const onCelebrate = (e: Event) => {
      const detail = (e as CustomEvent<{ intensity?: 'small' | 'big' }>).detail;
      spawnBurst(detail?.intensity === 'big' ? 'big' : 'small');
    };

    window.addEventListener('resize', resize);
    window.addEventListener('skylab:celebrate', onCelebrate);

    const drawCelCloud = (c: Cloud) => {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.scale(c.scale, c.scale);
      ctx.globalAlpha = c.layer === 0 ? 0.62 : 0.78;

      ctx.fillStyle = '#C7E2FA';
      ctx.beginPath();
      ctx.ellipse(0, 14, 72, 22, 0, 0, Math.PI * 2);
      ctx.ellipse(-42, 10, 36, 18, 0, 0, Math.PI * 2);
      ctx.ellipse(44, 12, 34, 16, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#F7FBFF';
      ctx.beginPath();
      ctx.arc(-36, 2, 26, 0, Math.PI * 2);
      ctx.arc(-8, -10, 34, 0, Math.PI * 2);
      ctx.arc(28, -4, 28, 0, Math.PI * 2);
      ctx.arc(52, 6, 19, 0, Math.PI * 2);
      ctx.ellipse(6, 10, 62, 16, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
      ctx.beginPath();
      ctx.ellipse(-10, -24, 22, 9, -0.15, 0, Math.PI * 2);
      ctx.ellipse(26, -18, 16, 7, 0.12, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    const drawDistantSkyIsland = (cx: number, cy: number, s: number, t: number) => {
      const bob = Math.sin(t * 1.1 + cx) * 4;
      ctx.save();
      ctx.translate(cx, cy + bob);
      ctx.scale(s, s);
      ctx.globalAlpha = 0.36;

      ctx.fillStyle = '#7EA4CA';
      ctx.beginPath();
      ctx.moveTo(-42, 0);
      ctx.lineTo(42, 0);
      ctx.lineTo(14, 34);
      ctx.lineTo(-4, 46);
      ctx.lineTo(-22, 26);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#6EE7B7';
      ctx.beginPath();
      ctx.ellipse(0, 0, 44, 10, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#38BDF8';
      ctx.beginPath();
      ctx.moveTo(-4, 42);
      ctx.lineTo(4, 42);
      ctx.lineTo(0, 58);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    };

    const drawStarShape = (size: number) => {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? size : size * 0.45;
        const a = (Math.PI * i) / 5 - Math.PI / 2;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
    };

    let timerId: number | null = null;
    let lastTime = performance.now();
    let elapsed = 0;

    const renderFrame = (now: number) => {
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.min(Math.max(rawDt, 0), 0.05);
      elapsed += dt;

      ctx.drawImage(skyCache, 0, 0, width, height);

      drawDistantSkyIsland(width * 0.09, height * 0.36, 0.72, elapsed);
      drawDistantSkyIsland(width * 0.91, height * 0.44, 0.64, elapsed + 1.8);

      for (const c of clouds) {
        if (!prefersReduced) {
          c.x += c.speed * dt;
          if (c.x - 120 * c.scale > width) {
            c.x = -120 * c.scale;
          }
        }
        drawCelCloud(c);
      }

      for (const m of motes) {
        if (!prefersReduced) {
          m.y += m.vy * dt;
          m.x += Math.sin(elapsed * 0.9 + m.phase) * 8 * dt;
          if (m.y < -16) {
            m.y = height + 16;
            m.x = Math.random() * width;
          }
        }
        const alpha = 0.25 + 0.25 * Math.sin(elapsed * 2 + m.phase);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = m.hue;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      let hasActiveBurst = false;
      for (let i = 0; i < BURST_POOL_SIZE; i++) {
        const p = pool[i];
        if (!p.active) continue;
        hasActiveBurst = true;
        p.life += dt;
        if (p.life >= p.maxLife) {
          p.active = false;
          continue;
        }
        p.vy += 380 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rotation += p.vRot * dt;

        const progress = p.life / p.maxLife;
        const alpha = progress < 0.75 ? 1 : (1 - progress) / 0.25;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.strokeStyle = 'rgba(255,255,255,0.85)';
        ctx.lineWidth = 1.4;

        if (p.shape === 'star') {
          drawStarShape(p.size);
          ctx.fill();
          ctx.stroke();
        } else if (p.shape === 'gem') {
          ctx.beginPath();
          ctx.moveTo(0, -p.size);
          ctx.lineTo(p.size * 0.7, 0);
          ctx.lineTo(0, p.size);
          ctx.lineTo(-p.size * 0.7, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.55, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      if (!prefersReduced && !document.hidden) {
        // 45fps during celebration bursts, gentle 18fps for ambient drifting clouds
        const intervalMs = hasActiveBurst ? 22 : 56;
        timerId = window.setTimeout(() => renderFrame(performance.now()), intervalMs);
      }
    };

    renderFrame(performance.now());

    const onVisibility = () => {
      if (document.hidden && timerId !== null) {
        clearTimeout(timerId);
        timerId = null;
      } else if (!document.hidden && !prefersReduced && timerId === null) {
        lastTime = performance.now();
        renderFrame(lastTime);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      if (timerId !== null) clearTimeout(timerId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('skylab:celebrate', onCelebrate);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      data-testid="skylab-canvas"
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-0"
    />
  );
}
