
import Image from "next/image";
import Script from "next/script";
import "./landing.css";

/* ---------- Іконки (inline SVG, колір береться з CSS через currentColor) ---------- */
function AndroidIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      {/* голова: півколо з двома "очима" (evenodd робить з кіл отвори) */}
      <path
        fillRule="evenodd"
        d="M6.5 9.2a5.5 5.5 0 0 1 11 0H6.5zM9.6 6.3a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5zm4.8 0a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5z"
      />
      {/* антенки */}
      <path d="M8.3 4.3 7.2 2.6M15.7 4.3l1.1-1.7" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      {/* тулуб, руки, ноги */}
      <rect x="6.5" y="10.2" width="11" height="7.6" rx="1.4" />
      <rect x="3.6" y="10.2" width="2" height="5.8" rx="1" />
      <rect x="18.4" y="10.2" width="2" height="5.8" rx="1" />
      <rect x="8.9" y="16.4" width="2.1" height="4.4" rx="1.05" />
      <rect x="13" y="16.4" width="2.1" height="4.4" rx="1.05" />
    </svg>
  );
}

function WindowsIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M3 5.4 10.4 4.4v6.9H3V5.4zM11.4 4.25 21 3v8.3h-9.6V4.25zM3 12.3h7.4v6.9L3 18.2v-5.9zM11.4 12.3H21V21l-9.6-1.3v-7.4z" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <rect x="7" y="2.5" width="10" height="19" rx="2.4" />
      <path d="M11 18.5h2" />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M16.4 12.9c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.1-2.8.9-3.5.9s-1.8-.8-3-.8c-1.5 0-3 .9-3.8 2.3-1.6 2.8-.4 7 1.2 9.3.8 1.1 1.7 2.4 2.9 2.3 1.2 0 1.6-.7 3-.7s1.8.7 3 .7 2-1.1 2.8-2.2c.9-1.3 1.2-2.5 1.3-2.6-.1 0-2.5-1-2.5-3.9zM14.1 6c.6-.8 1.1-1.8.9-2.9-.9 0-2 .6-2.6 1.4-.6.7-1.1 1.8-1 2.8 1 .1 2-.5 2.7-1.3z" />
    </svg>
  );
}

function DownloadIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </svg>
  );
}

