# Jayaprakash — Landing Page

Next.js (App Router) + TypeScript + Tailwind CSS + Framer Motion.

## Run
```bash
npm install
npm run dev     # http://localhost:3000
npm run build
```

## Structure
- `src/app` — `layout.tsx`, `page.tsx`, `globals.css`
- `src/components` — Navbar, Hero, About, Expertise, Journey, Impact, Contact
- `src/lib/animations.ts` — shared Framer Motion variants
- `public/images` — static images (replace `avatar.svg` with a real photo)

## Theme
Warm off-white `#F7F6F3`, teal `#03A594`, deep teal `#076164`, near-black `#070909`, mist `#ACD8D5`.
Colours live in `tailwind.config.ts`.

## To personalise
All copy is placeholder — edit the text in each component and swap `public/images/avatar.svg`.

## Deploy to Netlify
The site is exported as static files (`next.config.mjs` → `output: "export"`).

```bash
npm run build      # creates the ./out folder
```

**Drag & drop:** open https://app.netlify.com/drop and drop the **`out`** folder (not the project folder).

**From Git:** Base directory `jayaprakash-landing-page` · Build command `npm run build` · Publish directory `out`.

Rebuild (`npm run build`) and redeploy after every change.
