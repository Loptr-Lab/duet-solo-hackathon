const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function browserGame() {
  const html = fs.readFileSync(path.join(__dirname, '../public/index.html'), 'utf8');
  const source = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)]
    .map(match => match[1]).find(script => script.includes('const GameState ='));
  const coaching = fs.readFileSync(path.join(__dirname, '../public/pixie-coaching.js'), 'utf8');
  const elements = new Map();
  const timers = [];
  function element() {
    const classes = new Set();
    return { innerText: '', innerHTML: '', value: '', children: [], attributes: {}, dataset: {},
      style: { setProperty() {} }, classList: {
        add(...names) { names.forEach(name => classes.add(name)); },
        remove(...names) { names.forEach(name => classes.delete(name)); },
        toggle(name, force) { if (force === undefined ? !classes.has(name) : force) classes.add(name); else classes.delete(name); return classes.has(name); },
        contains(name) { return classes.has(name); },
      },
      appendChild(child) { this.children.push(child); }, addEventListener() {}, focus() {},
      setAttribute(key, value) { this.attributes[key] = value; },
    };
  }
  const get = id => {
    if (!elements.has(id)) elements.set(id, element());
    return elements.get(id);
  };
  const context = vm.createContext({ window: {},
    document: { getElementById: get, createElement: element, querySelectorAll: () => [] },
    SiteNavigation: { selectPlayPage() {} },
    setTimeout(callback) { timers.push(callback); },
  });
  vm.runInContext(coaching, context);
  vm.runInContext(source, context);
  return { run: code => vm.runInContext(code, context), get, timers };
}

test('local two-player opening waits for Black and accepts the second player move', () => {
  const game = browserGame();
  game.run("enterRealm('local'); submitPlayerIntent({type:'MOVE',from:'e2',to:'e4'})");
  assert.equal(game.run('GameState.turn'), 'b');
  assert.match(game.get('play-mode-status').innerText, /pass the device to Black/);
  assert.equal(game.timers.length, 0, 'no computer reply scheduled');
  game.run("submitPlayerIntent({type:'MOVE',from:'e7',to:'e5'})");
  assert.equal(game.run('GameState.turn'), 'w');
  assert.equal(game.run('GameState.board[3][4].color'), 'b');
});

test('computer choice enables Black, replies, and restores player turn feedback', () => {
  const game = browserGame();
  game.run("enterRealm('computer'); submitPlayerIntent({type:'MOVE',from:'e2',to:'e4'})");
  assert.equal(game.get('ds-ai-toggle').attributes['aria-pressed'], 'true');
  assert.match(game.get('play-mode-status').innerText, /computer is thinking/);
  assert.equal(game.timers.length, 1);
  game.timers.shift()();
  assert.equal(game.run('GameState.turn'), 'w');
  assert.match(game.get('play-mode-status').innerText, /Your turn/);
  game.run("enterRealm('local')");
  assert.equal(game.run("isAIControlled('b')"), false);
  assert.equal(game.get('ds-ai-toggle').attributes['aria-pressed'], 'false');
});

test('PIXIE coaching is opt-in, recognizes only validated openings and honors the three-tip limit', () => {
  const game = browserGame();
  game.run("enterRealm('local')");
  assert.equal(game.run("PixieCoaching.players.w.enabled"), false);
  game.run("submitPlayerIntent({type:'MOVE',from:'e2',to:'e5'})");
  assert.equal(game.run("PixieCoaching.players.w.count"), 0, 'illegal attempts do not count');

  game.run("setPixieCoaching('w', true); submitPlayerIntent({type:'MOVE',from:'e2',to:'e4'})");
  assert.equal(game.run("PixieCoaching.players.w.count"), 1);
  assert.match(game.get('pixie-tip-text').textContent, /central control/i);
  assert.equal(game.run("PixieCoaching.players.b.count"), 0, 'player preferences and counts are separate');
  game.run("setPixieCoaching('b', true); submitPlayerIntent({type:'MOVE',from:'e7',to:'e5'})");
  assert.equal(game.run("PixieCoaching.players.b.count"), 1, 'Black receives a separate locally authored response tip');
  assert.match(game.get('pixie-tip-text').textContent, /contests the center/i);

  game.run("submitPlayerIntent({type:'MOVE',from:'d2',to:'d4'}); submitPlayerIntent({type:'MOVE',from:'d7',to:'d5'}); submitPlayerIntent({type:'MOVE',from:'g1',to:'f3'}); submitPlayerIntent({type:'MOVE',from:'b8',to:'c6'}); submitPlayerIntent({type:'MOVE',from:'c2',to:'c4'})");
  assert.equal(game.run("PixieCoaching.players.w.count"), 3, 'no more than three tips are delivered');
  assert.deepEqual(Array.from(game.run("PixieCoaching.players.w.seen")), ['kings-pawn', 'queens-pawn', 'reti']);
});

