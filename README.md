# Nodi Space — Web

Landing page for **Nodi Space**: an app that turns your goals into interactive,
AI-generated skill trees ("constellations"). Built with [Next.js](https://nextjs.org) (App Router).

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Scripts

| Command         | What it does                         |
| --------------- | ------------------------------------ |
| `npm run dev`   | Start the development server         |
| `npm run build` | Create a production build            |
| `npm run start` | Run the production build             |
| `npm run lint`  | Check the code with ESLint           |

## Project structure

```
src/app/
  layout.js      Root layout: fonts (next/font), page title, description, icon
  page.js        Landing page markup
  globals.css    All landing styles
public/
  logo.svg       Logo (also used as the favicon)
  js/main.js     Browser script: starfield, skill tree, mouse parallax,
                 highlighting the download button for the user's OS
```

## Notes

- The store and download buttons are placeholders (`href="#"`). Replace them
  with real links when the builds are published.
- `public/js/main.js` is loaded with `next/script` (`afterInteractive`). It draws
  on `<canvas>` and builds the skill tree as SVG directly in the DOM.