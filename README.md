# Aseel Alsalmasi · Product Designer

[Portfolio](https://aja090.github.io/) · [العربية](https://aja090.github.io/ar/) · [English CV](https://aja090.github.io/media/cv/Aseel-Alsalmasi-EN.pdf)

I design products in Arabic and English. This is where I show the decisions behind the screens and build small interactions you can try.

## Explore the work

- [Hareer](https://aja090.github.io/work/hareer/) — Where should the cart sit? Follow the design decision and see how motion points to the next step.
- [Baity](https://aja090.github.io/work/baity/) — Compare farms by price, location and amenities before opening a listing.
- [A/B testing](https://aja090.github.io/work/testing/) — Try a sample experiment with illustrative data.
- [Design system](https://aja090.github.io/system/) — Explore tokens, components and developer handoff.

## Run locally

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open [English](http://127.0.0.1:3000/) or [Arabic](http://127.0.0.1:3000/ar/). The Next.js App Router generates a static page for each language and project. Edit case studies in `src/content`, shared components in `src`, and styles in `src/styles`.

## Publish

`main` contains the editable project. GitHub Pages serves the static export from the root of `gh-pages`.

```sh
npm run release
```

The release command builds the site, checks all 42 routes, local links, canonical URLs, language alternatives, sitemap and CV, then adds the Pages marker to `out/`. Publish the contents of `out/` to the `gh-pages` branch. The development build stays out of search results.

Portfolio images, brand marks and typefaces belong to their respective owners.
