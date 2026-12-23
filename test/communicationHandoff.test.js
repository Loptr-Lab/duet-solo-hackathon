const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '../public/index.html'), 'utf8');
const section = html.match(/<section class="media-atmosphere" id="atmosphere-and-community">([\s\S]*?)<\/section>/)?.[1] || '';

test('guest Germ routes are generic guidance, not fixed viewer or recipient invitations', () => {
  assert.ok(section);
  assert.doesNotMatch(html, /landing\.ger\.mx\/newUser/i);
  const links = [...section.matchAll(/<a href="([^"]+)"([^>]*)>([^<]*)<\/a>/g)];
  const germLinks = links.filter(([, url]) => /germnetwork\.com/.test(url));
  assert.deepEqual(germLinks.map(([, url]) => url), [
    'https://www.germnetwork.com/using-germ-dm',
    'https://www.germnetwork.com/'
  ]);
  for (const [, href, attributes, name] of germLinks) {
    const url = new URL(href);
    assert.equal(url.search, '');
    assert.equal(url.hash, '');
    assert.match(attributes, /target="_blank"/);
    assert.match(attributes, /rel="noopener noreferrer"/);
    assert.match(name, /opens a new tab/);
  }
  assert.match(section, /you do not need Germ or a staff contact to play DUET/i);
  assert.match(section, /Studio staff use agreed direct contacts only/);
  assert.match(section, /a match is not consent to private messages/);
});

test('Roomy is a member route for public-facing work; public issue and private-security routes are distinct', () => {
  assert.match(section, /players may choose a separately configured Roomy group space/);
  assert.match(section, /issue area of the Loptr Lab Roomy community/);
  assert.match(section, /Roomy joining remains invite-only/);
  assert.match(section, /community-visible, not an encrypted private support channel/);
  assert.match(section, /Roomy tester instructions \(members; opens a new tab\)/);
  assert.match(section, /https:\/\/github\.com\/Loptr-Lab\/duet-solo-hackathon\/issues\/70/);
  assert.match(section, /https:\/\/github\.com\/Loptr-Lab\/duet-solo-hackathon\/blob\/main\/SECURITY\.md/);
  assert.match(section, /Never share private feedback, room codes, reconnect tokens/);
  assert.match(section, /No in-game messaging, Xbox integration, identity transfer/);
});
