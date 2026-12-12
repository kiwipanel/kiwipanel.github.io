# KiwiPanel Docs

The user documentation of KiwiPanel, published at <a href="https://kiwipanel.github.io">https://kiwipanel.github.io</a>.

Built with [Astro Starlight](https://starlight.astro.build). Pages are in `src/content/docs/`, the sidebar in `astro.config.mjs`.

```bash
npm ci
npm run dev     # http://localhost:4321/
npm run build   # into dist/
```

Every push to `main` is built and published by `.github/workflows/deploy.yml`.
