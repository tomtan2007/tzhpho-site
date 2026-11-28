# tzhpho.com

Photo portfolio, built with [Astro](https://astro.build). Replaces the Adobe Portfolio site.

## Run it locally

    npm install        # first time only
    npx astro dev      # preview at http://localhost:4321 (runs in background)
    npx astro dev stop

## Add photos

Export from Lightroom (JPEG, sRGB, ~2560px long edge, quality ~85) into
`src/photos/<gallery-slug>/`. Photos show in filename order, so name them
`01.jpg`, `02.jpg`, ... Landscape shots span the full width; portrait shots
pair up two across. Astro makes the resized web versions automatically.

- Home page hero: the first image in `src/photos/home/`.
- Campaigns resting image: the first image in `src/photos/campaigns/` (hovering a title shows that gallery's first photo).

## Add or edit a gallery

Edit `src/data/galleries.ts` (title, group, caption, selected ^), then make the
matching folder in `src/photos/`.

## Publish

`npx astro build` writes the finished site to `dist/`. Connect this repo to
Cloudflare Pages / Netlify (build command `npx astro build`, output `dist`),
then point tzhpho.com's DNS at it.
