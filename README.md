# litellm-docs

[![CodSpeed](https://img.shields.io/endpoint?url=https://codspeed.io/badge.json)](https://app.codspeed.io/himudx0-prog/litellm-docs?utm_source=badge)

Source for [docs.litellm.ai](https://docs.litellm.ai); the documentation site for [LiteLLM](https://github.com/BerriAI/litellm).

Built with [Docusaurus 3](https://docusaurus.io/).

## Local development

```bash
npm install
npm start
```

Open http://localhost:3000 to see the site with live reload.

## Build

```bash
npm run build
```

Static output goes to `build/`.

The build renders up to four pages and optimizes up to two images at a time to fit the 8 GB Vercel build machine. Set `DOCUSAURUS_SSR_CONCURRENCY` to override page-rendering concurrency when running `npm run build` on a different machine.

## Benchmarks

```bash
npm run bench
```

`bench/search.bench.mjs` measures the docs search engine (queries, index loading and index creation) and page extraction at build time on a generated corpus, so content edits do not change the results. CI runs it with [CodSpeed](https://app.codspeed.io/himudx0-prog/litellm-docs) on every pull request and push to `main`.

## Deploy

Deploys are handled automatically by Vercel on push to `main`.

## Contributing

Edits are welcome via pull request. For substantive content changes, please open an issue first to discuss.

The main LiteLLM repository is at <https://github.com/BerriAI/litellm>.
