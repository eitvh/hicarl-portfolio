# hicarl — full-stack developer portfolio

A responsive, animated portfolio built with Vite, vanilla JavaScript, and Three.js. Dark by default, with a persistent light/dark toggle and a slate, silver, violet, ice blue, and copper palette. Includes an interactive 3D application stack, animated project dialogs and filters, a floating navigation header, a portrait/About section before projects, work experience and education timelines, and reduced-motion support.

## Run locally

```sh
npm install
npm run dev
```

On Windows PowerShell with restricted script execution, use `npm.cmd install` and `npm.cmd run dev`.

## Production

```sh
npm run build
npm run preview
```

Deploy the generated `dist` folder to any static host.

## Browser verification

With Google Chrome installed, start the development server on port 5174 (`npm run dev -- --port 5174`), then run `node scripts/verify.mjs`. This checks seven viewport sizes, both themes, theme persistence, project filters, rendered WebGL, animated dialogs, focus restoration, mobile navigation, reduced motion, and browser errors. Screenshots are saved in the ignored `test-results` folder.

## Portfolio content

The hicarl portfolio uses Hafiz Haiqal’s 2026 résumé. The portrait is an illustrated placeholder. Update the portrait source and alt text in index.html when a photo is available. The interactive lanyard in src/badge.js uses that same image for its printed face. Drag freely in either direction or focus the badge and use any arrow key.

- index.html contains the profile, career history, education and contact links.
- src/projects.js holds project descriptions, dates, technologies, artwork and optional links. The artwork is illustrative.
- src/main.js handles navigation, theme transitions, project filters, six-card pagination, dialogs and expandable timeline entries. Contact buttons use mailto links.
- src/stories.js contains the illustrative device mockups, pull quotes and code sketches. These are sample content for the project journal.
- src/ambient.js synthesizes a looping electric piano, bass and bell arrangement. The header sound control remembers mute preferences. When autoplay is blocked, playback waits for interaction.
- src/moon.js and src/background.js render the moon and point wave. src/gallery.js renders the interactive project covers with a shared WebGL renderer.
- src/landing.css and src/sections.css style the landing page and section backgrounds. The pause control and reduced-motion preference apply to the ambient motion.

