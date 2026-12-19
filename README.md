# Scam Radar

Check a suspicious text, DM, email, or link before you trust it. Scam Radar scores the risk, highlights the clues in plain language, and keeps the whole check on your device.

**Live demo:** [https://clayfolks.github.io/scam-radar/](https://clayfolks.github.io/scam-radar/)

It is meant for anyone who gets a weird message, including teens and their parents or grandparents. The wording stays short on purpose.

## Free vs. Pro

The web app is free for its core features (about 25–30% of the features). A one-time license key unlocks the rest.

**Free for everyone:**

- Paste a message and get the Low/Medium/High risk score
- Highlighted clues with tap-to-explain
- Link inspector (safety-critical, stays free)
- First 5 of 18 quiz messages

**Pro unlocks:**

- 'What to do next' tailored advice
- Quiz messages 6-18, streaks and full results
- All 4 family scam guides (gift cards, delivery texts, codes/bank alerts, impersonation)
- Share-card PNG export

- [$4.99 App Pro License](https://payhip.com/b/qWMNb)
- [$19.99 ClayFolks All-Access Pass (All 12 Apps)](https://payhip.com/b/DQT94)

To activate, click **Unlock Pro** in the app and paste the license key from your Payhip download PDF.
The key is checked on your device, and Pro stays unlocked in that browser until you click **Clear / Lock**.

## Screenshots

![Analyzer showing a high-risk message with highlighted clues and next steps](docs/screenshots/analyzer.png)

![Link inspector flagging a lookalike address](docs/screenshots/links.png)

![Scam Spotter quiz after an answer, with the explanation](docs/screenshots/quiz.png)

![Guide to gift-card scams, opened on a phone in dark mode](docs/screenshots/mobile.png)

## Features

- Paste a message and get a Low, Medium, or High score from a transparent rule checklist.
- Matching phrases are highlighted. Tap or focus one to read why it matters.
- “What to do next” advice follows the clues that actually matched.
- Link inspector for punycode, lookalike names, IP hosts, shorteners, `@` tricks, long subdomain chains, and risky endings.
- Scam Spotter quiz with 18 realistic messages, a score, and a streak.
- Short guides to the scams people forward to family.
- Share card: a PNG summary that leaves the original message out.
- Dark mode, a mobile layout, keyboard access, and an installable offline PWA.

## Privacy

Analysis runs in the browser. The text you paste is not uploaded, not stored on a server, and not sent to an account. There are no trackers and no API keys. Fonts are bundled with the app. The share card includes the risk label and clue titles only.

## Disclaimer

Scam Radar is an educational aid, not a guarantee. A careful scam can score low, and a clumsy real message can score high. It is not legal, financial, or security advice. When money or personal information is involved, confirm it through a number or app you already trust.

## Tech stack

- React, TypeScript, and Vite, with `base: './'` so GitHub Pages can serve the project site.
- Tailwind CSS for layout.
- Vitest for the checker and the link inspector.
- A small service worker, generated at build time, with relative cache paths.
- [Fraunces](https://github.com/undercasetype/fraunces) and [Outfit](https://github.com/Outfitio/Outfit-Fonts) via Fontsource, both under the SIL Open Font License.

## Run locally

Requires Node.js 20 or newer.

```bash
npm ci
npm test
npm run dev
```

Production build:

```bash
npm run build
npm run preview
```

`npm test` runs the rule engine, link inspector, quiz content, and manifest checks. `npm run build` typechecks, builds the static site, and writes `dist/sw.js`.

## GitHub Pages

The workflow in `.github/workflows/pages.yml` runs `npm ci`, `npm test`, and `npm run build`, uploads `dist`, and deploys with GitHub Pages. In the repository settings, set Pages to deploy from GitHub Actions. The site is served from the project path, which is why asset, manifest, icon, and service worker URLs are relative.

## Credits

Project by ClayFolks.

Built with AI assistance. The detection rules, tests, and interface were prepared with help from an AI coding assistant and are meant for education.

## License

MIT. Copyright (c) 2026 ClayFolks. See [LICENSE](LICENSE).
