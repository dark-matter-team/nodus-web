

"use strict";

/* =========================================================
   Nodi Space — landing page
   Структура файлу:
   1. Допоміжні константи
   2. Зоряне небо (canvas)
   3. Підсвітка картки завантаження для ОС користувача
   4. Ініціалізація
   ========================================================= */

/* ---------- 1. Допоміжні константи ---------- */
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

/* ---------- 2. Зоряне небо ---------- */
/**
 * Малює мерехтливі зірки на <canvas>.
 * @param {HTMLCanvasElement} canvas
 * @param {{density?: number, maxRadius?: number, color?: string}} options
 *   density — кількість зірок на 1 px² (0.0001 ≈ 1 зірка на 10 000 px²)
 */
function createStarfield(canvas, { density = 0.00012, maxRadius = 1.4, color = "255,255,255" } = {}) {
  const ctx = canvas.getContext("2d");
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
      base: Math.random() * 0.5 + 0.3, // базова яскравість
      speed: Math.random() * 1.5 + 0.5, // швидкість мерехтіння
      phase: Math.random() * Math.PI * 2, // зсув фази, щоб зірки блимали не синхронно
    }));
  }

  function draw(time) {
    ctx.clearRect(0, 0, width, height);
    for (const s of stars) {
      const twinkle = reduceMotion.matches ? 0 : Math.sin((time / 1000) * s.speed + s.phase) * 0.3;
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

  new ResizeObserver(() => {
    resize();
    start();
  }).observe(canvas);

  // Не палимо процесор, коли вкладка неактивна
  document.addEventListener("visibilitychange", start);
}

/* ---------- 3. Підсвітка картки для ОС користувача ---------- */
/** Активні лише дві картки: Android (APK) і Windows. Для інших ОС нічого не підсвічуємо. */
function highlightPlatformButton() {
  const userAgent = navigator.userAgent.toLowerCase();
  const platform = (navigator.userAgentData?.platform || navigator.platform || "").toLowerCase();

  let target = null;
  if (userAgent.includes("android")) target = "android";
  else if (platform.includes("win")) target = "windows";

  if (target) {
    document.querySelector(`[data-platform="${target}"]`)?.classList.add("is-recommended");
  }
}

/* ---------- 4. Ініціалізація ---------- */
function init() {
  // Велике зоряне небо на фоні
  createStarfield(document.getElementById("starfield"));

  // Дрібні зірки всередині картки прев'ю
  const previewStars = document.querySelector(".preview__stars");
  if (previewStars) {
    createStarfield(previewStars, { density: 0.0004, maxRadius: 1.1, color: "230,210,255" });
  }

  highlightPlatformButton();

  // Поки що посилання завантаження — заглушки: не стрибаємо на початок сторінки.
  // Видаліть цей блок, коли підставите реальні URL.
  document.querySelectorAll('a[href="#"]').forEach((a) => {
    a.addEventListener("click", (e) => e.preventDefault());
  });
}

// Next.js підключає цей скрипт вже після завантаження сторінки (<Script strategy="afterInteractive">),
// тому подія DOMContentLoaded могла вже спрацювати. Перевіряємо стан документа.
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
