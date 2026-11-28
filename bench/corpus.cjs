// Deterministic search corpus for the CodSpeed benchmarks.
// It is generated instead of read from docs/, blog/ and release_notes/ so that
// content edits do not move the benchmark results; only code changes do.
// The shape matches what plugins/docs-search.js extracts from the built site.

const topics = [
  ['Caching', 'proxy/caching', 'Redis caching', 'cache redis ttl namespace semantic qdrant s3 disk'],
  ['Virtual Keys', 'proxy/virtual_keys', 'Create a key', 'key budget team user expiry rotation alias'],
  ['Budgets and Rate Limits', 'proxy/users', 'Set budgets', 'budget spend rpm tpm limit reset duration'],
  ['Fallbacks', 'proxy/reliability', 'Fallbacks', 'fallback retry cooldown timeout context window content policy'],
  ['Router', 'routing', 'Load balancing', 'router deployment latency least busy usage based routing strategy'],
  ['Guardrails', 'proxy/guardrails/quick_start', 'Define guardrails', 'guardrail presidio lakera aporia pii mask block'],
  ['Logging', 'proxy/logging', 'Callbacks', 'callback langfuse datadog otel s3 gcs log payload'],
  ['Cost Tracking', 'proxy/cost_tracking', 'Spend logs', 'spend cost tag customer report token usage'],
  ['MCP Gateway', 'mcp', 'Add MCP servers', 'mcp server tool permission stdio sse streamable http'],
  ['Agent Gateway', 'a2a', 'Invoke agents', 'agent a2a card header iteration budget kill switch'],
  ['Admin UI', 'proxy/ui', 'Swagger', 'ui admin sso swagger dashboard login page visibility'],
  ['Single Sign On', 'proxy/admin_ui_sso', 'Microsoft Entra', 'sso entra okta google group sync scim'],
  ['Prompt Management', 'proxy/prompt_management', 'Prompt templates', 'prompt template version langfuse humanloop'],
  ['Batches', 'batches', 'Create a batch', 'batch file upload jsonl status cancel'],
  ['Embeddings', 'embedding/supported_embedding', 'Input types', 'embedding vector dimension input encoding'],
  ['Streaming', 'completion/stream', 'Stream chunks', 'stream chunk delta async iterator usage'],
  ['Function Calling', 'completion/function_call', 'Tool choice', 'function tool choice parallel json schema'],
  ['Structured Outputs', 'completion/json_mode', 'JSON schema', 'json schema response format strict pydantic'],
  ['Reasoning Content', 'reasoning_content', 'Thinking budget', 'reasoning thinking effort budget tokens summary'],
  ['Health Checks', 'proxy/health', 'Model health', 'health liveness readiness background check'],
  ['Prometheus', 'proxy/prometheus', 'Metrics', 'prometheus metric latency request failure counter'],
  ['Deploy', 'proxy/deploy', 'Docker', 'docker kubernetes helm database migration worker'],
  ['Config Settings', 'proxy/config_settings', 'general_settings', 'config general settings environment variable master key'],
  ['Pass-through Endpoints', 'pass_through/intro', 'Vertex pass-through', 'pass through route forward header credential'],
];
const providers = ['openai', 'azure', 'anthropic', 'bedrock', 'vertex_ai', 'gemini', 'mistral', 'cohere',
  'groq', 'ollama', 'vllm', 'together_ai', 'fireworks_ai', 'deepseek', 'xai', 'databricks', 'watsonx',
  'sagemaker', 'openrouter', 'perplexity', 'cerebras', 'nvidia_nim', 'huggingface', 'replicate'];
const filler = ('the proxy forwards each request to the configured deployment and records usage per key team ' +
  'and user so administrators can enforce limits and review spend set the value in config yaml or pass it ' +
  'per request when the provider returns an error litellm maps it to an openai compatible exception and the ' +
  'router can retry on another deployment').split(' ');

