# Burrow

A cosy, Shire-themed pomodoro timer you can install on a phone or a computer and use offline. Sittings, errands, and the hill stay in this browser. There is no account and no server.

![The hearth: a 25 minute sitting beside a grown hill](docs/screenshots/hearth.png)

![The hill, with a round door, chimney smoke, a garden, and a party tree](docs/screenshots/hill.png)

![The ledger: today, this week, streaks, and sittings per errand](docs/screenshots/ledger.png)

## What you can do

- Time a focus sitting, a short rest, and a long rest. Change the lengths, and how many sittings make a round.
- Keep a slate of errands, and tag the sitting you are in.
- See today's focus time, this week's focus time, sittings per errand, and your current and best daily streaks. A day counts when a focus sitting rings the chime.
- Watch the hill grow. A beagle already sits on the crest. After two finished sittings, a small flaming eye notices from the far horizon. Finished sittings also open a round door, light a window, raise a chimney, send up smoke, and bring mushrooms, a garden, lanterns, a party tree, a neighbouring smial, bunting, and bees.
- Mix three sounds: hearth fire, rain on the hill, and Green Dragon tavern murmur.
- Hear a small chime, and get a browser notification, when a sitting or a rest ends.

Short rests are named as the day goes: second breakfast, elevenses, a spot of tea, afternoon rest. A finished round is a long lie-down.

## Run it locally

```bash
npm install
npm run dev
```

Open http://localhost:5173. The dev server does not register the service worker. Use the production build below to try installing the app and using it offline.

```bash
npm test
npm run build
npm run preview
```

`npm run preview` serves the production build at http://localhost:4173.

## Install it

The production build ships a web app manifest and a service worker that caches the app shell, including the fonts. After one online visit, a reload works offline.

- Chrome or Edge, on localhost or HTTPS: use the install icon in the address bar, or the **Install Burrow** prompt.
- iPhone or iPad: Share, then **Add to Home Screen**.

## Deploy

Merging to `main` publishes the site. The workflow [`.github/workflows/pages.yml`](.github/workflows/pages.yml) runs on every push to `main`: it builds with `BASE_PATH=/pomodoro-focus/`, copies `index.html` to `404.html` (so a refresh still opens the app), checks the manifest, service worker scope, and icons, then deploys with the official Pages actions.

The live site is [https://soumyashreeee.github.io/pomodoro-focus/](https://soumyashreeee.github.io/pomodoro-focus/).

### One-time Pages setting

The workflow cannot turn Pages on. Before the first deploy, set **Settings > Pages > Source: GitHub Actions** (under Build and deployment, choose GitHub Actions).

Do that before merging, so the push to `main` deploys. If you flip the setting afterwards, open the Actions tab and run **Deploy to GitHub Pages** once.

### Another host

On Vercel or any host that serves the site from `/`, use `npm run build` with no `BASE_PATH` and publish `dist`. The Pages workflow is only for the `/pomodoro-focus/` address above.

## Sounds, type, and pictures

Nothing in the repo is a film still, a book illustration, or a recorded clip.

The fire, the rain, and the Green Dragon are synthesized in the browser with the Web Audio API when you turn them on. Fire is filtered noise with little pops. Rain is filtered noise plus short droplet bursts. The tavern is several narrow bands of noise, each tremolo'd at a speech-like rate, with an occasional sine clink. The end-of-sitting chime is a short stack of sine partials. That synthesis is original to this project and is covered by the [MIT license](LICENSE).

The type is bundled so the app still looks itself offline:

- Fraunces, soft optical size. SIL Open Font License 1.1. Designed by The Undercase Type Foundry, Phaedra Charles, and Flavia Zimbardi. Shipped via Fontsource.
- Nunito. SIL Open Font License 1.1. Designed by Vernon Adams, Cyreal, and Jacques Le Bailly. Shipped via Fontsource.

The hill, the icons, and the favicon are original SVG.

## Where the data lives

Everything is in `localStorage` under `burrow-state-v1`: settings, errands, finished focus sittings, and the clock if you leave mid-sitting. A sitting that ends while the tab is closed is written down the next time you open Burrow.

## A short turn about the garden

In the cupboard (the gear), **A short turn about the garden** makes the next idle sitting last a few seconds, so you can hear the chime and see the hill change without waiting out a real 25 minutes. Turn it off for real minutes. The clock that is already running keeps its length.

Space starts or pauses the clock when focus is not in a text field.
