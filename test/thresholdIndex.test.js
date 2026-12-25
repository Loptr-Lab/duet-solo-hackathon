'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const { Compiler } = require('inkjs/full'), { Story } = require('inkjs');
const root = path.resolve(__dirname,'..');
const data = new Compiler(fs.readFileSync(path.join(root,'stories/threshold-index.ink'),'utf8')).Compile().ToJson();
const html=fs.readFileSync(path.join(root,'public/weaver/threshold/index.html'),'utf8');
function read(story) {
  let tags=[], line='', count=0;
  while(story.canContinue) {
    assert.ok(++count<30,'no runaway loops');
    line+=story.Continue();
    tags.push(...(story.currentTags||[]));
  }
  return {tags, line};
}
test('Ink library index reaches all rooms and source shelves with a return path',()=>{
  const expected = ['Power and responsibility','Identity and testimony','Science and hidden histories','Art beyond the cards','Writing and publication','Stewardship and legacy'];
  const all = new Set();
  for (let i=0;i<6;i++) {
    const story = new Story(data);
    read(story);
    assert.deepEqual(story.currentChoices.map(c=>c.text),expected);
    story.ChooseChoiceIndex(i);
    const r=read(story);
    assert.ok(r.line.trim().length>20);
    for(const tag of r.tags) {
      assert.match(tag,/^link:/);
      const id=tag.slice(5);
      assert.ok(html.includes('id="'+id+'"'),id);
      all.add(id);
    }
    assert.ok(r.tags.length>=2);
    const next=story.currentChoices[0];
    story.ChooseChoiceIndex(next.index);
    assert.ok(read(story).tags.length>=2);
    const back=story.currentChoices.find(c=>c.text==='Return to the index');
    assert.ok(back);
    story.ChooseChoiceIndex(back.index);
    read(story);
    assert.deepEqual(story.currentChoices.map(c=>c.text),expected);
  }
  for(let i=1;i<=12;i++) assert.ok(all.has('room-'+i));
  for(const id of ['smith-collection','proposal-shelf','publishing-resources','legacy-stewardship','research-library','reading-society']) assert.ok(all.has(id));
});
