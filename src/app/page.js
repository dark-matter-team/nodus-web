
import Image from "next/image";
import Script from "next/script";
import "./landing.css";

export default function Home() {
  return (
    <>
      {/* Фонове зоряне небо (малюється в public/js/main.js) */}
      <canvas id="starfield" aria-hidden="true" />

      <main className="hero">
        {/* ЛІВА КОЛОНКА: текст і кнопки */}
        <section className="hero__content">
          <Image
            className="logo reveal"
            style={{ "--i": 0 }}
            src="/logo.svg"
            alt="Nodi Space logo"
            width={160}
            height={160}
            priority
          />
          <p className="brand reveal" style={{ "--i": 1 }}>
            Nodi Space
          </p>

          <span className="badge reveal" style={{ "--i": 2 }}>
            <span aria-hidden="true">✨</span> Powered by AI
          </span>

          <h1 className="reveal" style={{ "--i": 3 }}>
            Achieve Any Goal With <span className="nowrap">AI-Generated</span> Skill Trees
          </h1>

          <p className="lead reveal" style={{ "--i": 4 }}>
            Transform your ambitions into interactive 2D constellations. Break down
            complex goals, track your progress, and master any skill step-by-step.
          </p>

          {/* До демо є лише Android (.apk) і Windows. href="#" це заглушки до справжніх посилань */}
          <div className="downloads reveal" style={{ "--i": 5 }}>
            <a className="btn-outline" href="#" data-platform="android">
              Download for Android (APK)
            </a>
            <a className="btn-outline" href="#" data-platform="windows">
              Download for Windows
            </a>
          </div>
        </section>

        {/* ПРАВА КОЛОНКА: прев'ю дерева навичок */}
        <section className="hero__visual reveal" style={{ "--i": 3 }} aria-label="Skill tree preview">
          <div className="preview">
            <canvas className="preview__stars" aria-hidden="true" />
            {/* SVG дерева генерується у public/js/main.js */}
            <svg
              id="skill-tree"
              className="preview__tree"
              viewBox="0 0 620 400"
              role="group"
              aria-label="Interactive skill tree. Click a star to unlock it."
            />
          </div>
        </section>
      </main>

      {/* Скрипт лежить у public/js. afterInteractive = запуск після того, як Next.js підключив сторінку */}
      <Script src="/js/main.js" strategy="afterInteractive" />
    </>
  );
}
