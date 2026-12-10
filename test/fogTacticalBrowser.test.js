'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const { spawn, spawnSync } = require('node:child_process');
const { once } = require('node:events');

const root = path.resolve(__dirname, '../public');
const browser = [process.env.CHROME_BIN, 'google-chrome', 'chromium', 'chromium-browser']
    .filter(Boolean).find(bin => spawnSync(bin, ['--version'], { stdio: 'ignore' }).status === 0);
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

test('Fog tactical board: real Chromium rendering, input and information boundaries', {
    timeout: 120000,
    skip: !browser && !process.env.CI ? 'Chromium not installed locally' : false,
}, async () => {
    assert.ok(browser, 'CI must provide a Chromium browser');
    const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'duet-fog-'));
    const server = http.createServer((req, res) => {
        const url = new URL(req.url, 'http://localhost');
        const file = path.resolve(root, '.' + (url.pathname === '/' ? '/index.html' : url.pathname));
        if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
            res.writeHead(404).end(); return;
        }
        const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
            '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.svg': 'image/svg+xml' };
        res.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream' });
        fs.createReadStream(file).pipe(res);
    });
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    const chrome = spawn(browser, ['--headless', '--no-sandbox', '--disable-dev-shm-usage',
        '--disable-background-networking', '--disable-gpu', '--no-first-run', '--remote-debugging-port=0',
        '--user-data-dir=' + profile, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
    let stderr = '';
    chrome.stderr.on('data', chunk => { stderr = (stderr + chunk.toString()).slice(-4000); });
    let ws;
    try {
        const portFile = path.join(profile, 'DevToolsActivePort');
        for (let i = 0; i < 300 && !fs.existsSync(portFile) && chrome.exitCode === null; i++) await sleep(100);
        assert.ok(fs.existsSync(portFile), 'Chrome DevTools startup: exit=' + chrome.exitCode + '\n' + stderr);
        const debugPort = fs.readFileSync(portFile, 'utf8').split('\n')[0];
        const tabs = await (await fetch('http://127.0.0.1:' + debugPort + '/json/list')).json();
        const tab = tabs.find(t => t.type === 'page');
        assert.ok(tab, 'Browser tab exists');
        ws = new WebSocket(tab.webSocketDebuggerUrl);
        await new Promise((resolve, reject) => {
            ws.addEventListener('open', resolve, { once: true });
            ws.addEventListener('error', reject, { once: true });
        });
        let id = 0;
        const pending = new Map();
        ws.addEventListener('message', event => {
            const msg = JSON.parse(event.data);
            if (!pending.has(msg.id)) return;
            const { resolve, reject, timer } = pending.get(msg.id);
            clearTimeout(timer); pending.delete(msg.id);
            if (msg.error) reject(new Error(msg.error.message)); else resolve(msg.result);
        });
        const call = (method, params = {}) => new Promise((resolve, reject) => {
            const request = ++id;
            const timer = setTimeout(() => { pending.delete(request); reject(new Error('DevTools timeout: ' + method)); }, 10000);
            pending.set(request, { resolve, reject, timer });
            ws.send(JSON.stringify({ id: request, method, params }));
        });
        const evaluate = async expression => {
            const result = await call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
            if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
            return result.result.value;
        };
        const page = 'http://127.0.0.1:' + server.address().port + '/';
        await call('Page.enable');
        await call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
        for (const width of [320, 820, 1280]) {
            await call('Emulation.setDeviceMetricsOverride', { width, height: 1000, deviceScaleFactor: 1, mobile: width === 320 });
            await call('Page.navigate', { url: page + '?play=local' });
            let ready = false;
            for (let i = 0; i < 100; i++) {
                try { ready = await evaluate("document.readyState === 'complete' && !!window.Duet && !document.getElementById('game-screen').hidden"); } catch (_) {}
                if (ready) break;
                await sleep(100);
            }
            assert.ok(ready, 'local game loads at width ' + width);
            const initial = await evaluate("({ squares: document.querySelectorAll('#visual-board .sq').length, controls: document.getElementById('fog-view-controls').hidden, tilt: getComputedStyle(document.getElementById('visual-board')).transform })");
            assert.deepEqual(initial, { squares: 64, controls: true, tilt: 'none' });
            await evaluate("document.getElementById('fog-mode-toggle').click()");
            const handoff = await evaluate("({ count: document.querySelectorAll('#visual-board .sq').length, locked: document.getElementById('game-area').inert && document.getElementById('local-command-controls').inert, state: Duet.getState().handoff, focus: document.activeElement.id })");
            assert.deepEqual(handoff, { count: 0, locked: true, state: true, focus: 'pass-overlay-btn' });
            await evaluate("document.getElementById('pass-overlay-btn').click()");
            assert.equal(await evaluate("document.getElementById('local-command-controls').inert"), false);
            const before = await evaluate("JSON.stringify(Duet.getState())");
            for (const angle of [0, 15, 22, 30, 0, 22]) {
                const result = await evaluate("(() => { const tilt = document.getElementById('fog-tilt'); tilt.value = '" + angle + "'; tilt.dispatchEvent(new Event('change')); const b = document.getElementById('visual-board'); b.scrollIntoView({block:'center',behavior:'instant'}); const tile = b.querySelector('[data-square=e4]'); return { count:b.children.length, tilt:getComputedStyle(b).transform, height:getComputedStyle(tile).transform, state:JSON.stringify(Duet.getState()), hiddenPieces:[...b.querySelectorAll('.fog-unexplored')].some(s=>s.querySelector('.piece-token')), marker:b.querySelectorAll('.fog-level-marker').length }; })()");
                assert.equal(result.count, 64);
                assert.equal(result.state, before, 'changing camera does not mutate state');
                assert.equal(result.hiddenPieces, false);
                assert.equal(result.marker, 8);
                assert.equal(result.tilt === 'none', angle === 0);
                assert.equal(result.height === 'none', angle === 0);
            }
            // Real hit test at every tile centre, including raised terraces, then real pointer events.
            const hit = await evaluate("(() => {const b=document.getElementById('visual-board'); b.scrollIntoView({block:'center',behavior:'instant'});return [...b.children].map(s=>{const r=s.getBoundingClientRect(); const x=r.left+r.width/2,y=r.top+r.height/2; const h=document.elementFromPoint(x,y)?.closest('[data-square]');return {sq:s.dataset.square,x,y,hit:h?.dataset.square};});})()");
            assert.equal(hit.length, 64);
            assert.deepEqual(hit.filter(h => h.hit !== h.sq).map(h => h.sq + ':' + h.hit), [], 'every square must remain individually hittable at ' + width);
            await evaluate("document.getElementById('fog-recon').click()");
            const tap = async sq => {
                const point = await evaluate("(() => {const b=document.getElementById('visual-board');b.scrollIntoView({block:'center',behavior:'instant'});const r=b.querySelector('[data-square=" + sq + "]').getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2};})()");
                await call('Input.dispatchMouseEvent', { type: 'mousePressed', ...point, button: 'left', clickCount: 1 });
                await call('Input.dispatchMouseEvent', { type: 'mouseReleased', ...point, button: 'left', clickCount: 1 });
            };
            await tap('e2');
            const recon = await evaluate("(() => {const b=document.getElementById('visual-board'); const markers=[...b.querySelectorAll('.fog-vision-marker')]; return {selected:b.querySelector('.selected')?.dataset.square, count:markers.length, leaked:markers.some(m=>m.parentElement.matches('.fog-stale,.fog-unexplored')), status:document.getElementById('fog-recon-status').textContent};})()");
            assert.equal(recon.selected, 'e2');
            assert.ok(recon.count > 0);
            assert.equal(recon.leaked, false);
            assert.match(recon.status, /e2 Pawn: elevation 1/);
            await tap('e4');
            const next = await evaluate("({count:document.getElementById('visual-board').children.length, hidden:document.getElementById('fog-recon-status').hidden, text:document.getElementById('fog-recon-status').textContent, state:Duet.getState().handoff, turn:Duet.getState().turn, focus:document.activeElement.id, cmd:document.getElementById('cmd').value})");
            assert.deepEqual(next, { count: 0, hidden: true, text: '', state: true, turn: 'b', focus: 'pass-overlay-btn', cmd: '' });
            await evaluate("document.getElementById('pass-overlay-btn').click()");
            const black = await evaluate("({count:document.querySelectorAll('#visual-board .sq').length, selected:!!document.querySelector('#visual-board .selected'), marker:document.querySelectorAll('#visual-board .fog-vision-marker').length, cursor:document.querySelector('#visual-board .keyboard-cursor')?.dataset.square, focus:document.activeElement.id})");
            assert.deepEqual(black, { count: 64, selected: false, marker: 0, cursor: 'e7', focus: 'board-navigator' });
            // Use the existing keyboard path for the next move, not a test-only move API.
            for (const key of ['Enter', 'ArrowDown', 'ArrowDown', 'Enter']) {
                await call('Input.dispatchKeyEvent', { type: 'keyDown', key });
                await call('Input.dispatchKeyEvent', { type: 'keyUp', key });
            }
            assert.equal(await evaluate("Duet.getState().handoff"), true);
            assert.equal(await evaluate("Duet.getState().turn"), 'w');
            await evaluate("document.getElementById('pass-overlay-btn').click()");
            // Reset so the advanced e4 pawn cannot independently see d7.
            await evaluate("Duet.reset();document.getElementById('pass-overlay-btn').click()");
            // A synthetic visibility fixture isolates last-known enemy data from the live board.
            const stale = await evaluate("(() => {GameState.board[4][3]={type:'r',color:'w',hp:28,maxHp:28};GameState.board[1][3]={type:'q',color:'b',hp:40,maxHp:40};refreshFogState();if(fogStateFor('w',1,3)!=='visible')throw Error('fixture not visible');GameState.board[4][3]=null;GameState.board[1][3]={type:'b',color:'b',hp:20,maxHp:20};refreshFogState();selectedSquare='e2';renderVisualBoard(createSnapshot());const s=document.querySelector('#visual-board [data-square=d7]');return {knowledge:Duet.query('d7').knowledge, type:Duet.query('d7').piece?.type, text:s.querySelector('.piece-token')?.innerText, hp:!!s.querySelector('.hp-badge'), vision:!!s.querySelector('.fog-vision-marker')};})()");
            assert.deepEqual(stale, { knowledge: 'stale', type: 'q', text: '♕', hp: false, vision: false });
            await evaluate("document.getElementById('fog-mode-toggle').click()");
            const classic = await evaluate("({count:document.querySelectorAll('#visual-board .sq').length, controls:document.getElementById('fog-view-controls').hidden, tilt:getComputedStyle(document.getElementById('visual-board')).transform, markers:document.querySelectorAll('#visual-board .fog-level-marker,#visual-board .fog-vision-marker').length})");
            assert.deepEqual(classic, { count: 64, controls: true, tilt: 'none', markers: 0 });
        }
    } finally {
        if (ws) ws.close();
        const exited = chrome.exitCode !== null ? Promise.resolve() : once(chrome, 'exit');
        chrome.kill();
        await Promise.race([exited, sleep(2000)]);
        server.closeAllConnections();
        await new Promise(resolve => server.close(resolve));
        // Chromium child processes may finish writing after the parent exits.
        await fs.promises.rm(profile, { recursive: true, force: true, maxRetries: 15, retryDelay: 200 });
    }
});
