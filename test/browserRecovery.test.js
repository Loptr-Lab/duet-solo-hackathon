const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const alias = fs.readFileSync(path.join(root, 'site/play/index.html'), 'utf8');
const game = fs.readFileSync(path.join(root, 'public/index.html'), 'utf8');

test('former recovery URL leads to the integrated primary game', () => {
  assert.match(alias, /window\.location\.replace\('\/?\?play=local'\)/);
  assert.match(alias, /href="\/?\?play=local"/);
  assert.doesNotMatch(alias, /id="visual-board"|function submitPlayerIntent/);
});

test('primary local game includes accessible Classic and Fog play without external coaching', () => {
  for (const id of ['board-navigator', 'spoken-toggle', 'pixie-onboarding', 'fog-mode-toggle', 'cmd']) {
    assert.match(game, new RegExp(`id="${id}"`));
  }
  assert.match(game, /function submitPlayerIntent\(intent(?:,\s*options = \{\})?\)/);
  assert.match(game, /coachAfterValidatedMove\(intent\.from \+ intent\.to, moverColor, validation\)/);
  assert.match(game, /function fogStateFor\(/);
  assert.doesNotMatch(fs.readFileSync(path.join(root, 'public/pixie-coaching.js'), 'utf8'), /fetch\(|https?:\/\//);
});

test('generated pages keep one shared stylesheet and the former route does not host a second game', () => {
  const shared = fs.readFileSync(path.join(root, 'public/style.css'), 'utf8');
  for (const file of ['site/style.css', 'review-site/style.css']) {
    assert.equal(fs.readFileSync(path.join(root, file), 'utf8'), shared, `${file} is generated from public/style.css`);
  }
  assert.doesNotMatch(alias, /<style\b|\sstyle\s*=/i);
});