test('PIXIE can be stopped from its displayed card and new matches reset independent preferences', () => {
  const game = browserGame();
  game.run("enterRealm('local'); setPixieCoaching('w', true); submitPlayerIntent({type:'MOVE',from:'e2',to:'e4'}); stopPixieCoaching()");
  assert.equal(game.run("PixieCoaching.players.w.enabled"), false);
  assert.equal(game.run("PixieCoaching.players.b.enabled"), false);
  assert.equal(game.get('pixie-tip').hidden, true);
  game.run("setPixieCoaching('b', true); initGame()");
  assert.equal(game.run("PixieCoaching.players.b.enabled"), false);
  assert.equal(game.run("PixieCoaching.players.w.count"), 0);
});

test('Fog playtest checkpoint pauses before legal occupied-square combat and runs the existing rule on choice', () => {
  const game = browserGame();
  game.run("enterRealm('local'); toggleFogMode(); dismissPassOverlay(); PlaytestCheckpoint.enabled = true");
  game.run("GameState.board[4][4] = {type:'r',color:'w',hp:28,maxHp:28}; GameState.board[3][4] = {type:'p',color:'b',hp:10,maxHp:10}; refreshFogState()");
  const before = game.run('GameState.turnNumber');

  game.run("submitPlayerIntent({type:'MOVE',from:'e4',to:'e5'})");
  assert.ok(game.run('PlaytestCheckpoint.pending'), 'legal occupied-square attack pauses for a choice');
  assert.equal(game.get('playtest-checkpoint').hidden, false);
  assert.equal(game.run('GameState.turnNumber'), before, 'the pause happens before turn advancement');
  assert.equal(game.run('GameState.board[3][4].hp'), 10, 'combat has not resolved before player choice');
  assert.match(game.get('playtest-checkpoint-prompt').textContent, /occupied square starts Fog combat/);

  game.run('resolvePlaytestConflict()');
  assert.equal(game.run('GameState.turn'), 'b', 'the existing Fog combat rule runs and advances the turn');
  assert.equal(game.run('GameState.turnNumber'), before + 1);
  assert.equal(game.run('GameState.board[3][4].type'), 'r', 'existing combat damage is applied');
  assert.match(game.run('PlaytestCheckpoint.records[0].result'), /Rook (?:attacks|defeats) Pawn on e5/i, 'the shared note captures the visible combat outcome');
  assert.deepEqual(Array.from(game.run('PlaytestCheckpoint.records')).map(record => ({
    checkpoint: record.checkpoint,
    attemptedMove: record.attemptedMove,
    playerChoice: record.playerChoice,
    accepted: record.accepted,
  })), [{
    checkpoint: 'fog-occupied-square-combat',
    attemptedMove: 'e4e5',
    playerChoice: 'resolve-current-fog-combat',
    accepted: true,
  }]);
  assert.equal(game.get('playtest-export').disabled, false);
});

test('Fog checkpoint is opt-in, offers an alternate move, and validates the selected move normally', () => {
  const game = browserGame();
  game.run("enterRealm('local'); toggleFogMode(); dismissPassOverlay()");
  game.run("GameState.board[4][4] = {type:'r',color:'w',hp:28,maxHp:28}; GameState.board[3][4] = {type:'p',color:'b',hp:10,maxHp:10}; refreshFogState(); submitPlayerIntent({type:'MOVE',from:'e4',to:'e5'})");
  assert.equal(game.run('PlaytestCheckpoint.pending'), null, 'ordinary play does not show test prompts');

  game.run("initGame(); dismissPassOverlay(); PlaytestCheckpoint.enabled = true; GameState.board[4][4] = {type:'r',color:'w',hp:28,maxHp:28}; GameState.board[3][4] = {type:'p',color:'b',hp:10,maxHp:10}; refreshFogState(); submitPlayerIntent({type:'MOVE',from:'e4',to:'e5'})");
  game.get('playtest-choice').value = 'b2b4';
  game.run('runPlaytestChoice()');
  assert.equal(game.run('GameState.turn'), 'b', 'the alternate legal move runs normally');
  assert.equal(game.run('GameState.board[3][4].hp'), 10, 'the original conflict is left unresolved');
  assert.equal(game.run("PlaytestCheckpoint.records[0].playerChoice"), 'b2b4');
  assert.equal(game.run("PlaytestCheckpoint.records[0].accepted"), true);
});

