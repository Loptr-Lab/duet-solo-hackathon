const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');

const base = process.env.DUET_TEST_URL || 'http://127.0.0.1:8042/';
const moves = ['a2a3','e7e5','e2e4','h7h5','f1b5','f7f6','f2f3','c7c5','b5a4','b8a6','e1e2','f8d6','c2c4','d8e7','d2d4','f6f5','a4c2','d6c7','a3a4','h8h6','d1f1','c5d4','c1h6','e7e6','c4c5','a6b8','f3f4','e6f7','b2b4','f7f8','f1f2','e8f7','f2d4','f8c5'];

async function playPointerMatch(page) {
    const square = name => page.locator('#visual-board [data-square="' + name + '"]');
    for (const move of moves) {
        await square(move.slice(0, 2)).click();
        await square(move.slice(2)).click();
    }
}

async function playKeyboardMatch(page) {
    const board = page.locator('#board-navigator');
    let cursor = 'e2';
    await board.focus();
    async function seek(square) {
        const files = Math.abs(square.charCodeAt(0) - cursor.charCodeAt(0));
        for (let i = 0; i < files; i++) await page.keyboard.press(square[0] > cursor[0] ? 'ArrowRight' : 'ArrowLeft');
        const ranks = Math.abs(Number(square[1]) - Number(cursor[1]));
        for (let i = 0; i < ranks; i++) await page.keyboard.press(square[1] > cursor[1] ? 'ArrowUp' : 'ArrowDown');
        cursor = square;
    }
    for (const move of moves) {
        await seek(move.slice(0, 2));
        await page.keyboard.press('Enter');
        await seek(move.slice(2));
        await page.keyboard.press('Enter');
    }
}

async function verifyFogPrivacy(page) {
    await page.getByRole('button', { name: 'New game', exact: true }).click();
    await page.locator('#fog-mode-toggle').click();
    assert.equal(await page.evaluate(() => Duet.fogMode.isEnabled()), true);
    await page.locator('#pass-overlay-btn').click();
    const hidden = await page.evaluate(() => ({
        query: Duet.query('d8'),
        snapshot: Duet.getState().board[0][3],
        actual: GameState.board[0][3].type,
    }));
    assert.equal(hidden.query.knowledge, 'unexplored');
    assert.equal(hidden.query.piece, null);
    assert.equal(hidden.snapshot, null);
    assert.equal(hidden.actual, 'rb');

    await page.evaluate(() => Duet.move('e2', 'e4'));
    const handoff = await page.evaluate(() => ({ state: Duet.getState(), square: Duet.query('d8') }));
    assert.equal(handoff.state.handoff, true);
    assert.equal(handoff.square.knowledge, 'handoff');
    assert.equal(handoff.state.board.flat().filter(Boolean).length, 0);
    await page.locator('#pass-overlay-btn').click();
    assert.equal(await page.evaluate(() => Duet.getState().turn), 'b');
}

(async () => {
    const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', args: ['--no-sandbox'] });
    try {
        const page = await browser.newPage({ viewport: { width: 820, height: 1100 } });
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        console.log(new Date().toISOString(), browser.version(), process.platform, base);

        await page.goto(base);
        await page.getByRole('button', { name: 'Play locally · two players' }).click();
        await playPointerMatch(page);
        assert.equal(await page.evaluate(() => Duet.getState().gameOver), true, 'pointer full match');
        await page.getByRole('button', { name: 'New game', exact: true }).click();
        assert.equal(await page.evaluate(() => Duet.getState().turnNumber), 1, 'pointer restart');
        await playKeyboardMatch(page);
        assert.equal(await page.evaluate(() => Duet.getState().gameOver), true, 'keyboard full match');
        await verifyFogPrivacy(page);

        for (const width of [390, 768, 1280]) {
            await page.setViewportSize({ width, height: 900 });
            const dimensions = await page.evaluate(() => ({
                scroll: document.documentElement.scrollWidth,
                client: document.documentElement.clientWidth,
            }));
            assert.ok(dimensions.scroll <= dimensions.client, 'horizontal overflow at ' + width + 'px');
        }
        assert.deepEqual(errors, [], 'browser runtime errors');
        console.log('PASS: pointer and keyboard full local Classic matches; restart; Fog hidden-square query/snapshot/handoff checks; 390/768/1280px layout; no page errors. Automated single-browser evidence only; physical/human acceptance remains pending.');
    } finally {
        await browser.close();
    }
})().catch(error => {
    console.error(error);
    process.exit(1);
});
