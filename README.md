# Useful Studios

Public website for **Useful Studios**, free apps for [Root](https://rootapp.com) created by Quizy.

Nexus Bot remains the name of the community bot.

## Pages

- `/` — Useful Studios homepage with both apps
- `/nexus/` — Nexus Bot features, command explorer, setup guide, and FAQ
- `/f1/` — F1 Tracker features and Root availability. Listed on Root as Formula One Tracker 0.1.0
- `/privacy/` — privacy policy for Nexus Bot and this website
- `/privacy.html` — redirects to the Nexus Bot privacy policy
- `/privacy/f1/` — privacy policy for F1 Tracker

## Local preview

```bash
python3 -m http.server 4173 --bind 127.0.0.1
```

Then open `http://127.0.0.1:4173`.

## Hosting

GitHub Pages serves this repository from `main` at:

- `https://quizycodes.github.io/useful-studios/`

Cloudflare Pages serves the same build at the site root:

- `https://nexus-bot-53o.pages.dev`

GitHub Pages sends `Cache-Control: max-age=600`. CSS, JavaScript, and image URLs include a content hash query string so a normal reload picks up the current files after an update. `npm run build` refreshes those hashes. Because GitHub Pages publishes the repository files directly, commit the updated HTML and `asset-versions.json` after changing cached assets.

Relative links keep the `/useful-studios/` GitHub Pages subpath and the Cloudflare root working. The 404 page also detects `/useful-studios/`.

## Static build

The site is plain HTML, CSS, and JavaScript. `npm run build` refreshes asset hashes and copies the deployable files into `dist/`, which can be published to Cloudflare Pages or any static host.

```bash
npm run build
```

Cloudflare Pages settings:

- Build command: `npm run build`
- Output directory: `dist`

## Credits

Created by [Quizy](https://x.com/Quizyhey) (`@Quizyhey` on X, `QuizyCodes` on GitHub).

F1 Tracker is an unofficial fan app and is not affiliated with Formula 1. Original idea: emoon.
