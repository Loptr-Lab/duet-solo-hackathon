const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const read = path => readFileSync(resolve(__dirname, '..', path), 'utf8');
test('Break hub editorial readability and sourced project figures', () => {
  const html = read('duet-review.html');
  const css = read('public/style.css');
  assert.match(html, /<main[^>]*class="break-reading"/);
  assert.match(css, /\.break-reading\{[^}]*font-size:1\.25rem;line-height:1\.7;text-align:left/);
  assert.match(css, /max-inline-size:70ch/);
  assert.equal(css, read('site/style.css'));
  assert.equal(css, read('review-site/style.css'));
  for (const asset of ['duet-queen-review.webp', 'first-movement-gameplay.webp']) {
    const image = html.match(new RegExp('<img[^>]*src="\\./assets/' + asset.replace('.', '\\.') + '"[^>]*>'))?.[0];
    assert.ok(image, asset);
    for (const attr of ['alt="[^"]+"', 'width="\\d+"', 'height="\\d+"', 'loading="lazy"']) assert.match(image, new RegExp(attr));
    assert.ok(readFileSync(resolve(__dirname, '../review-site/assets/', asset)).length > 100);
  }
  assert.match(html, /hub-test-cases/);
  assert.match(html, /duet-house-ad/);
});