test('Fog checkpoint cancellation leaves game state unchanged and export contains no combat result', () => {
  const game = browserGame();
  game.run("enterRealm('local'); toggleFogMode(); dismissPassOverlay(); PlaytestCheckpoint.enabled = true");
  game.run("GameState.board[4][4] = {type:'r',color:'w',hp:28,maxHp:28}; GameState.board[3][4] = {type:'p',color:'b',hp:10,maxHp:10}; refreshFogState(); submitPlayerIntent({type:'MOVE',from:'e4',to:'e5'})");
  const before = game.run('GameState.turnNumber');
  game.run('dismissPlaytestCheckpoint()');
  assert.equal(game.run('GameState.turnNumber'), before);
  assert.equal(game.run('GameState.board[3][4].hp'), 10);
  const record = game.run('PlaytestCheckpoint.records[0]');
  assert.equal(record.playerChoice, 'cancel-move');
  assert.equal(record.accepted, false);
  assert.equal(record.result, null, 'canceled combat produces no game outcome');
});

test('Fog playtester can save an optional strategy note and restart the same mode without resolving combat', () => {
  const game = browserGame();
  game.run("enterRealm('local'); toggleFogMode(); dismissPassOverlay(); PlaytestCheckpoint.enabled = true");
  game.run("GameState.board[4][4] = {type:'r',color:'w',hp:28,maxHp:28}; GameState.board[3][4] = {type:'p',color:'b',hp:10,maxHp:10}; refreshFogState(); submitPlayerIntent({type:'MOVE',from:'e4',to:'e5'})");
  game.get('playtest-strategy-note').value = 'I was trying to trade pawns and did not expect the attacker to hold position.';

  game.run('savePlaytestNoteAndRestart()');

  assert.equal(game.run('GameState.turnNumber'), 1, 'the game restarts from the initial position');
  assert.equal(game.run('GameState.turn'), 'w');
  assert.equal(game.run('FogMode.enabled'), true, 'Fog Mode remains selected');
  assert.equal(game.run('GameState.board[3][4]'), null, 'the conflict state is not replayed');
  assert.equal(game.run('PlaytestCheckpoint.pending'), null);
  const record = game.run('PlaytestCheckpoint.records.at(-1)');
  assert.equal(record.playerChoice, 'save-note-restart');
  assert.equal(record.strategyNote, 'I was trying to trade pawns and did not expect the attacker to hold position.');
  assert.equal(record.restartedSameMode, true);
  assert.equal(record.result, null, 'restart note does not capture hidden or post-move board state');
  assert.equal(game.get('playtest-checkpoint').hidden, false, 'review export stays available after the restart');
  assert.equal(game.get('playtest-record-actions').hidden, false);
});

test('Fog playtest sharing formats player-reviewed notes without leaking withheld outcomes', () => {
  const game = browserGame();
  const withheld = game.run(`formatPlaytestFeedbackRecord({ mode:'Fog', attemptedMove:'e4d5', playerChoice:'resolve-current-fog-combat', strategyNote:'I expected a trade.', outcomeWithheld:true, result:null, restartedSameMode:false })`);
  assert.match(withheld, /Mode: Fog/);
  assert.match(withheld, /Move: e4d5/);
  assert.match(withheld, /Strategy or surprise: I expected a trade\./);
  assert.match(withheld, /Visible outcome: Omitted/);
  assert.doesNotMatch(withheld, /hidden piece|opponent piece/i);

  const visible = game.run(`formatPlaytestFeedbackRecord({ mode:'Fog', attemptedMove:'e4d5', playerChoice:'resolve-current-fog-combat', strategyNote:'', outcomeWithheld:false, result:'Visible damage result.' })`);
  assert.match(visible, /Visible outcome: Visible damage result\./);
});

test('local Classic resignation cancels safely, records winner and prevents further moves', () => {
  const game = browserGame();
  game.run("enterRealm('local'); window.confirm = () => false");
  assert.equal(game.run('resignLocal()'), false);
  assert.equal(game.run('GameState.gameOver'), false);
  game.run("window.confirm = () => true; submitPlayerIntent({type:'MOVE',from:'e2',to:'e4'})");
  const before = game.run('JSON.stringify(GameState.board)');
  assert.equal(game.run('resignLocal()'), true);
  assert.equal(game.run('GameState.winner'), 'w');
  assert.equal(game.run('GameState.winCondition'), 'resignation');
  game.run("window.Duet.move('e7','e5')");
  assert.equal(game.run('JSON.stringify(GameState.board)'), before);
  assert.equal(game.run('resignLocal()'), false);
  game.run('initGame()');
  assert.equal(game.run('GameState.gameOver'), false);
  assert.equal(game.run('GameState.winCondition'), null);
});
test('Fog resignation cannot occur during handoff and does not reveal enemy pieces', () => {
  const game = browserGame();
  game.run("enterRealm('local'); window.confirm = () => true; toggleFogMode()");
  assert.equal(game.run('resignLocal()'), false);
  game.run('dismissPassOverlay()');
  const before = game.run("JSON.stringify(window.Duet.getState().board)");
  assert.equal(game.run('resignLocal()'), true);
  assert.equal(game.run('GameState.winner'), 'b');
  assert.equal(game.run("JSON.stringify(window.Duet.getState().board)"), before);
});
