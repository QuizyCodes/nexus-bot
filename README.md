# Nexus Bot

Landing page and command explorer for **Nexus Bot**, the all-in-one community bot for [Root](https://rootapp.com), created by Quizy.

## Pages

- `/` — features, command explorer, setup guide, and FAQ
- `/privacy/` — privacy policy for Nexus Bot and this website

## Local preview

```bash
python3 -m http.server 4173 --bind 127.0.0.1
```

Then open `http://127.0.0.1:4173`.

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
