# Useful Studios

Public website for **Useful Studios**, free apps for [Root](https://rootapp.com) created by Quizy.

The repository stays named `nexus-bot` so the existing GitHub Pages and Cloudflare Pages hosts keep working.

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

GitHub Pages serves this repository from `main` at `https://quizycodes.github.io/nexus-bot/`. Relative links keep that `/nexus-bot/` subpath working.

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
