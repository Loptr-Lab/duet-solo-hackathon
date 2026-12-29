'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('the Great Knight is an optional static house ad within the Break community play section, not gameplay', () => {
  const hub = read('duet-review.html');
  const community = hub.match(/<section class="callout" id="community-play"[\s\S]*?<\/section>/)[0];
  const ads = [...hub.matchAll(/<aside class="duet-house-ad" id="phuck-great-knight"[\s\S]*?<\/aside>/g)];
  assert.equal(ads.length, 1);
  const ad = ads[0][0];
  assert.ok(community.includes(ad));
  assert.match(ad, /aria-labelledby="phuck-house-ad-title"/);
  assert.match(ad, /House ad · free game/);
  assert.match(ad, /Don’t buy the hype\. Break the build\./);
  assert.match(ad, /Phuck, the Great Knight · fictional host · AI-assisted artwork/);
  assert.match(ad, /href="https:\/\/duet\.loptrlab\.com\/">Play DUET free/);
  assert.equal([...ad.matchAll(/<a\b/g)].length, 1);
  assert.match(ad, /src="\.\/assets\/phuck-anti-corporate\.webp" width="640" height="360" alt="[^"]+" loading="lazy" decoding="async"/);
  assert.doesNotMatch(ad, /<script\b|<iframe\b|<form\b|<video\b|<audio\b|autoplay|\son\w+\s*=|\sstyle\s*=/i);
  assert.ok(fs.statSync(path.join(root, 'review-site/assets/phuck-anti-corporate.webp')).size < 80_000, 'banner asset stays under 80 KB');
  assert.doesNotMatch(read('public/index.html'), /phuck-great-knight|duet-house-ad/);
  assert.match(read('docs/DUET_EXPERIMENT_REVIEW_NEXT_STEPS.md'), /You can lose the "King" Have a Great Knight and still win the game/);
});

test('house ad uses existing shared stylesheet and reflows without animation or overlay', () => {
  const css = read('public/style.css');
  assert.equal(read('site/style.css'), css);
  assert.equal(read('review-site/style.css'), css);
  const section = css.slice(css.indexOf('/* First-party house intermission.'));
  assert.ok(section.length > 0);
  assert.match(section, /:where\(html\.duet-hub\) \.duet-house-ad\{/);
  assert.match(section, /object-fit:cover/);
  assert.match(section, /min-height:48px/);
  assert.match(section, /:focus-visible/);
  assert.match(section, /@media\(max-width:650px\)/);
  assert.match(section, /@media\(max-width:350px\)/);
  assert.match(section, /@media print/);
  assert.doesNotMatch(section, /animation:|position:fixed|position:sticky|@import|url\(/);
});
