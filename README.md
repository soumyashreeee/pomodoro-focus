# Burrow

A cosy, Shire-themed pomodoro timer you can install on a phone or a computer and use offline. Sittings, errands, and the hill stay in this browser. There is no account and no server.

![The hearth: a 25 minute sitting beside a grown hill](docs/screenshots/hearth.png)

![The hill, with a round door, chimney smoke, a garden, and a party tree](docs/screenshots/hill.png)

![The ledger: today, this week, streaks, and sittings per errand](docs/screenshots/ledger.png)

## What you can do

- Time a focus sitting, a short rest, and a long rest. Change the lengths, and how many sittings make a round.
- Keep a slate of errands, and tag the sitting you are in.
- See today's focus time, this week's focus time, sittings per errand, and your current and best daily streaks. A day counts when a focus sitting rings the chime.
- Watch the hill grow. Finished sittings open a round door, light a window, raise a chimney, send up smoke, and bring mushrooms, a garden, lanterns, a party tree, a neighbouring smial, bunting, and bees.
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

The app is a static Vite build. `dist/` is the site.

### Vercel

Import the repository, leave the framework as Vite, and use:

- Build command: `npm run build`
- Output directory: `dist`

No `BASE_PATH` is needed on Vercel.

### GitHub Pages

For a project site at `https://<user>.github.io/pomodoro-focus/`:

```bash
BASE_PATH=/pomodoro-focus/ npm run build
cp dist/index.html dist/404.html
```

Publish the contents of `dist`. Include the trailing slash on `BASE_PATH`. The copied `404.html` lets GitHub Pages fall back to the app if a refresh misses the service worker. On a user site served from `/`, omit `BASE_PATH`.

### Netlify or any static host

Build with `npm run build` and publish `dist`. The app is one page, so no redirect rules are required.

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
