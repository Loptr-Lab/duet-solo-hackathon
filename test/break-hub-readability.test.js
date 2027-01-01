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

test('Break provides a third independent arcade discovery route without merging game or artist accounts', () => {
  const html = read('duet-review.html');
  const section = html.match(/<section class="path corridors-review" id="inpatient-corridors"[\s\S]*?<\/section>/)?.[0];
  assert.ok(section, 'Corridors card');
  assert.equal([...html.matchAll(/id="inpatient-corridors"/g)].length,1);
  assert.ok(html.indexOf(section) > html.indexOf('id="rhapsody-title"') && html.indexOf(section) < html.indexOf('id="hands-free-2027"'));
  assert.match(section,/href="https:\/\/ceo\.loptrlab\.com\/inpatient-corridors-review\/">Explore Inpatient Corridors/);
  assert.match(section,/href="https:\/\/ceo\.loptrlab\.com\/inpatient-corridors-review\/#support-rehearsal"/);
  assert.match(section,/next-phase\/#release-world/);
  assert.match(section,/ren-rhapsody\/journey\.html#island/);
  assert.match(section,/not a physical cabinet, ball-physics game, or artist-approved design/);
  assert.match(section,/No account, purchase, hands-free acceptance, shared saved state, or artist involvement is assumed/);
  assert.match(section,/src="\.\/assets\/corridors-break-the-grid\.png" width="1200" height="760" alt="[^"]+" loading="lazy"/);
  assert.doesNotMatch(section,/<(?:script|iframe|form|video|audio)\b|\son\w+\s*=|\sstyle\s*=/i);
  assert.ok(readFileSync(resolve(__dirname,'../review-site/assets/corridors-break-the-grid.png')).length > 100);
  assert.match(read('public/style.css'),/\.action-links>a\.action,\.hub-resource\)\{[^}]*min-height:48px/);
  assert.doesNotMatch(read('public/index.html'),/corridors-review|id="inpatient-corridors"/);
});

test('Break community, evidence and career reading groups use balanced responsive layouts',()=>{
  const html=read('duet-review.html'), css=read('public/style.css');
  for(const group of ['community-grid','community-resources','evidence-grid','career-grid']) assert.match(html,new RegExp('hub-reading-grid '+group));
  assert.match(html,/hub-test-cases hub-reading-grid/);
  const community=html.match(/<section class="callout" id="community-play"[\s\S]*?<\/section>/)[0];
  assert.match(community,/duet-house-ad/);
  assert.match(community,/Choose a way to play/);
  assert.match(community,/Run a small social playtest/);
  assert.equal([...community.matchAll(/class="hub-resource"/g)].length,4);
  assert.match(css,/\.hub-reading-grid\{[^}]*display:grid[^}]*minmax\(min\(100%,max\(21rem,45%\)\),1fr\)/);
  assert.match(css,/\.hub-resource\)\{[^}]*min-height:48px/);
  assert.equal(css,read('site/style.css'));
  assert.equal(css,read('review-site/style.css'));
});
