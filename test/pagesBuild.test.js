'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const test = require('node:test');

const root = path.resolve(__dirname, '..');
const site = path.join(root, '_site');

test('Pages build serves DUET at the root and keeps Break under its own path', () => {
    const result = spawnSync('python3', ['scripts/build-pages.py'], {
        cwd: root,
        encoding: 'utf8',
    });
    assert.equal(result.status, 0, result.stderr || result.stdout);

    const game = fs.readFileSync(path.join(site, 'index.html'), 'utf8');
    const breakHome = fs.readFileSync(path.join(site, 'break', 'index.html'), 'utf8');
    const breakReview = fs.readFileSync(path.join(site, 'break', 'duet', 'review.html'), 'utf8');
    const projectHistory = fs.readFileSync(path.join(site, 'break', 'duet', 'project-info.html'), 'utf8');
    const gameSitemap = fs.readFileSync(path.join(site, 'sitemap.xml'), 'utf8');
    const breakSitemap = fs.readFileSync(path.join(site, 'break', 'sitemap.xml'), 'utf8');
    const signIn = fs.readFileSync(path.join(site, 'signin.html'), 'utf8');
    const vercel = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8'));

    assert.match(game, /<link rel="canonical" href="https:\/\/duet\.loptrlab\.com\/">/);
    assert.match(game, /Play locally · two players/);
    assert.doesNotMatch(game, /Open the existing accessible local Classic build/);
    assert.doesNotMatch(game, /Play with keyboard navigation and optional spoken feedback/);
    assert.match(game, /id="board-navigator"/);
    assert.match(game, /id="spoken-toggle"/);
    assert.match(game, /id="pixie-onboarding"/);
    assert.match(game, /id="fog-mode-toggle"/);
    const playAlias = fs.readFileSync(path.join(site, 'break', 'duet', 'play', 'index.html'), 'utf8');
    assert.match(playAlias, /\/?play=local/);
    assert.match(playAlias, /Classic, Fog Mode, keyboard navigation and spoken feedback are part of the same game/);
    assert.doesNotMatch(playAlias, /id="board-navigator"/);
    assert.match(game, /Play remotely · create or join a room/);
    assert.match(game, /<h1 id="realm-heading">Enter the Obsidian Realm\.<\/h1>/);
    assert.match(game, /images\/IMG_3383\.png/);
    const shared = fs.readFileSync(path.join(site,'style.css'),'utf8');
    assert.match(shared,/--duet-reading-size:1\.125rem/);
    const splashButtons = shared.match(/#realm-intro \.realm-actions > \.btn-primary \{([^}]+)\}/)[1];
    assert.match(splashButtons, /font: 400 var\(--duet-reading-size\)\/1\.5 var\(--font-sans\)/);
    assert.match(splashButtons, /text-transform: none/);
    assert.doesNotMatch(shared, /#realm-intro \.realm-actions > a\.btn-primary\s*\{/);
    assert.match(shared,/grid-area:sigil; position:relative; inset:auto/);
    assert.doesNotMatch(game, /<style\b|\sstyle\s*=/i);
    assert.ok(fs.existsSync(path.join(site, 'images', 'IMG_3383.png')));
    assert.match(game, /PIXIE does not receive your AT Protocol identity/);
    assert.match(game, /DUET_MULTIPLAYER_ORIGIN = 'https:\/\/duet-multiplayer-production\.up\.railway\.app'/);
    assert.equal(vercel.framework, null, 'Vercel must serve the shared static build instead of Express');
    assert.equal(vercel.outputDirectory, '_site');
    assert.doesNotMatch(game, /id="project-info"/);
    assert.match(game, /href="https:\/\/duet\.loptrlab\.com\/break\/duet\/review\.html"/);
    assert.doesNotMatch(game, /Break This Build 2027/);
    assert.doesNotMatch(game, /THE GAME IS DOWN\. THE WORK CONTINUES\./);
    assert.doesNotMatch(projectHistory, /THE GAME IS DOWN\. THE WORK CONTINUES\.|STATUS: BLOCKED/);
    assert.match(projectHistory, /LOCAL GUEST PLAY IS AVAILABLE\. TESTING CONTINUES\./);
    assert.match(projectHistory, /STATUS: LOCAL PLAY AVAILABLE/);
    assert.match(projectHistory, /<html lang="en" class="duet-game duet-project-history">/);
    assert.doesNotMatch(game, /duet-project-history/);
    const historyNav = projectHistory.match(/<nav class="site-nav"[^>]*>([\s\S]*?)<\/nav>/)[1];
    assert.equal([...historyNav.matchAll(/<a\b/g)].length, 3);
    assert.match(shared, /:where\(html\.duet-game\) \.site-nav \{[^}]*repeat\(5,minmax\(0,1fr\)\)/);
    assert.match(shared, /@media\(min-width:55rem\)\{:where\(html\.duet-game\.duet-project-history\) \.site-nav\{grid-template-columns:minmax\(0,\.6fr\) repeat\(2,minmax\(0,1fr\)\)/);
    assert.match(projectHistory, /href="https:\/\/duet\.loptrlab\.com\/break\/duet\/play\/"/);
    assert.match(projectHistory, /White's e2e4 move was recorded and the turn passed to Black/);
    assert.match(projectHistory, /current hosted multiplayer serving revision, availability and operational acceptance/);
    assert.match(projectHistory, /Player-owned PDS game saving is not implemented/);
    assert.doesNotMatch(breakReview, /CLOUD SERVICES OFFLINE/);
    assert.match(breakReview, /HOSTED ACCEPTANCE PENDING/);
    assert.match(projectHistory, /href="\/break\/duet\/review\.html"/);
    assert.match(breakHome, /<h1 id="page-title">Break This Build 2027<\/h1>/);
    assert.match(breakHome, /href="\.\/duet\/play\/"/);
    assert.match(breakHome, /href="\.\/duet\/project-info\.html"/);
    // Break centralizes event information; each game retains its own runtime and gates.
    assert.match(breakHome, /id="january-duet"/);
    assert.match(breakHome, /DUET Classic · Mortis by Candlelight: First Encounter/);
    assert.match(breakHome, /Minneapolis Central Library/);
    assert.match(breakHome, /venue, date, host/);
    assert.match(breakHome, /non-wagering; no sales, fees or account/);
    assert.match(breakHome, /href="\.\/community-host-kit\.html#first-encounter"/);
    assert.match(breakHome, /id="event-interest"/);
    assert.match(breakHome, /mailto:questions@loptrlab\.com/);
    assert.match(breakHome, /https:\/\/bsky\.app\/profile\/loptrlab\.com/);
    assert.match(breakHome, /Interest is not registration or attendance/);
    assert.match(breakHome, /Play virtual DUET Classic now/);
    assert.match(breakHome, /Interested in a real-world DUET event\?/);
    assert.match(breakHome, /Skyway · Find your table/);
    assert.match(breakHome, /not yet a live demo, not a physical directions tool and not part of DUET/);
    assert.match(breakHome, /last-relay-mobile-prototyping\.html/);
    assert.match(breakHome, /id="last-relay-results"/);
    assert.match(breakHome, /href="#last-relay-results"/);
    assert.match(breakHome, /7 seconds/);
    assert.match(breakHome, /1 minute 30 seconds/);
    assert.match(breakHome, /reserve 4\/4/);
    assert.match(breakHome, /1 minute 36 seconds/);
    assert.match(breakHome, /0\/3 energy/);
    assert.match(breakHome, /77 phone checks and 78 desktop checks/);
    assert.match(breakHome, /08:55 Central, 27 December 2026/);
    assert.match(breakHome, /Smoke Test remains the default/);
    assert.match(breakHome, /Controller mode detects a Gamepad/);
    assert.match(breakHome, /104 desktop and 103 phone assertions/);
    assert.match(breakHome, /simulated controller, not a physical device/);
    assert.match(breakHome, /virtual clock/);
    assert.match(breakHome, /Service route · evacuate: reserve 4\/4/);
    assert.match(breakHome, /Service route · restore beacon: reserve 1\/4/);
    assert.match(breakHome, /Powered route · evacuate: reserve 2\/4/);
    assert.match(breakHome, /Powered route · restore beacon: reserve 1\/4 after using the recovery pack/);
    assert.match(breakHome, /No native export has been performed here/);
    assert.match(breakHome, /7542966609980772352/);

    assert.match(breakHome, /not an independent test/);
    assert.match(breakHome, /\$30–60 for Indie software only/);
    assert.match(breakHome, /year-end-sale-2026\//);
    assert.match(breakHome, /existing C# canonical-engine direction/);
    assert.match(breakHome, /last-relay-practice\.svg/);
    assert.match(breakHome, /schematic teaching reference/);

    assert.match(breakHome, /mayhem\/starter-kit\.html/);
    assert.doesNotMatch(breakHome, /<form\b|<style\b|\sstyle\s*=/i);
    assert.ok(breakHome.indexOf('id="january-duet"') < breakHome.indexOf('id="other-2027-experiences"'));

    assert.match(breakReview, /href="play\/"/);
    assert.match(gameSitemap, /<loc>https:\/\/duet\.loptrlab\.com\/<\/loc>/);
    const press = fs.readFileSync(path.join(site, 'press', 'index.html'), 'utf8');
    assert.match(game, /href="\/press\/">Press kit/);
    assert.match(press, /<link rel="canonical" href="https:\/\/duet\.loptrlab\.com\/press\/">/);
    assert.match(press, /Official Veiled Dominion: DUET press kit/);
    assert.match(press, /Concept art, not gameplay/);
    for (const section of ['research', 'ai-disclosure', 'founder', 'pitches', 'media', 'brand']) {
        assert.ok(press.includes('id="' + section + '"'), section);
        assert.ok(press.includes('href="#' + section + '"'), section);
    }
    assert.match(press, /Community participation is not research enrollment/);
    assert.match(press, /DUET is human-directed and AI-assisted/);
    assert.match(press, /No generative model is required to play the local guest game/);
    assert.match(press, /pdxscholar\.library\.pdx\.edu\/sph_facpub\/335/);
    assert.match(press, /10\.1145\/3772318\.3791334/);
    assert.match(press, /https:\/\/www\.w3\.org\/TR\/coga-usable\//);
    assert.match(press, /no[t ]+promises of funding/i);
    assert.match(press, /Separate permission applies to art, music, story and branded assets/);
    assert.match(press, /mailto:questions@loptrlab\.com/);
    assert.match(gameSitemap, /https:\/\/duet\.loptrlab\.com\/press\//);

    assert.match(breakSitemap, /https:\/\/duet\.loptrlab\.com\/break\//);
    assert.doesNotMatch(breakHome, /https:\/\/break\.loptrlab\.com/);
    assert.ok(fs.existsSync(path.join(site, 'client', 'DuetClient.js')));
    assert.ok(fs.existsSync(path.join(site, 'break', 'duet', 'play', 'index.html')));
    assert.match(signIn, /href="\.\/style\.css"/);
    assert.doesNotMatch(signIn, /<style\b/i);
    assert.doesNotMatch(game, /href="[^"]*signin\.html"/);
    assert.match(signIn, /Account sign-in is unavailable here/);
    assert.match(signIn, /href="\/">Return to DUET/);
    assert.doesNotMatch(signIn, /<form\b|<script\b|\/auth\//);
    const hostKit = fs.readFileSync(path.join(site, 'break', 'community-host-kit.html'), 'utf8');
    assert.match(hostKit, /<header class="host-kit-hero" id="first-encounter"/);
    assert.match(hostKit, /<h2 id="first-encounter-heading">Mortis by Candlelight · First Encounter<\/h2>/);
    assert.match(hostKit, /<img src="\.\.\/images\/IMG_3383\.png" width="1122" height="1402" alt="[^"]+"/);
    assert.equal([...hostKit.matchAll(/<img /g)].length, 1);
    assert.match(hostKit, /<div class="host-kit-hero-copy">[\s\S]*?<\/div>\s*<figure class="host-kit-art">/);
    assert.match(shared, /\.host-kit-hero\{display:grid;grid-template-columns:minmax\(0,1fr\) minmax\(0,\.60fr\)/);
    assert.match(shared, /@media\(max-width:720px\)\{[^}]*\.host-kit-hero\{grid-template-columns:minmax\(0,1fr\)/);
    assert.equal(fs.readFileSync(path.join(site, 'break', 'style.css'), 'utf8'), shared);
    assert.equal(fs.readFileSync(path.join(site, 'break', 'duet', 'style.css'), 'utf8'), shared);
    assert.match(hostKit, /physical character card, an invented name, or your own public RPG Actor profile/);
    assert.match(hostKit, /All three enter the same narrative, free of charge, with no account required/);
    assert.match(hostKit, /href="\.\/duet\/play\/"/);
    assert.match(hostKit, /https:\/\/ceo\.loptrlab\.com\/duet_engine_architecture\//);
    assert.match(hostKit, /https:\/\/lore\.farm\/explore/);
    assert.match(hostKit, /no raw reflections, private choices or personal histories belong on a public PDS/);
    assert.match(hostKit, /Hosted booking and independent-device multiplayer acceptance remain closed\/pending/);
    assert.doesNotMatch(hostKit, /<form\b|<script\b|<style\b|\sstyle\s*=/i);
    assert.match(hostKit, /duet-classic-0\.1\.pdf/);
    assert.doesNotMatch(hostKit, /skyway-demo|Skyway · Find your table/);
    // Verify the packaged page-specific stylesheet paths, preserving intentional
    // distinct gameplay, editorial, and hub roles. The redirect and neutral
    // outside-support surface are intentionally separate from this theme check.
    for (const [pagePath, themeHref, addInteraction] of [
        ['index.html', './style.css', false],
        ['signin.html', './style.css', false],
        ['press/index.html', '/style.css?v=20261225-press', false],
        ['weaver/index.html', '../style.css', false],
        ['weaver/threshold/index.html', '../../style.css', false],
        ['break/index.html', './style.css', true],
        ['break/community-host-kit.html', './style.css', true],
        ['break/duet/index.html', './style.css', false],
        ['break/duet/weaver/index.html', '../style.css', false],
        ['break/duet/review.html', './style.css', false],
        ['break/duet/project-info.html', '../../style.css', false],
    ]) {
        const page = fs.readFileSync(path.join(site, pagePath), 'utf8');
        const cssRefs = [...page.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map(match => match[1]);
        assert.deepEqual(cssRefs, addInteraction ? [themeHref, './interaction.css'] : [themeHref], pagePath);
        const cssPath = themeHref.split('?')[0];
        const resolvedCss = cssPath.startsWith('/') ? path.join(site, cssPath.slice(1)) : path.resolve(path.dirname(path.join(site, pagePath)), cssPath);
        assert.equal(fs.readFileSync(resolvedCss, 'utf8'), shared, pagePath);
        assert.doesNotMatch(page, /<style\b|\sstyle\s*=/i, pagePath);
    }
    assert.equal(fs.readFileSync(path.join(site, 'interaction.css'), 'utf8'), fs.readFileSync(path.join(site, 'break', 'interaction.css'), 'utf8'));
    const threshold = fs.readFileSync(path.join(site, 'weaver', 'threshold', 'index.html'), 'utf8');
    const weaver = fs.readFileSync(path.join(site, 'weaver', 'index.html'), 'utf8');
    assert.match(weaver, /href="\/weaver\/threshold\/"/);
    assert.match(threshold, /<h1>The Threshold Library<\/h1>/);
    assert.equal([...threshold.matchAll(/<article class="card" id="room-\d+">/g)].length, 12);
    assert.match(threshold, /href="\.\.\/\.\.\/style\.css"/);
    assert.doesNotMatch(threshold, /<form\b|<style\b|\sstyle\s*=/i);
    assert.deepEqual([...threshold.matchAll(/<script defer src="([^"]+)"><\/script>/g)].map(x=>x[1]), ['./ink-runtime.js','./index-guide.js']);
    assert.equal([...threshold.matchAll(/<script\b/g)].length, 2);
    for (const file of ['threshold-index.ink.json','ink-runtime.js','ink-runtime-LICENSE.md','index-guide.js']) {
        assert.ok(fs.existsSync(path.join(site,'weaver','threshold',file)),file);
    }
    assert.match(threshold,/id="smith-collection"/);
    assert.match(threshold,/americanart\.si\.edu\/artwork\/overture-egmont-beethoven-22585/);
    assert.match(threshold,/efoconnor\.com\/book/);
    assert.match(threshold,/1890s\.ca\/green-sheaf-volumes/);
    assert.match(threshold, /no account required/);
    assert.match(threshold, /https:\/\/loptr-lab\.github\.io\/training\/threshold\.html/);
    assert.match(threshold, /https:\/\/loptr-lab\.github\.io\/training\/threshold-book-club\.html/);
    assert.match(threshold, /https:\/\/github\.com\/ibloud\/character-training\/blob\/main\/practice\.html/);
    assert.match(threshold, /separate reading-to-performance book club/);
    assert.match(threshold, /does not maintain another reading list/);
    assert.doesNotMatch(threshold, /Altered Carbon|Ancillary Justice|Children of Time|MyBibliotheca/);
    assert.match(threshold, /does not change the four-player rules/);
    // Public proposal shelf extends the existing read-only Library, without exposing manuscripts.
    for (const id of ['proposal-shelf', 'reading-society', 'publishing-resources', 'legacy-stewardship', 'research-library']) {
        assert.equal([...threshold.matchAll(new RegExp('id="' + id + '"', 'g'))].length, 1, id);
    }
    assert.match(threshold, /The Questions Life Is the Answer For/);
    assert.match(threshold, /https:\/\/openstax\.org\/books\/astronomy-2e\/pages\/24-2-spacetime-and-gravity/);
    assert.match(threshold, /https:\/\/www\.tellyourstory\.academy\//);
    assert.match(threshold, /https:\/\/hmml\.org\/research\/palimpsest\//);
    assert.match(threshold, /https:\/\/alanwatts\.org\/our-story/);
    assert.match(threshold, /No checkout, vendor, licensing application, custody acceptance or vending machine is active/);
    assert.doesNotMatch(threshold, /docs\.google\.com|drive\.google\.com/i);


});
