# Useful Studios

Public website for **Useful Studios**, free apps for [Root](https://rootapp.com) created by Quizy.

Nexus Bot remains the name of the community bot. This repository is prepared for the GitHub name `useful-studios`. The rename itself is a separate step and is not done by this website change.

## Pages

- `/` — Useful Studios homepage with both apps
- `/nexus/` — Nexus Bot features, command explorer, setup guide, and FAQ
- `/f1/` — F1 Tracker preview. The app is coming soon and is not publicly released
- `/privacy/` — privacy policy for Nexus Bot and this website
- `/privacy.html` — redirects to the Nexus Bot privacy policy
- `/privacy/f1/` — privacy policy for F1 Tracker

## Local preview

```bash
python3 -m http.server 4173 --bind 127.0.0.1
```

Then open `http://127.0.0.1:4173`.

## Hosting

After the repository is renamed to `useful-studios`, GitHub Pages will serve the site from `main` at:

- `https://quizycodes.github.io/useful-studios/`

Until that rename, the current GitHub Pages URL remains:

- `https://quizycodes.github.io/nexus-bot/`

Cloudflare Pages continues to serve the same build at the site root:

- `https://nexus-bot-53o.pages.dev`

Relative links keep both GitHub Pages subpaths and the Cloudflare root working. The 404 page also detects `/useful-studios/` and `/nexus-bot/`.

## Static build

The site is plain HTML, CSS, and JavaScript. `npm run build` copies the deployable files into `dist/`, which can be published to Cloudflare Pages or any static host.

```bash
npm run build
```

Cloudflare Pages settings:

- Build command: `npm run build`
- Output directory: `dist`

## Credits

Created by [Quizy](https://x.com/Quizyhey) (`@Quizyhey` on X, `QuizyCodes` on GitHub).

F1 Tracker is an unofficial fan app and is not affiliated with Formula 1. Original idea: emoon.
