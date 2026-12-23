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
    assert.match(breakReview, /href="play\/"/);
    assert.match(gameSitemap, /<loc>https:\/\/duet\.loptrlab\.com\/<\/loc>/);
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
    const threshold = fs.readFileSync(path.join(site, 'weaver', 'threshold', 'index.html'), 'utf8');
    const weaver = fs.readFileSync(path.join(site, 'weaver', 'index.html'), 'utf8');
    assert.match(weaver, /href="\/weaver\/threshold\/"/);
    assert.match(threshold, /<h1>The Threshold Library<\/h1>/);
    assert.equal([...threshold.matchAll(/<article class="card" id="room-\d+">/g)].length, 12);
    assert.match(threshold, /href="\.\.\/\.\.\/style\.css"/);
    assert.doesNotMatch(threshold, /<form\b|<script\b|<style\b|\sstyle\s*=/i);
    assert.match(threshold, /no account required/);
    assert.match(threshold, /https:\/\/loptr-lab\.github\.io\/training\/threshold\.html/);
    assert.match(threshold, /https:\/\/loptr-lab\.github\.io\/training\/threshold-book-club\.html/);
    assert.match(threshold, /https:\/\/github\.com\/ibloud\/character-training\/blob\/main\/practice\.html/);
    assert.match(threshold, /separate reading-to-performance book club/);
    assert.match(threshold, /does not maintain another reading list/);
    assert.doesNotMatch(threshold, /Altered Carbon|Ancillary Justice|Children of Time|MyBibliotheca/);
    assert.match(threshold, /does not change the four-player rules/);

});
