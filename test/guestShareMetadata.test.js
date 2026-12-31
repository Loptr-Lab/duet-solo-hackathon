const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
test('guest-play crawler metadata survives compatibility-route generation', () => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'duet-social-'));
  try {
    fs.mkdirSync(path.join(temp, 'scripts'));
    fs.copyFileSync(path.join(root, 'scripts/build-browser-recovery.py'), path.join(temp, 'scripts/build-browser-recovery.py'));
    execFileSync('python3', [path.join(temp, 'scripts/build-browser-recovery.py')]);
    const html = fs.readFileSync(path.join(temp, 'site/play/index.html'), 'utf8');
    assert.equal(html, fs.readFileSync(path.join(root, 'site/play/index.html'), 'utf8'));
    assert.match(html, /<title>DUET · Free guest play<\/title>/);
    assert.match(html, /name="description" content="[^"]+no account required/);
    assert.match(html, /rel="canonical" href="https:\/\/duet\.loptrlab\.com\/"\s*>/);
    assert.match(html, /property="og:url" content="https:\/\/duet\.loptrlab\.com\/break\/duet\/play\/"\s*>/);
    const image = 'https://duet.loptrlab.com/images/duet-social-preview-2026-11.png';
    for (const property of ['og:image', 'twitter:image']) {
      assert.ok(html.includes(`${property}" content="${image}"`));
    }
    for (const property of ['og:title', 'og:description', 'og:image:alt', 'twitter:title', 'twitter:description', 'twitter:image:alt']) {
      assert.ok(html.includes(`${property}" content="`));
    }
    assert.match(html, /name="twitter:card" content="summary_large_image"/);
    const png = fs.readFileSync(path.join(root, '.github/social-preview.png'));
    assert.equal(png.toString('hex', 0, 8), '89504e470d0a1a0a');
    assert.ok(html.includes(`property="og:image:width" content="${png.readUInt32BE(16)}"`));
    assert.ok(html.includes(`property="og:image:height" content="${png.readUInt32BE(20)}"`));
    assert.match(html, /http-equiv="refresh" content="0;url=\/\?play=local"/);
    assert.match(html, /window\.location\.replace\('\/\?play=local'\);/);
    assert.match(html, /href="\/\?play=local"/);
    const pagesBuilder = fs.readFileSync(path.join(root, 'scripts/build-pages.py'), 'utf8');
    assert.ok(pagesBuilder.includes('duet-social-preview-2026-11.png'));
    assert.ok(pagesBuilder.includes('copy_tree(ROOT / "site", break_root / "duet")'));
  } finally {
    fs.rmSync(temp, { recursive: true, force: true });
  }
});
