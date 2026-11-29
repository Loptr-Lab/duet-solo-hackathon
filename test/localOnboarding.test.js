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
    return { innerText: '', innerHTML: '', value: '', children: [], attributes: {}, dataset: {},
      style: { setProperty() {} }, classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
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
