'use strict';
(() => {
  const panel = document.getElementById('index-console');
  const fallback = document.getElementById('index-fallback');
  const heading = document.getElementById('index-current');
  const prompt = document.getElementById('index-prompt');
  const choices = document.getElementById('index-choices');
  const links = document.getElementById('index-links');
  const reset = document.getElementById('index-reset');
  const allowed = new Set([...Array.from({length:12}, (_, i) => 'room-' + (i+1)),
    'proposal-shelf','publishing-resources','reading-society','legacy-stewardship','research-library','smith-collection']);
  let data, story;
  function render(label, focus) {
    const lines = [], targets = new Set();
    while (story.canContinue) {
      const line = story.Continue().trim();
      if (line) lines.push(line);
      for (const tag of story.currentTags || []) {
        const id = tag.trim().replace(/^link:/, '');
        if (tag.trim().startsWith('link:') && allowed.has(id)) targets.add(id);
      }
    }
    heading.textContent = label;
    prompt.textContent = lines.join(' ');
    links.replaceChildren();
    for (const id of targets) {
      const node = document.getElementById(id);
      const title = node && node.querySelector('h2,h3');
      if (!title) continue;
      const li = document.createElement('li'), a = document.createElement('a');
      a.href = '#' + id;
      a.textContent = title.textContent;
      li.append(a);
      links.append(li);
    }
    links.hidden = !links.childElementCount;
    choices.replaceChildren();
    for (const choice of story.currentChoices) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = choice.text;
      button.addEventListener('click', () => {
        try {
          story.ChooseChoiceIndex(choice.index);
          const next = choice.text.replace(/^Explore /, '');
          render(next === 'Return to the index' ? "The Librarian's Index" : next, true);
        } catch { panel.hidden = true; fallback.hidden = false; fallback.focus(); }
      });
      choices.append(button);
    }
    choices.classList.toggle('index-overview', targets.size === 0);
    if (focus) heading.focus();
  }
  function start(focus) {
    story = new inkjs.Story(data);
    render("The Librarian's Index", focus);
  }
  if (!panel || !window.inkjs) return;
  fetch('./threshold-index.ink.json', {credentials: 'same-origin'})
    .then(response => { if (!response.ok) throw Error('Index unavailable'); return response.json(); })
    .then(json => {
      data = json;
      start(false);
      reset.addEventListener('click', () => start(true));
      panel.hidden = false;
      fallback.hidden = true;
    }).catch(() => { panel.hidden = true; fallback.hidden = false; });
})();
