# southperthcomo.au

Local business directory for South Perth and Como (WA). SvelteKit front end, PocketBase back end.

```
south-perth-como/
├── web/          SvelteKit app (public directory + /admin)
├── pocketbase/   pb_migrations (schema + Angelo Street seed). Put the pocketbase binary here.
└── tools/        seed-data.mjs regenerates the seed migration and web/src/lib/sample-data.json
```

## First run

**1. PocketBase** (v0.23 or newer; built and tested against v0.40.6)

```sh
cd pocketbase
# download the macOS build from https://github.com/pocketbase/pocketbase/releases
# (pocketbase_<version>_darwin_arm64.zip), unzip the `pocketbase` binary into this folder, then:
./pocketbase superuser upsert you@example.com 'a-long-password'
./pocketbase serve
```

`serve` applies the migrations on first start: it creates the `precincts`, `categories` and `businesses`
collections and seeds 5 streets, 18 categories and 15 Angelo Street businesses.
Dashboard: http://127.0.0.1:8090/_/

**2. Web app**

```sh
cd web
npm install
npm run dev            # http://localhost:5173
```

If PocketBase isn't running the site still loads, using the bundled sample data, with a yellow notice.

## Pages

| URL | What |
| --- | --- |
| `/` | Directory: suburb, street, category, search and "open now" filters; list and map stay in sync |
| `/angelo-street` | One street (any precinct slug) |
| `/cafes` | One category across both suburbs |
| `/angelo-street/cafes` | Street + category, good for SEO |
| `/business/<slug>` | Listing with photo, hours, contact, map, schema.org LocalBusiness data |
| `/admin` | Log in with the PocketBase superuser, list/edit/delete listings |
| `/admin/edit/new` | Mobile form: take shopfront photo, "use my location", drag pin, hours, contacts |

## Coming soon / maintenance mode

`/admin` has a **Site status** switch: Live, Coming soon, or Maintenance (optional custom headline
and message). While it's not Live, visitors get a holding page (marked `noindex`, and no listing data is
sent to them). You still see the full site, with a yellow banner, as long as you're logged in to
`/admin` in that browser. A fresh database starts in **Coming soon**, so switch it to Live when ready.
If PocketBase can't be reached the site assumes Live.

## Sample data

The 15 Angelo Street businesses come from OpenStreetMap (names, positions, some hours/websites) and are
flagged `is_sample = true`, so they show a yellow **Sample** badge. Walk the street, open each one in
`/admin`, add a photo/phone, and untick "Sample / not yet verified". Add the rest with "+ Add business".
OSM data is © OpenStreetMap contributors (ODbL).

## Adding businesses from your phone

- Phone and Mac on the same Wi-Fi: set `VITE_PB_URL=http://<mac-lan-ip>:8090` in `web/.env`, run
  `./pocketbase serve --http=0.0.0.0:8090` and `npm run dev -- --host`, then open `http://<mac-lan-ip>:5173/admin`.
- Browsers only allow "Use my location" on **https** or localhost. Over plain LAN http, tap the map
  to place the pin instead. Once deployed on https://southperthcomo.au it just works.
- Photos are shrunk to 1600px JPEG on the phone before upload.

## Data model

- `precincts`: name, slug, suburb (South Perth | Como), lat, lng, zoom, sort
- `categories`: name, slug, icon (emoji), sort
- `businesses`: name, slug, description, precinct → precincts, categories → categories (multi), address,
  suburb, postcode, phone, email, website, facebook, instagram, hours (JSON), lat, lng, photo,
  is_sample, published, source, google_place_id

`hours` looks like `{"mon": [["07:00","15:00"]], "sun": []}`. Empty list = closed; missing = unknown.
Public can read published businesses only; only superusers can write.

## Deploying

`web` uses `@sveltejs/adapter-auto`. For a VPS next to PocketBase, switch to `@sveltejs/adapter-node`.
Map tiles come from tile.openstreetmap.org, fine for a small local site; switch to a tile provider
(MapTiler, Stadia, etc.) if traffic grows.

## Next ideas

Google Places prefill (needs an API key; `google_place_id` field is ready), owner claim/update form,
editor accounts so others can add listings without the superuser login, sitemap.xml.
