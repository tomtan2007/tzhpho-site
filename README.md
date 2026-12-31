# tzhpho.com

Photo portfolio, built with [Astro](https://astro.build). Replaces the Adobe Portfolio site.

## Run it locally

    npm install        # first time only
    npx astro dev      # preview at http://localhost:4321 (runs in background)
    npx astro dev stop

## Add photos

Export from Lightroom (JPEG, sRGB, ~2560px long edge, quality ~85) into
`src/photos/<gallery-slug>/`. Photos show in filename order, so name them
`01.jpg`, `02.jpg`, ... The first photo sits beside the caption; after it, landscape
shots span the full width and portrait shots pair up two across. Astro makes the resized web versions automatically.

- Home page hero: the first image in `src/photos/home/`.
- Covers everywhere use each gallery's first photo. Galleries marked `selected`
  lead the home page and carry a "Selected" note on the campaigns index.
- The page is black on white; the only colours are three season pastels (winter,
  summer, fall), set as `--winter`, `--summer`, `--fall` in `src/layouts/Base.astro`.
- `src/photos/campaigns/` is no longer shown anywhere since the 2026-12 redesign.

## Backups

The site as it was before the 2026-12 redesign is kept as the git tag
`backup/pre-redesign-2026-12-02` (and branch `backup/pre-redesign`). To bring it
back: `git checkout backup/pre-redesign-2026-12-02`.

## Add or edit a gallery

Edit `src/data/galleries.ts` (title, group, caption, selected ^), then make the
matching folder in `src/photos/`.

## Publish

`npx astro build` writes the finished site to `dist/`. Connect this repo to
Cloudflare Pages / Netlify (build command `npx astro build`, output `dist`),
then point tzhpho.com's DNS at it.

## Switches and extras

- `src/data/site.ts`: `goatcounter` (analytics code) and `formEndpoint` (the `/book`
  page). With `formEndpoint` empty, the booking page's button opens the visitor's own
  email app with the request written; set it and requests are emailed to you directly.
  The dropdown choices on `/book` are lists at the top of `src/pages/book.astro`.
- `dark: true` on a gallery in `src/data/galleries.ts` gives its photo viewer a near-black
  backdrop (used for night shoots).
- Camera settings (shutter, aperture, focal length, ISO) show in the viewer automatically
  when a photo carries EXIF. The build warns if a photo contains GPS location.
- `REEXPORT.md` lists photos that came off Adobe Portfolio at low resolution.
- `/film` uses renders in `src/film/` from the film-emulation project (round 3, no grain).
- `/timeline` lists every photo by season; season order is W < S < F within a year.
