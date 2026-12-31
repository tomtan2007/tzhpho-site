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
- Campaigns page side image: the first image in `src/photos/campaigns/`. Galleries
  marked `selected` get a ^ in the list.
- The design copies the original Adobe Portfolio site (tomtan.myportfolio.com). `lead`,
  `text` and `rows` in `src/data/galleries.ts` hold each gallery's own layout.

## Backups

The site as it was before the 2026-12 redesign is kept as the git tag
`backup/pre-redesign-2026-12-02` (and branch `backup/pre-redesign`). To bring it
back: `git checkout backup/pre-redesign-2026-12-02`.

The December 2026 designs, with the Timeline, Film and Book pages, are commit `33c6f73`
(minimal, season pastels) and `cf1b48e` (store style). Those three pages are parked in
`src/pages/` with a leading underscore, which keeps Astro from publishing them.

## Add or edit a gallery

Edit `src/data/galleries.ts` (title, group, caption, selected ^), then make the
matching folder in `src/photos/`.

## Publish

`npx astro build` writes the finished site to `dist/`. Connect this repo to
Cloudflare Pages / Netlify (build command `npx astro build`, output `dist`),
then point tzhpho.com's DNS at it.

## Switches and extras

- Parked pages (`_book`, `_film`, `_timeline`): the notes about them below apply only if
  they are published again.
- `src/data/site.ts`: `goatcounter` (analytics code) and `formEndpoint` (the `/book`
  page). With `formEndpoint` empty, the booking page's button opens the visitor's own
  email app with the request written; set it and requests are emailed to you directly.
  The dropdown choices on `/book` are lists at the top of `src/pages/_book.astro`.
- `dark: true` on a gallery in `src/data/galleries.ts` gives its photo viewer a near-black
  backdrop (used for night shoots).
- Camera settings (shutter, aperture, focal length, ISO) show in the viewer automatically
  when a photo carries EXIF. The build warns if a photo contains GPS location.
- `REEXPORT.md` lists photos that came off Adobe Portfolio at low resolution.
- `/film` uses renders in `src/film/` from the film-emulation project (round 3, no grain).
- `/timeline` lists every photo by season; season order is W < S < F within a year.
