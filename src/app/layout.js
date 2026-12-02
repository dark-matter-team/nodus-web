
import { Cinzel, Open_Sans, Rajdhani, Share_Tech_Mono } from "next/font/google";
import "./globals.css";

// Шрифти підключаємо через next/font: вони завантажуються разом зі збіркою,
// без зайвих запитів до Google Fonts. Змінні (--font-...) використовує globals.css.
const cinzel = Cinzel({
  subsets: ["latin"],
  variable: "--font-cinzel",
});

const openSans = Open_Sans({
  subsets: ["latin"],
  variable: "--font-open-sans",
});

const rajdhani = Rajdhani({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-rajdhani",
});

const shareTechMono = Share_Tech_Mono({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-share-tech-mono",
});

export const metadata = {
  title: "Nodi Space — Achieve Any Goal With AI-Generated Skill Trees",
  description:
    "Transform your ambitions into interactive 2D constellations. Break down complex goals, track your progress, and master any skill step-by-step.",
  icons: { icon: "/logo.svg" },
};

export const viewport = {
  themeColor: "#120d4d",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${cinzel.variable} ${openSans.variable} ${rajdhani.variable} ${shareTechMono.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
