'use client';

import { useEffect } from 'react';

function setupStarfield(
  canvas,
  { density = 0.00012, maxRadius = 1.4, color = '255,255,255' } = {}
) {
  if (!canvas) return () => {};
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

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
      r: Math.random() * maxRadius + 0.3,
      base: Math.random() * 0.5 + 0.3,
      speed: Math.random() * 1.5 + 0.5,
      phase: Math.random() * Math.PI * 2,
    }));
  }

  function draw(time) {
    ctx.clearRect(0, 0, width, height);
    for (const s of stars) {
      const twinkle = reduceMotion.matches
        ? 0
        : Math.sin((time / 1000) * s.speed + s.phase) * 0.3;
      const alpha = Math.max(0.05, s.base + twinkle);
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
}

export default function LandingEffects() {
  useEffect(() => {
    const cleanupMain = setupStarfield(document.getElementById('starfield'));
    const cleanupPreview = setupStarfield(
      document.querySelector('.preview__stars'),
      { density: 0.0004, maxRadius: 1.1, color: '230,210,255' }
    );

    const userAgent = navigator.userAgent.toLowerCase();
    const platform = (
      navigator.userAgentData?.platform ||
      navigator.platform ||
      ''
    ).toLowerCase();

    let target = null;
    if (userAgent.includes('android')) target = 'android';
    else if (platform.includes('win')) target = 'windows';

    const recommendedEl = target
      ? document.querySelector(`[data-platform="${target}"]`)
      : null;
    recommendedEl?.classList.add('is-recommended');

    const placeholders = Array.from(
      document.querySelectorAll('.landing-page a[href="#"]')
    );
    const preventJump = (e) => e.preventDefault();
    placeholders.forEach((a) => a.addEventListener('click', preventJump));

    return () => {
      cleanupMain();
      cleanupPreview();
      placeholders.forEach((a) => a.removeEventListener('click', preventJump));
    };
  }, []);

  return null;
}