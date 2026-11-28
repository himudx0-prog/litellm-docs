// Benchmarks for the docs search behind /api/docs/search and the build step
// that indexes the site. Run with `npm run bench`; CI runs it under CodSpeed.
import {createRequire} from 'node:module';
import {Bench} from 'tinybench';
import {withCodSpeed} from '@codspeed/tinybench-plugin';

const require = createRequire(import.meta.url);
const {createIndex, loadIndex, search} = require('../search/engine.js');
const {serializeRuntimeIndex, loadRuntimeIndex} = require('../search/runtime-index.js');
const {extractSections} = require('../plugins/docs-search.js');
const {createCorpus, createPageHtml} = require('./corpus.cjs');

const documents = createCorpus();
const json = JSON.stringify(createIndex(documents));
const index = loadIndex(json);
const runtime = serializeRuntimeIndex(index);
const html = createPageHtml();

// Each query takes a different path through search(): a single term, a
// multi-term AND match, typo correction, a version lookup and release browsing.
const queries = {
  'single term': 'caching',
  'multi term': 'virtual keys budget rate limit',
  'setup question': 'how do I configure redis caching on the proxy',
  'typo correction': 'fallbaks',
  'provider': 'bedrock embedding',
  'release version': 'v1.75.1 release notes',
  'latest releases': 'latest releases',
};
for (const [name, query] of Object.entries(queries)) {
  if (!search(index, query, {limit: 25}).length) throw new Error(`Benchmark query "${name}" found no results`);
}

const bench = withCodSpeed(new Bench());

for (const [name, query] of Object.entries(queries)) {
  bench.add(`search: ${name}`, () => search(index, query, {limit: 25}));
}
bench.add('search: passages for Ask AI', () => search(index, 'guardrail pii mask', {limit: 20, groupPages: false}));
bench.add('index: load runtime snapshot', () => loadRuntimeIndex(runtime));
bench.add('index: load JSON', () => loadIndex(json));
bench.add('index: create from documents', () => createIndex(documents));
bench.add('build: extract page sections', () => extractSections(html, '/docs/proxy/caching'));

await bench.run();
console.table(bench.table());
