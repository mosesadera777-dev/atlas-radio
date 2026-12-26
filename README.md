# Atlas Radio

![Atlas Radio: live radio from every country, with a tuning dial that carries the names of the world’s capitals](public/og/atlas-radio.png)

Live radio from 219 countries and territories in the browser, free and without an account: [atlas-radio.com](https://atlas-radio.com)

- A tuning dial with every capital printed where it lies on the map, and a globe that turns with it.
- A guide to radio in every country, 17 genre guides and more than 350 station pages, each with its own text.
- The song that is on right now, with its cover, for stations that send titles.
- Favorites, history, saved songs, sleep timer, alarm, ambience sounds and live captions, all kept in the listener’s own browser.
- Teleport, which lands on a random station somewhere else.
- A small player that other websites can embed.
- Holiday radio, with an optional festive look and snowfall that the listener can switch off.

## Run it

Node 22.18 or newer is needed.

```bash
npm install
npm run dev
```

`npm run dev` has no song titles, because those come from a Cloudflare Worker. To see the whole site as it will be served:

```bash
npm run build
npm run preview
```

| Command | What it does |
| :-- | :-- |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript for the site, the Worker and the tests |
| `npm test` | Unit tests |
| `npm run audit:site` | Reads the finished site in `out/` like a search engine and lists everything that would keep a page out of the index |
| `npm run data:sync` | Takes a new snapshot of the station directory |
| `npm run icons` | Draws the icon files from the logo in `src/components/brand/mark.ts` |

## How it is built

Next.js writes every page as a static file. Cloudflare serves those files, and a Worker answers `/api/now-playing` and sends the how-to film.

| Path | Contents |
| :-- | :-- |
| `src/app` | Pages, sitemap and robots. `(site)` holds everything with a header and footer, `embed` the player for other websites |
| `src/components` | Interface: `hero` is the dial and the globe, `player` the bar at the bottom, `ads` the advertising slots |
| `src/content` | Everything written for the site: countries, genres, stations, holidays |
| `src/data` | Country facts and the station snapshot. `directory.json` and `station-pages.json` are generated, so do not edit them |
| `src/lib`, `src/store` | Player engine, directory access, page copy, structured data, state |
| `worker` | The now-playing service, and the film in the parts a browser asks for |
| `scripts` | Station sync, site audit, icons |

### Stations

Stations come from [Radio Browser](https://www.radio-browser.info), a database that volunteers keep up to date. The pages are built from a snapshot of it, so search engines get complete lists without running a script. Searches and “Show more stations” ask Radio Browser directly.

Take a new snapshot about once a month:

```bash
npm run data:sync
```

The script keeps the date of everything that has not changed, which is what the sitemap reports to Google. Read its warnings: they name the stations whose stream has gone.

To give a station its own page, add a note to `src/content/stations` and run the sync. The rules for notes are in `src/content/stations/types.ts`. To take a station off the site, add its ID to `src/content/left-out.ts`, delete its note if it has one, and run the sync.

### Song titles

Browsers cannot read the titles inside a radio stream, so the player asks `/api/now-playing`. The Worker opens the stream for a moment, reads the title, looks up the song on iTunes and MusicBrainz and keeps the answer at the edge for a few seconds, so a thousand listeners of one station cause one request. iTunes gave the Worker nothing in a live test, probably because so many services share Cloudflare’s addresses. So when the Worker returns without a cover, the browser asks iTunes itself, once per song, and leaves it alone for an hour after a refusal. It stores nothing about listeners and refuses addresses that are not public.

### How-to film

`/how-it-works` has a short film and the same six steps in words. The film shows the real app, so it has to be made again when the app changes a lot. Its files are in `public/film`, and the title and start of every step are in `src/content/how-to.ts`. Browsers keep the film for a day, so a changed film needs a new file name there. It starts without sound. While its voice is turned on, the radio waits (`holdPlayback` in `src/lib/audio-engine.ts`), and the `.vtt` file holds the spoken words as captions. iPhones play a video only if the server can send it in parts. Cloudflare’s static files are always sent whole, so `worker/film.ts` cuts them. The hint “New here?” on the front page is for people who have not used the site yet, and `src/lib/guest.ts` says how that is decided.

### Advertising

Ad slots stay invisible until they have an ID. Once AdSense has approved the site, create three display units and paste their IDs into `src/config/ads.ts`. Ads only show on pages whose texts a person has read: add the page and the day to `READ_PAGES` in the same file, and keep Auto ads off. The AdSense code is loaded only on those pages. The boxes keep their size while an ad loads, and none of them is near the player. To see them before that:

```bash
NEXT_PUBLIC_SHOW_AD_SLOTS=1 npm run build
```

`public/ads.txt` must name the same publisher as `src/config/ads.ts`. A test checks it.

## Deployment

Cloudflare Workers, configured in `wrangler.jsonc`. The build command is `npm run build` and the deploy command `npx wrangler deploy`. Other branches get a preview address of their own through `npx wrangler preview`, which search engines are told to skip. Headers for static files are in `public/_headers`.

## Author

Built by **Moses Adera**.
