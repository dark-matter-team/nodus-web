'use client';

import { useEffect, useRef } from 'react';

export default function StarfieldCanvas({
  isDark = true,
  density = 0.00018,
  maxRadius = 1.6,
}) {
  const canvasRef = useRef(null);
  const isDarkRef = useRef(isDark);

  useEffect(() => {
    isDarkRef.current = isDark;
  }, [isDark]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let stars = [];
    let width = 0;
    let height = 0;
    let rafId = 0;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.round(width * height * density);
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * maxRadius + 0.35,
        base: Math.random() * 0.55 + 0.25,
        speed: Math.random() * 1.4 + 0.5,
        phase: Math.random() * Math.PI * 2,
        tint: Math.random() > 0.72 ? '224,200,255' : '255,255,255',
      }));
    }

    function draw(time) {
      ctx.clearRect(0, 0, width, height);
      const dark = isDarkRef.current;

      for (const s of stars) {
        const twinkle = reduceMotion.matches
          ? 0
          : Math.sin((time / 1000) * s.speed + s.phase) * 0.28;
        const alpha = Math.max(
          0.08,
          Math.min(1, (s.base + twinkle) * (dark ? 1 : 0.75))
        );
        const color = dark ? s.tint : '255,255,255';
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${color},${alpha.toFixed(2)})`;
        ctx.fill();
      }
    }

    function loop(time) {
      draw(time);
      rafId = requestAnimationFrame(loop);
    }

    function start() {
      cancelAnimationFrame(rafId);
      draw(performance.now());
      if (!reduceMotion.matches && !document.hidden) {
        rafId = requestAnimationFrame(loop);
      }
    }

    const observer = new ResizeObserver(() => {
      resize();
      start();
    });
    observer.observe(canvas);
    document.addEventListener('visibilitychange', start);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      document.removeEventListener('visibilitychange', start);
    };
  }, [density, maxRadius]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}