function AstronautAvatar() {
  return (
    <svg className="active-tree__avatar" viewBox="0 0 44 44" aria-hidden="true">
      <defs>
        <clipPath id="avatar-clip">
          <circle cx="22" cy="22" r="20" />
        </clipPath>
        <linearGradient id="visor" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5b6bff" />
          <stop offset="1" stopColor="#d04bff" />
        </linearGradient>
      </defs>
      <circle cx="22" cy="22" r="21" fill="#2b1b72" stroke="#c64bff" strokeWidth="2" />
      <g clipPath="url(#avatar-clip)">
        <ellipse cx="22" cy="41" rx="14" ry="10" fill="#f3eeff" />
        <rect x="17" y="33.5" width="10" height="3.4" rx="1.7" fill="#a46bff" />
        <circle cx="22" cy="18" r="10.5" fill="#f3eeff" />
        <ellipse cx="22" cy="18.5" rx="7.4" ry="5.8" fill="url(#visor)" />
        <ellipse cx="19.2" cy="16.2" rx="2.4" ry="1.2" fill="#fff" opacity="0.55" />
      </g>
    </svg>
  );
}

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
            src="/logo.png"
            alt="NodiSpace logo"
            width={160}
            height={160}
            priority
          />
          <p className="brand reveal" style={{ "--i": 1 }}>
            NodiSpace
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

          {/* До демо працюють лише Android (.apk) і Windows (.msi); iOS і macOS — "Soon".
              href="#" це заглушки до справжніх посилань. data-platform потрібен для js/main.js */}
          <div className="downloads reveal" style={{ "--i": 5 }}>
            <a className="dl-card dl-card--android" href="#" data-platform="android">
              <span className="dl-card__icon">
                <AndroidIcon />
              </span>
              <span className="dl-card__text">
                <span className="dl-card__label">
                  Download<span className="dl-card__src"> · Google Drive</span>
                </span>
                <span className="dl-card__title">
                  Android <span className="dl-card__tag">· .apk</span>
                </span>
              </span>
              <span className="dl-card__action">
                <DownloadIcon />
              </span>
            </a>

            <a className="dl-card dl-card--windows" href="#" data-platform="windows">
              <span className="dl-card__icon">
                <WindowsIcon />
              </span>
              <span className="dl-card__text">
                <span className="dl-card__label">Download for</span>
                <span className="dl-card__title">
                  Windows <span className="dl-card__tag">· .msi</span>
                </span>
              </span>
              <span className="dl-card__action">
                <DownloadIcon />
              </span>
            </a>

            <div className="dl-card dl-card--ios dl-card--soon" aria-disabled="true">
              <span className="dl-card__icon">
                <PhoneIcon />
              </span>
              <span className="dl-card__text">
                <span className="dl-card__label">Coming soon</span>
                <span className="dl-card__title">
                  iOS <span className="dl-card__tag dl-card__tag--soon">· Soon</span>
                </span>
              </span>
              <span className="dl-card__action">
                <ClockIcon />
              </span>
            </div>

            <div className="dl-card dl-card--macos dl-card--soon" aria-disabled="true">
              <span className="dl-card__icon">
                <AppleIcon />
              </span>
              <span className="dl-card__text">
                <span className="dl-card__label">Coming soon</span>
                <span className="dl-card__title">
                  macOS <span className="dl-card__tag dl-card__tag--soon">· Soon</span>
                </span>
              </span>
              <span className="dl-card__action">
                <ClockIcon />
              </span>
            </div>
          </div>
        </section>

        {/* ПРАВА КОЛОНКА: туманність із сузір'ям + дві плаваючі картки */}
        <section className="hero__visual reveal" style={{ "--i": 3 }} aria-label="Skill tree preview">
          <div className="preview">
            {/* Фон: туманність + дрібні зірки (canvas малює public/js/main.js) */}
            <div className="preview__bg">
              <canvas className="preview__stars" aria-hidden="true" />
            </div>

            {/* Сузір'я (картинка з Figma): розблоковані зірки складають літеру N */}
            <Image
              className="preview__constellation"
              src="/constellation.png"
              alt="Skill tree: unlocked stars form the letter N, locked stars are still ahead"
              width={1280}
              height={580}
            />

            {/* Картка "Active Tree" */}
            <div className="active-tree">
              <div className="active-tree__top">
                <span className="active-tree__label">
                  <span aria-hidden="true">★</span> Active Tree
                </span>
                <span className="active-tree__lit">✦ 67% Lit</span>
              </div>

              <div className="active-tree__main">
                <AstronautAvatar />
                <div>
                  <p className="active-tree__title">UI Design</p>
                  <p className="active-tree__sub">8 / 12 nodes</p>
                </div>
              </div>

              <div className="active-tree__bar" role="progressbar" aria-valuenow={67} aria-valuemin={0} aria-valuemax={100}>
                <span style={{ width: "67%" }} />
              </div>

              <div className="active-tree__bottom">
                <span className="active-tree__stars">✦ 2 stars active</span>
                <span className="active-tree__steps">4 steps</span>
              </div>
            </div>

            {/* Плашка внизу праворуч */}
            <div className="preview__chip">
              <span aria-hidden="true">✅</span> Step-by-step
              <br />
              checklists
            </div>
          </div>
        </section>
      </main>

      {/* Скрипт лежить у public/js. afterInteractive = запуск після того, як Next.js підключив сторінку */}
      <Script src="/js/main.js" strategy="afterInteractive" />
    </>
  );
}
