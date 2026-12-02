import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';

// Load the browser module as ESM without needing a bundler.
const source = readFileSync(new URL('../src/forum/linkify.js', import.meta.url), 'utf8');
const { default: linkify, compile } = await import('data:text/javascript,' + encodeURIComponent(source));
const doc = new JSDOM('').window.document;

const rules = compile([
  { keyword: 'flarum', link: 'https://flarum.org' },
  { keyword: 'machine', link: 'https://example.com/m' },
  { keyword: 'machine learning', link: 'https://example.com/ml' },
  { keyword: 'C++', link: 'https://example.com/cpp' },
  { keyword: '.NET', link: 'https://example.com/net' },
  { keyword: 'हिन्दी', link: 'https://example.com/hi' },
  { keyword: 'class', link: 'https://example.com/class' },
  { keyword: 'bad', link: 'javascript:alert(1)' },
]);

const run = (html) => linkify(html, rules, doc);
const a = (href, text) => `<a href="${href}" target="_blank" rel="noopener" class="Autolink">${text}</a>`;
const count = (html) => (run(html).match(/class="Autolink"/g) || []).length;

test('links every occurrence, ignoring case and keeping the original text', () => {
  assert.equal(run('<p>Flarum and FLARUM</p>'), `<p>${a('https://flarum.org', 'Flarum')} and ${a('https://flarum.org', 'FLARUM')}</p>`);
});

test('longest phrase wins, across extra spaces and newlines', () => {
  assert.equal(run('<p>Machine \n Learning</p>'), `<p>${a('https://example.com/ml', 'Machine \n Learning')}</p>`);
});

test('whole words only', () => {
  assert.equal(count('<p>flarums myflarum machinery flarum_x</p>'), 0);
  assert.equal(count('<p>(flarum), flarum. "flarum"</p>'), 3);
});

test('keywords with punctuation, and non-Latin scripts', () => {
  assert.equal(count('<p>I use C++ and .NET daily</p>'), 2);
  assert.equal(count('<p>हिन्दी भाषा</p>'), 1);
  assert.equal(count('<p>हिन्दीभाषी</p>'), 0);
});

test('leaves existing links, code and attributes alone', () => {
  for (const html of [
    '<p><a href="https://x.test/flarum"><em>flarum</em></a></p>',
    '<pre><code>flarum</code></pre>',
    '<p><code>flarum</code></p>',
    '<script>var flarum = 1;</script>',
    '<p><img src="flarum.png" alt="flarum"></p>',
  ]) {
    assert.equal(run(html), html);
  }
  // "class" is also an attribute name; only the visible word is linked.
  assert.equal(run('<p class="x">class</p>'), `<p class="x">${a('https://example.com/class', 'class')}</p>`);
});

test('text that looks like markup stays text', () => {
  assert.ok(run('<p>&lt;img src=x onerror=1&gt; flarum</p>').startsWith('<p>&lt;img src=x onerror=1&gt; '));
});

test('ignores non-web URLs and empty input', () => {
  assert.equal(run('<p>bad</p>'), '<p>bad</p>');
  assert.equal(compile([]), null);
  assert.equal(compile(undefined), null);
  assert.equal(linkify('<p>flarum</p>', null, doc), '<p>flarum</p>');
});

test('running twice does not nest links', () => {
  const once = run('<p>flarum</p>');
  assert.equal(run(once), once);
});