// Mulberry32: small, fast and stable across Node versions.
function random(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createCorpus({seed = 42, variants = 6, blogs = 80, releases = 120} = {}) {
  const next = random(seed);
  const pick = list => list[Math.floor(next() * list.length)];
  const sentence = (vocabulary, length) => Array.from({length}, () => next() < 0.35 ? pick(vocabulary) : pick(filler)).join(' ');
  const paragraph = (vocabulary, sentences) => Array.from({length: sentences},
    () => sentence(vocabulary, 12 + Math.floor(next() * 14)) + '.').join(' ');
  const documents = [];
  const section = (page, index, heading, vocabulary, extra = {}) => {
    const anchor = heading.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const text = paragraph(vocabulary, 3 + Math.floor(next() * 5));
    documents.push({id: `${page.url}#${anchor}:${index}`, title: page.title, heading, description: page.description,
      keywords: page.keywords || '', breadcrumb: page.breadcrumb || '', type: page.type, date: page.date || '',
      version: page.version || '', category: page.category, url: heading ? `${page.url}#${encodeURIComponent(anchor)}` : page.url,
      text, snippet: text.slice(0, 240), ...extra});
  };

  for (const [title, slug, heading, terms] of topics) {
    const vocabulary = terms.split(' ');
    for (let v = 0; v < variants; v++) {
      const suffix = v === 0 ? '' : ` ${pick(['Advanced', 'Examples', 'Reference', 'Troubleshooting', 'Migration'])} ${v}`;
      const page = {title: title + suffix, url: `/docs/${slug}${v ? `_${v}` : ''}`, type: 'docs',
        description: `${title}: ${sentence(vocabulary, 14)}`, category: 'AI Gateway', keywords: vocabulary.slice(0, 3).join(' ')};
      section(page, 0, '', vocabulary);
      for (let s = 1; s < 6; s++) section(page, s, s === 1 ? heading : `${pick(vocabulary)} ${pick(vocabulary)}`, vocabulary);
    }
  }
  for (const provider of providers) {
    const vocabulary = [provider, 'model', 'api key', 'api base', 'completion', 'embedding', 'image', 'audio',
      'vision', 'pricing', 'region', 'deployment'].flatMap(word => word.split(' '));
    const page = {title: provider.replace(/_/g, ' '), url: `/docs/providers/${provider}`, type: 'docs',
      description: `Call ${provider} models through LiteLLM.`, category: 'Providers', keywords: provider};
    for (let s = 0; s < 8; s++) section(page, s, s ? `${pick(vocabulary)} ${pick(['usage', 'support', 'config'])}` : '', vocabulary);
  }
  const allTerms = topics.flatMap(topic => topic[3].split(' ')).concat(providers);
  for (let b = 0; b < blogs; b++) {
    const date = new Date(Date.UTC(2025, 0, 1) + b * 4 * 86400000).toISOString().slice(0, 10);
    const vocabulary = Array.from({length: 8}, () => pick(allTerms));
    const page = {title: `${vocabulary[0]} ${vocabulary[1]} benchmark ${b}`, url: `/blog/post-${b}`, type: 'blog', date,
      description: sentence(vocabulary, 18)};
    for (let s = 0; s < 4; s++) section(page, s, s ? pick(vocabulary) : '', vocabulary);
  }
  for (let r = 0; r < releases; r++) {
    const minor = 60 + Math.floor(r / 3), patch = r % 3;
    const version = `1.${minor}.${patch}${r % 7 === 6 ? '-rc1' : ''}`;
    const date = new Date(Date.UTC(2025, 0, 1) + r * 3 * 86400000).toISOString().slice(0, 10);
    const vocabulary = Array.from({length: 10}, () => pick(allTerms));
    const page = {title: `v${version}`, url: `/release_notes/v${version}`, type: 'release', date, version,
      description: `LiteLLM v${version} adds ${vocabulary[0]} and ${vocabulary[1]}`};
    for (let s = 0; s < 4; s++) section(page, s, s ? ['New Models', 'Bug Fixes', 'Breaking Changes'][s - 1] : '', vocabulary);
  }
  return documents;
}

// One rendered docs page, in the markup Docusaurus emits, for extractSections.
function createPageHtml({seed = 7, sections = 24} = {}) {
  const next = random(seed);
  const pick = list => list[Math.floor(next() * list.length)];
  const words = length => Array.from({length}, () => pick(filler)).join(' ');
  const body = [];
  for (let s = 0; s < sections; s++) {
    body.push(`<h2 id="section-${s}">${words(3)}<a class="hash-link" href="#section-${s}">#</a></h2>`);
    body.push(`<p>${words(40)} <a href="/docs/proxy/caching#redis">Redis caching</a> ${words(20)}</p>`);
    body.push(`<ul><li>${words(12)}</li><li>${words(12)} <code>general_settings</code></li></ul>`);
    body.push(`<div class="language-yaml"><pre><code>model_list:<br>  - model_name: gpt-4o<br>    litellm_params:<br>      model: openai/gpt-4o</code></pre></div>`);
    if (s % 4 === 0) body.push(`<table><thead><tr><th>Setting</th><th>Default</th></tr></thead><tbody>` +
      Array.from({length: 6}, (_, i) => `<tr><td>setting_${i}</td><td>${words(5)}</td></tr>`).join('') + '</tbody></table>');
  }
  return `<!doctype html><html><head><title>Caching | liteLLM</title><meta name="description" content="Cache responses."></head>` +
    `<body><nav><ul class="breadcrumbs"><li class="breadcrumbs__item">AI Gateway</li><li class="breadcrumbs__item">Caching</li></ul></nav>` +
    `<article><div class="theme-doc-markdown markdown"><h1>Caching</h1>${body.join('')}</div></article></body></html>`;
}

module.exports = {createCorpus, createPageHtml};
