// Mythology Studio website. Plain JavaScript, no build step.
'use strict';

const app = document.getElementById('app');
const jobBox = document.getElementById('job');
let lastJob = {};        // results of the last finished job, by episode
let watching = null;     // job being polled

// ------------------------------------------------------------------ helpers

function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else if (k === 'html') el.innerHTML = v;
    else if (k in el && typeof v !== 'string') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat()) {
    if (kid === null || kid === undefined || kid === false) continue;
    el.append(kid instanceof Node ? kid : document.createTextNode(String(kid)));
  }
  return el;
}

function toast(text, bad = false) {
  const t = document.getElementById('toast');
  t.textContent = text;
  t.className = 'toast' + (bad ? ' bad' : '');
  t.hidden = false;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => { t.hidden = true; }, bad ? 9000 : 3500);
}

async function api(path, body, raw) {
  const options = body === undefined ? {} : {
    method: 'POST',
    headers: raw ? { 'X-Filename': encodeURIComponent(raw.name) } : { 'Content-Type': 'application/json' },
    body: raw ? raw : JSON.stringify(body),
  };
  const response = await fetch(path, options);
  const data = await response.json().catch(() => ({ error: 'The Studio did not answer. Is its window still open?' }));
  if (!response.ok || data.error) throw new Error(data.error || 'Something went wrong.');
  return data;
}

async function act(fn, done) {
  try {
    const result = await fn();
    if (done) toast(done);
    return result;
  } catch (error) {
    toast(error.message, true);
    return null;
  }
}

async function copy(text, what = 'Prompt') {
  try {
    await navigator.clipboard.writeText(text);
    toast(`${what} copied. Paste it into the chat.`);
  } catch {
    toast('Could not copy. Select the text and press Ctrl+C.', true);
  }
}

function copyBlock(text, label = 'Copy prompt') {
  return h('div', {},
    h('textarea', { class: 'prompt', readOnly: true, rows: 6 }, text),
    h('div', { class: 'row' }, h('button', { class: 'primary', onclick: () => copy(text) }, label)));
}

function openFile(path) {
  act(() => api('/api/open', { path }));
}

function fileList(files) {
  if (!files.length) return h('p', { class: 'muted' }, 'Nothing to attach.');
  return h('ul', {}, files.map(f => h('li', {},
    h('a', { href: '/repo/' + f, target: '_blank' }, f.split('/').pop()), ' ',
    h('button', { onclick: () => openFile(f), title: 'Show this file in File Explorer' }, 'Show in folder'))));
}

function dropZone(text, accept, onFile) {
  const input = h('input', { type: 'file', accept, hidden: true, onchange: () => input.files[0] && onFile(input.files[0]) });
  const zone = h('div', { class: 'drop', onclick: () => input.click() }, text, input);
  zone.addEventListener('dragover', e => { e.preventDefault(); zone.classList.add('over'); });
  zone.addEventListener('dragleave', () => zone.classList.remove('over'));
  zone.addEventListener('drop', e => {
    e.preventDefault();
    zone.classList.remove('over');
    if (e.dataTransfer.files[0]) onFile(e.dataTransfer.files[0]);
  });
  return zone;
}

function picture(src, { guide = false, sheet = false, label = '' } = {}) {
  return h('div', { class: 'frame' + (sheet ? ' sheet' : '') },
    h('a', { href: src, target: '_blank' }, h('img', { src, alt: label || 'picture', loading: 'lazy' })),
    guide && h('div', { class: 'guide' }), guide && h('div', { class: 'side', style: 'left:0' }),
    guide && h('div', { class: 'side', style: 'right:0' }), label && h('span', { class: 'label' }, label));
}

function dot(state) { return h('span', { class: 'dot ' + (state || '') }); }

const fileUrl = (ep, rel) => `/files/${ep.id}/${rel}`;

// ------------------------------------------------------------------ jobs

async function startJob(path, body) {
  const data = await act(() => api(path, body || {}));
  if (data && data.job) watch(data.job);
}

function watch(job) {
  watching = job.id;
  showJob(job);
  poll();
}

async function poll() {
  if (!watching) return;
  const job = await fetch('/api/jobs/' + watching).then(r => r.json()).catch(() => null);
  if (!job || job.status === 'missing') { watching = null; return; }
  showJob(job);
  if (job.status === 'running') { setTimeout(poll, 1000); return; }
  watching = null;
  lastJob[job.episode] = job;
  if (job.status === 'done') toast(job.title + ': finished.');
  else toast(job.title + ': ' + job.error, true);
  route();
}

function showJob(job) {
  jobBox.hidden = false;
  jobBox.className = 'job ' + job.status;
  jobBox.replaceChildren(...[
    h('div', { class: 'row spread' },
      h('strong', {}, job.status === 'running' ? '⏳ ' : job.status === 'done' ? '✅ ' : '⚠️ ', job.title),
      h('span', { class: 'muted' }, `${job.seconds}s`),
      job.status !== 'running' && h('button', { onclick: () => { jobBox.hidden = true; } }, 'Close')),
    h('div', {}, job.status === 'failed' ? h('span', { class: 'error' }, job.error) : job.step),
    job.progress !== null && job.status === 'running' && h('div', { class: 'bar' }, h('div', { style: `width:${job.progress}%` })),
    h('details', {}, h('summary', {}, 'Details'), h('pre', {}, job.log.join('\n')))].filter(Boolean));
}

// ------------------------------------------------------------------ pages

const TABS = [
  ['script', '1. Script', 'script'], ['characters', '2. Characters', 'characters'],
  ['pictures', '3. Pictures', 'pictures'], ['voice', '4. Voice', 'voice'],
  ['video', '5. Draft video', 'draft'], ['final', '6. Final & checks', 'final'], ['save', '7. Save', null],
];

const NEXT = {
  script: 'Write and approve the script.', characters: 'Make a character sheet for each person.',
  pictures: 'Make the picture for every shot.', voice: 'Make the voice recording.',
  draft: 'Make the draft video and watch it.', final: 'Make the final video.', checks: 'Tick the publishing checks.',
};

async function route() {
  const parts = location.hash.replace(/^#\/?/, '').split('/');
  try {
    if (parts[0] === 'ep' && parts[1]) return await episodePage(parts[1], parts[2] || null);
    if (parts[0] === 'stories') return await storiesPage();
    if (parts[0] === 'settings') return await settingsPage();
    if (parts[0] === 'help') return helpPage();
    return await homePage();
  } catch (error) {
    app.replaceChildren(h('div', { class: 'card' }, h('p', { class: 'error' }, error.message),
      h('a', { href: '#/' }, 'Back to episodes')));
  }
}
window.addEventListener('hashchange', route);

async function homePage() {
  const data = await api('/api/episodes');
  if (data.job && !watching) watch(data.job);
  app.replaceChildren(
    h('div', { class: 'row spread' }, h('h1', {}, 'Your videos'),
      h('a', { class: 'button primary', href: '#/stories' }, '+ Start a new video')),
    h('p', { class: 'muted' }, 'Open a video to continue. Each one goes through 7 steps; a green dot means done.'),
    h('div', { class: 'grid' }, data.episodes.slice().reverse().map(ep => ep.legacy
      ? h('div', { class: 'card' }, h('h3', {}, ep.id), h('p', { class: 'muted' }, 'Older test, made before the Studio.'))
      : h('a', { class: 'card', href: `#/ep/${ep.id}`, style: 'text-decoration:none;color:inherit' },
        h('h3', { class: 'hi' }, ep.title), h('p', { class: 'muted' }, ep.id),
        h('div', { class: 'steps' }, TABS.filter(t => t[2]).map(t => h('span', {}, dot(ep.stages[t[2]]), t[1].slice(3))))))));
}

async function episodePage(id, tab) {
  const ep = await api('/api/ep/' + id);
  const firstOpen = TABS.find(t => t[2] && ep.stages[t[2]] !== 'done');
  tab = tab || (firstOpen ? firstOpen[0] : 'save');
  const nextStage = Object.keys(NEXT).find(k => ep.stages[k] !== 'done');
  const pages = { script: scriptTab, characters: charactersTab, pictures: picturesTab, voice: voiceTab,
    video: videoTab, final: finalTab, save: saveTab };
  app.replaceChildren(
    h('a', { href: '#/' }, '← All videos'),
    h('h1', { class: 'hi' }, ep.title || ep.id), h('p', { class: 'muted' }, ep.id),
    h('div', { class: 'card next' }, nextStage ? ['Next: ', h('strong', {}, NEXT[nextStage])] : '🎉 Everything is done. Save to GitHub and back up the video.'),
    h('div', { class: 'tabs' }, TABS.map(([key, label, stage]) => h('a', {
      href: `#/ep/${id}/${key}`, class: key === tab ? 'on' : '' }, stage ? dot(ep.stages[stage]) : '', label))),
    h('div', {}, pages[tab](ep)));
}

// ------------------------------------------------------------------ 1. script

function scriptTab(ep) {
  const lines = ep.script.lines;
  const answer = h('textarea', { rows: 10, placeholder: 'Paste the whole answer from the chat here' });
  const table = lines.length ? h('table', {},
    h('tr', {}, h('th', {}, '#'), h('th', {}, 'Narration'), h('th', {}, 'Picture'), h('th', {}, 'Who')),
    lines.map((l, i) => h('tr', {}, h('td', {}, i + 1), h('td', { class: 'hi' }, l.narration),
      h('td', {}, l.picture), h('td', {}, l.characters.join(', '))))) : null;
  const s = ep.summary;
  return h('div', {},
    ep.script.approved
      ? h('div', { class: 'card' }, h('p', { class: 'ok' }, `✅ Script approved (${ep.script.approved}).`),
        h('p', { class: 'muted' }, 'To change it, paste a new answer below. You will then need to approve it again and remake the voice.'))
      : h('div', { class: 'card' },
        h('h3', {}, 'Step 1: copy this prompt into ChatGPT or Claude'), copyBlock(ep.scriptPrompt)),
    h('div', { class: 'card' },
      h('h3', {}, ep.script.approved ? 'Paste a new script' : 'Step 2: paste the chat\'s answer'), answer,
      h('div', { class: 'row' }, h('button', { class: 'primary', onclick: async () => {
        if (!answer.value.trim()) return toast('Paste the answer first.', true);
        if (ep.script.approved && !confirm('Replace the approved script? The voice will need to be remade.')) return;
        if (await act(() => api(`/api/ep/${ep.id}/script`, { text: answer.value }), 'Script read. Check it below.')) route();
      } }, 'Read the answer'))),
    lines.length > 0 && h('div', { class: 'card' },
      h('h3', {}, 'Check the script'),
      h('p', {}, `${s.lines} lines, ${s.words} words, about ${s.seconds} seconds of voice (aim for 55–85).`),
      s.unknownCharacters.length > 0 && h('p', { class: 'error' }, 'These names have no character description: ' + s.unknownCharacters.join(', ') + '. Ask the chat to fix it.'),
      table,
      ep.script.choices.length > 0 && h('details', {}, h('summary', {}, 'Things the chat invented or chose'),
        h('ul', {}, ep.script.choices.map(c => h('li', {}, c)))),
      !ep.script.approved && h('div', { class: 'row', style: 'margin-top:.8rem' },
        h('span', {}, 'Read every line. Is it correct, respectful and good Hindi?'),
        h('button', { class: 'primary', onclick: async () => {
          if (await act(() => api(`/api/ep/${ep.id}/approve-script`, {}), 'Script approved.')) location.hash = `#/ep/${ep.id}/characters`;
        } }, '✅ Approve the script'))));
}

// ------------------------------------------------------------------ pictures shared

const SHEET_CHECKS = [
  'The face is clearly different from the other characters',
  'Every view shows the same face, dress and colours',
  'It matches the description (age, dress, ornaments, objects)',
  'Respectful; no text or watermark',
];
const SHOT_CHECKS = [
  'Each person matches their sheet: face, skin, hair, forehead mark, dress, ornaments',
  'Right number of people; objects in the right hands',
  'Zoom in: five fingers, natural legs and feet, no extra limbs',
  'Feet and important things are above the yellow line',
  'Nothing important in the red side strips; space above heads',
  'Same place layout as earlier pictures; no text or watermark',
];

function fixHelper() {
  const fault = h('input', { placeholder: 'What is wrong? e.g. his forehead dot is missing', style: 'width:100%' });
  return h('details', {}, h('summary', {}, 'Ask the chat for a fix'),
    h('p', { class: 'muted' }, 'Describe one problem; the Studio writes the message for the same chat.'), fault,
    h('div', { class: 'row' }, h('button', { onclick: () => fault.value.trim()
      ? copy(`Change only ${fault.value.trim().replace(/\.$/, '')}. Keep everything else exactly the same.`, 'Fix message')
      : toast('Describe the problem first.', true) }, 'Copy fix message')));
}

function candidateBlock(ep, kind, target, candidate, checks, sheet) {
  if (!candidate) return null;
  const boxes = checks.map(c => h('input', { type: 'checkbox' }));
  const approve = h('button', { class: 'primary', disabled: true, onclick: async () => {
    if (await act(() => api(`/api/ep/${ep.id}/approve`, { kind, target }), 'Saved as approved.')) route();
  } }, '✅ Approve and save');
  boxes.forEach(b => b.addEventListener('change', () => { approve.disabled = !boxes.every(x => x.checked); }));
  return h('div', { class: 'card' },
    h('h3', {}, 'New picture to check'),
    h('div', { class: 'pics' }, picture(fileUrl(ep, candidate), { guide: !sheet, sheet })),
    h('div', { class: 'checklist' }, checks.map((c, i) => h('label', {}, boxes[i], c))),
    h('div', { class: 'row' }, approve,
      h('button', { onclick: async () => {
        if (await act(() => api(`/api/ep/${ep.id}/discard`, { kind, target }), 'Removed from the list.')) route();
      } }, 'Not good, remove')),
    fixHelper());
}

async function upload(ep, kind, target, file) {
  if (file.size > 150e6) return toast('That file is too large.', true);
  if (await act(() => api(`/api/ep/${ep.id}/upload?kind=${kind}&target=${encodeURIComponent(target)}`, undefined, file), 'Picture added. Check it below.')) route();
}

// ------------------------------------------------------------------ 2. characters

function charactersTab(ep) {
  if (!ep.script.approved) return h('div', { class: 'card' }, 'Approve the script first.');
  if (!ep.characters.length) return h('div', { class: 'card' }, 'This script has no characters. Go to Pictures.');
  return h('div', {},
    h('p', { class: 'muted' }, 'One sheet per character. Start a NEW chat for each, attach one style reference, and paste the prompt.'),
    ep.characters.map(c => h('div', { class: 'card' },
      h('div', { class: 'row spread' }, h('h3', {}, dot(c.sheet ? 'done' : (c.candidate ? 'partial' : '')), c.name),
        c.sheet && h('span', { class: 'badge ok' }, 'Approved ' + c.approved)),
      c.sheet && h('div', { class: 'pics' }, picture(fileUrl(ep, c.sheet), { sheet: true, label: 'approved' })),
      h('details', { open: !c.sheet }, h('summary', {}, c.sheet ? 'Remake this sheet' : 'Make this sheet'),
        h('p', {}, h('strong', {}, '1. Attach ONE of these as a style reference'), ' (pick a different gender if you can):'),
        fileList(ep.styleReferences),
        h('p', {}, h('strong', {}, '2. Paste this prompt')), copyBlock(c.prompt),
        h('p', {}, h('strong', {}, '3. Drop the result here')),
        dropZone('Drag the picture here, or click to choose it', 'image/*', f => upload(ep, 'sheet', c.slug, f))),
      candidateBlock(ep, 'sheet', c.slug, c.candidate, SHEET_CHECKS, true))));
}

// ------------------------------------------------------------------ 3. pictures

function shotCard(ep, shot, title) {
  const kind = title ? 'title' : 'shot';
  const scene = h('textarea', { rows: 3 }, shot.scene || '');
  return h('div', { class: 'card' },
    h('div', { class: 'row spread' },
      h('h3', {}, dot(shot.image ? 'done' : (shot.candidate ? 'partial' : '')), title ? 'Title picture' : `Shot ${shot.id}`),
      shot.image && h('span', { class: 'badge ok' }, 'Approved ' + shot.approved)),
    !title && h('p', { class: 'hi' }, shot.narration),
    shot.image && h('div', { class: 'pics' }, picture(fileUrl(ep, shot.image), { guide: true, label: 'approved' })),
    h('details', { open: !shot.image },
      h('summary', {}, shot.image ? 'Remake this picture' : 'Make this picture'),
      h('p', {}, h('strong', {}, '1. New chat; attach these files')), fileList(shot.attach),
      h('p', {}, h('strong', {}, '2. Paste this prompt')), copyBlock(shot.prompt),
      h('p', {}, h('strong', {}, '3. Drop the result here')),
      dropZone('Drag the picture here, or click to choose it', 'image/*', f => upload(ep, kind, shot.id, f)),
      h('details', {}, h('summary', {}, 'Change what this picture shows'), scene,
        h('button', { onclick: async () => {
          if (await act(() => api(`/api/ep/${ep.id}/shots`, { shots: [{ id: shot.id, scene: scene.value }] }), 'Prompt updated.')) route();
        } }, 'Update the prompt')),
      !title && !shot.words && h('details', {}, h('summary', {}, 'Use two pictures for this line'),
        h('p', { class: 'muted' }, 'For a long line, show two pictures. Choose how many words go with the first.'),
        h('button', { onclick: async () => {
          const n = prompt(`Words in the first picture (1–${shot.narration.split(' ').length - 1}):\n${shot.narration}`);
          if (n && await act(() => api(`/api/ep/${ep.id}/split`, { shot: shot.id, words: Number(n) }), 'Split into two pictures.')) route();
        } }, 'Split this shot'))),
    candidateBlock(ep, kind, shot.id, shot.candidate, SHOT_CHECKS, false));
}

function picturesTab(ep) {
  if (!ep.script.approved) return h('div', { class: 'card' }, 'Approve the script first.');
  const missing = ep.characters.filter(c => !c.sheet).map(c => c.name);
  return h('div', {},
    missing.length > 0 && h('div', { class: 'card' }, h('span', { class: 'error' }, 'Character sheets still missing: ' + missing.join(', ') + '. Make those first.')),
    h('p', { class: 'muted' }, 'Tip: make the first picture of each place first; later pictures of that place attach it automatically.'),
    ep.shots.map(s => shotCard(ep, s, false)),
    ep.titleCard && shotCard(ep, ep.titleCard, true));
}

// ------------------------------------------------------------------ 4. voice

function voiceTab(ep) {
  if (!ep.script.approved) return h('div', { class: 'card' }, 'Approve the script first.');
  const settingsBox = h('div', {});
  const voice = h('select', {});
  const style = h('textarea', { rows: 4 });
  api('/api/settings').then(s => {
    s.voices.forEach(v => voice.append(h('option', { value: v, selected: v === s.voice }, v)));
    style.value = s.style;
    if (!s.hasKey) settingsBox.append(h('p', { class: 'error' }, 'No Gemini API key yet. ', h('a', { href: '#/settings' }, 'Add it in Settings'), ', or drop a recording below.'));
  });
  const job = lastJob[ep.id];
  const lines = ep.script.lines;
  return h('div', {},
    ep.files.voice && h('div', { class: 'card' },
      h('h3', {}, 'Listen'), h('audio', { controls: true, src: fileUrl(ep, 'audio/narration.wav') + '?t=' + Date.now(), style: 'width:100%' }),
      ep.timing ? h('div', {},
        h('p', {}, `${ep.timingSeconds} seconds. `, ep.timing.length === lines.length
          ? h('span', { class: 'ok' }, `All ${lines.length} lines found.`)
          : h('span', { class: 'error' }, `Found ${ep.timing.length} of ${lines.length} lines.`)),
        h('p', { class: 'muted' }, 'Listen carefully to every name: ' + ep.characters.map(c => c.name).join(', ') + '.'),
        h('table', {}, h('tr', {}, h('th', {}, '#'), h('th', {}, 'Line'), h('th', {}, 'Time')),
          ep.timing.map((t, i) => h('tr', {}, h('td', {}, t.shot), h('td', { class: 'hi' }, (lines[t.shot - 1] || {}).narration),
            h('td', {}, `${(t.speechStartMs / 1000).toFixed(1)}–${(t.speechEndMs / 1000).toFixed(1)} s`)))))
        : h('div', {}, h('p', { class: 'error' }, 'Timings not measured yet.'),
          h('button', { onclick: () => startJob(`/api/ep/${ep.id}/timings`) }, 'Measure timings')),
      h('div', { class: 'row' }, h('button', { onclick: () => startJob(`/api/ep/${ep.id}/pronunciation`) }, 'Check pronunciation with Whisper (optional)')),
      job && job.result && job.result.lines && h('details', { open: true }, h('summary', {}, 'Whisper heard these differently (listen to them)'),
        h('ul', { class: 'hi' }, job.result.lines.map(l => h('li', {}, l))))),
    h('div', { class: 'card' },
      h('h3', {}, ep.files.voice ? 'Make the voice again' : 'Make the voice'), settingsBox,
      h('label', {}, 'Voice ', voice), h('label', {}, 'How to read it', style),
      h('button', { class: 'primary', onclick: () => {
        if (ep.files.voice && !confirm('Replace the current voice? The old one is kept in the candidates folder.')) return;
        startJob(`/api/ep/${ep.id}/voice`, { voice: voice.value, style: style.value });
      } }, '🎙️ Make the voice with Google'),
      h('p', { class: 'muted' }, 'Free use: Google may use and review the text and audio. Check the terms before publishing.')),
    h('div', { class: 'card' }, h('h3', {}, 'Or add a recording made elsewhere'),
      h('p', { class: 'muted' }, 'One file with all lines, a clear pause after each line.'),
      dropZone('Drag the WAV or MP3 here, or click to choose it', 'audio/*', async file => {
        if (ep.files.voice && !confirm('Replace the current voice? The old one is kept in the candidates folder.')) return;
        const data = await act(() => api(`/api/ep/${ep.id}/voice-upload`, undefined, file));
        if (data && data.job) watch(data.job);
      })));
}

// ------------------------------------------------------------------ 5. draft video

function videoTab(ep) {
  const changes = {};
  const set = (id, key, value) => { (changes[id] = changes[id] || { id })[key] = value; };
  const o = ep.options;
  const rows = [...ep.shots, ...(ep.titleCard ? [{ ...ep.titleCard, title: true }] : [])].map(s => {
    const camera = h('select', { onchange: e => set(s.id, 'camera', e.target.value) },
      o.cameras.map(c => h('option', { value: c, selected: c === s.camera }, c)));
    const caption = h('select', { onchange: e => set(s.id, 'captionY', Number(e.target.value)) },
      (s.title ? [[700, 'High'], [760, 'Normal'], [860, 'Lower']] : [[1540, 'Higher'], [1620, 'Normal'], [1680, 'Lower']])
        .concat([[s.captionY, `Now (${s.captionY})`]]).map(([v, t]) => h('option', { value: v, selected: v === s.captionY }, t)));
    const fx = o.effects.map(e => h('label', { class: 'inline' },
      h('input', { type: 'checkbox', checked: s.effects.includes(e), onchange: () => set(s.id, 'effects', o.effects.filter((x, i) => fx[i].querySelector('input').checked)) }), e));
    const amb = !s.title && h('select', { onchange: e => set(s.id, 'ambience', e.target.value) },
      h('option', { value: '' }, 'none'), Object.entries(o.ambience).map(([k, t]) => h('option', { value: k, selected: k === s.ambience }, t)));
    const words = s.title ? [] : s.narration.split(' ').map(w => w.replace(/[।,?!.]/g, ''));
    const hi = new Set(s.highlight || []);
    const gold = !s.title && h('div', { class: 'hi' }, words.map(w => h('label', { class: 'inline' },
      h('input', { type: 'checkbox', checked: hi.has(w), onchange: e => { e.target.checked ? hi.add(w) : hi.delete(w); set(s.id, 'highlight', [...hi]); } }), w)));
    const sfx = (s.sfx || []).slice();
    const sfxList = h('div', {});
    const drawSfx = () => sfxList.replaceChildren(...sfx.map((x, i) => h('div', { class: 'row' },
      h('span', { class: 'badge' }, x.name + (x.word ? ` on “${x.word}”` : ' at start')),
      h('button', { onclick: () => { sfx.splice(i, 1); set(s.id, 'sfx', sfx.slice()); drawSfx(); } }, '✕'))));
    drawSfx();
    const pick = h('select', {}, o.sfx.map(n => h('option', { value: n }, n)));
    const at = h('select', {}, h('option', { value: '' }, 'at start'), words.map(w => h('option', { value: w }, 'on ' + w)));
    return h('div', { class: 'card' },
      h('div', { class: 'row', style: 'align-items:flex-start' },
        s.image && picture(fileUrl(ep, s.image), { guide: true }),
        h('div', { style: 'flex:1;min-width:240px' },
          h('h3', {}, s.title ? 'Title card' : `Shot ${s.id}`), !s.title && h('p', { class: 'hi' }, s.narration),
          h('label', {}, 'Camera ', camera), h('label', {}, 'Captions ', caption),
          !s.title && h('div', {}, h('p', {}, 'Gold words:'), gold),
          h('p', {}, 'Effects: ', fx), !s.title && h('label', {}, 'Background sound ', amb),
          h('div', {}, h('p', {}, 'Sound effects:'), sfxList,
            h('div', { class: 'row' }, pick, at, h('button', { onclick: () => {
              sfx.push(at.value ? { name: pick.value, word: at.value } : { name: pick.value });
              set(s.id, 'sfx', sfx.slice()); drawSfx();
            } }, '+ Add'))))));
  });
  const save = () => api(`/api/ep/${ep.id}/shots`, { shots: Object.values(changes) });
  const frames = (lastJob[ep.id] && lastJob[ep.id].result.frames) || ep.frames;
  return h('div', {},
    h('div', { class: 'card' },
      h('div', { class: 'row' },
        h('button', { class: 'primary', onclick: async () => { if (await act(save)) startJob(`/api/ep/${ep.id}/draft`); } }, '🎬 Make the draft video'),
        h('button', { onclick: async () => { if (await act(save, 'Settings saved.')) route(); } }, 'Save settings')),
      h('p', { class: 'muted' }, 'The draft is half size, so it looks blurry; the final will be sharp. Settings below start with good defaults; change only what looks wrong.'),
      ep.files.draft && h('div', { class: 'row', style: 'align-items:flex-start' },
        h('video', { controls: true, src: `/video/${ep.id}-draft.mp4?t=${Date.now()}` }),
        h('div', { style: 'flex:1;min-width:240px' },
          h('p', {}, 'Watch it on your phone too. Check: captions in time with the voice, names, sound volume, nothing cut off.'),
          frames.length ? h('details', {}, h('summary', {}, 'Still frames of every caption'),
            h('div', { class: 'contact' }, frames.map(f => h('a', { href: f, target: '_blank' }, h('img', { src: f, alt: 'caption frames' }))))) : null))),
    rows);
}

// ------------------------------------------------------------------ 6. final

function finalTab(ep) {
  const folder = h('input', { style: 'width:100%' });
  api('/api/settings').then(s => { folder.value = s.backupFolder; });
  return h('div', {},
    h('div', { class: 'card' },
      h('button', { class: 'primary', disabled: !ep.files.draft, onclick: () => startJob(`/api/ep/${ep.id}/final`) }, '🎞️ Make the final video'),
      !ep.files.draft && h('p', { class: 'muted' }, 'Make and watch the draft first.'),
      ep.files.final && h('div', {}, h('video', { controls: true, src: `/video/${ep.id}.mp4?t=${Date.now()}` }),
        h('div', { class: 'row' }, h('button', { onclick: () => openFile(`output/videos/${ep.id}.mp4`) }, 'Show in folder')))),
    h('div', { class: 'card' }, h('h3', {}, 'Before publishing'),
      h('p', { class: 'muted' }, 'Tick each one only when it is really done. The date is saved.'),
      h('div', { class: 'checklist' }, ep.publishChecks.map(c => h('label', {},
        h('input', { type: 'checkbox', checked: !!c.done, onchange: async e => {
          if (await act(() => api(`/api/ep/${ep.id}/check`, { key: c.key, done: e.target.checked }))) route();
        } }), c.label, c.done ? h('span', { class: 'muted' }, ` (${c.done})`) : '')))),
    h('div', { class: 'card' }, h('h3', {}, 'Back up the video'),
      h('p', { class: 'muted' }, 'Videos are not saved on GitHub. Copy them to a folder or a drive you keep safe.'),
      h('label', {}, 'Folder', folder),
      h('button', { disabled: !ep.files.final && !ep.files.draft, onclick: () => startJob(`/api/ep/${ep.id}/backup`, { folder: folder.value }) }, 'Copy the video there')));
}

// ------------------------------------------------------------------ 7. save

function saveTab(ep) {
  const box = h('p', { class: 'muted' }, 'Checking GitHub…');
  api('/api/settings').then(s => box.replaceChildren(s.github
    ? h('span', { class: 'ok' }, `Signed in to GitHub as ${s.github}.`)
    : h('span', { class: 'error' }, 'Not signed in to GitHub. See Settings.')));
  const result = lastJob[ep.id] && lastJob[ep.id].result;
  return h('div', {},
    h('div', { class: 'card' }, h('h3', {}, 'Save this episode on GitHub'), box,
      h('p', {}, 'Saves the script, pictures, voice and settings (not the video). It opens a pull request you can check on GitHub.'),
      h('button', { class: 'primary', onclick: () => confirm('Upload this episode to GitHub? The repository may be public.') && startJob(`/api/ep/${ep.id}/github-save`) }, '☁️ Save to GitHub'),
      result && result.pr && h('p', {}, 'Pull request: ', h('a', { href: result.pr, target: '_blank' }, result.pr))),
    h('div', { class: 'card' }, h('h3', {}, 'Finish: merge into the main version'),
      h('p', { class: 'muted' }, 'Do this when the episode is finished and saved.'),
      h('button', { onclick: () => confirm('Merge this episode into main on GitHub?') && startJob(`/api/ep/${ep.id}/github-merge`) }, 'Merge on GitHub')));
}

// ------------------------------------------------------------------ stories

async function storiesPage() {
  const data = await api('/api/backlog');
  const answer = h('textarea', { rows: 8, placeholder: 'Paste the whole answer from the chat here' });
  const status = { candidate: 'idea', picked: 'in progress', scripted: 'in progress', produced: 'made', published: 'published', rejected: 'rejected' };
  app.replaceChildren(
    h('h1', {}, 'Stories'),
    h('div', { class: 'card' }, h('h3', {}, 'Get new story ideas'),
      h('p', { class: 'muted' }, '1. Copy this prompt into ChatGPT or Claude (one with web search is best).'), copyBlock(data.prompt),
      h('p', { class: 'muted' }, '2. Paste the answer here:'), answer,
      h('button', { class: 'primary', onclick: async () => {
        const r = await act(() => api('/api/backlog/add', { text: answer.value }));
        if (r) { toast(`Added ${r.added.length} stories.`); route(); }
      } }, 'Add these stories')),
    h('h2', {}, `Your list (${data.stories.length})`),
    h('p', { class: 'muted' }, 'Before starting a story, open its sources and tick the ones you checked.'),
    data.stories.slice().reverse().map(s => {
      const slug = h('input', { value: s.slug || '', placeholder: 'short-english-name' });
      return h('div', { class: 'card' },
        h('div', { class: 'row spread' }, h('h3', { class: 'hi' }, s.title), h('span', { class: 'badge' }, status[s.status] || s.status)),
        h('p', { class: 'muted' }, `${s.region} · ${s.kind}`), h('p', {}, s.summary),
        s.uncertain && h('p', { class: 'muted' }, 'Uncertain: ' + s.uncertain),
        h('ul', {}, (s.sources || []).map((src, i) => h('li', {},
          h('label', { class: 'inline' }, h('input', { type: 'checkbox', checked: src.checked, onchange: e =>
            act(() => api('/api/backlog/checked', { story: s.id, index: i, checked: e.target.checked }), 'Saved.') }), 'checked'), ' ',
          h('a', { href: src.url, target: '_blank', rel: 'noopener' }, src.url)))),
        s.status === 'candidate' && h('div', { class: 'row' }, 'Short English name:', slug,
          h('button', { class: 'primary', onclick: async () => {
            const r = await act(() => api('/api/episodes/new', { story: s.id, slug: slug.value }));
            if (r) location.hash = `#/ep/${r.id}/script`;
          } }, 'Start this video')));
    }));
}

// ------------------------------------------------------------------ settings

async function settingsPage() {
  const s = await api('/api/settings');
  const key = h('input', { type: 'password', placeholder: s.hasKey ? 'saved (type a new one to replace it)' : 'paste the key', style: 'width:100%' });
  const model = h('input', { value: s.ttsModel, style: 'width:100%' });
  const voice = h('select', {}, s.voices.map(v => h('option', { value: v, selected: v === s.voice }, v)));
  const style = h('textarea', { rows: 4 }, s.style);
  const name = h('input', { value: s.gitName || '', style: 'width:100%' });
  const email = h('input', { value: s.gitEmail || '', style: 'width:100%' });
  const folder = h('input', { value: s.backupFolder, style: 'width:100%' });
  const save = async extra => {
    const r = await act(() => api('/api/settings', Object.assign({ apiKey: key.value, ttsModel: model.value, voice: voice.value,
      style: style.value, gitName: name.value, gitEmail: email.value, backupFolder: folder.value }, extra || {})), 'Settings saved.');
    if (r) route();
  };
  app.replaceChildren(h('h1', {}, 'Settings'),
    h('div', { class: 'card' }, h('h3', {}, 'Voice (Google Gemini)'),
      h('p', {}, s.hasKey ? h('span', { class: 'ok' }, '✅ API key saved on this PC.') : h('span', { class: 'error' }, 'No API key yet.')),
      h('p', { class: 'muted' }, 'Get a key at aistudio.google.com → "Get API key", signed in with your own Google account. It is stored only in this PC\'s .env file and never uploaded. Usage terms for this use are not yet checked.'),
      h('label', {}, 'API key', key), s.hasKey && h('button', { class: 'danger', onclick: () => confirm('Remove the saved key?') && save({ clearKey: true, apiKey: '' }) }, 'Remove saved key'),
      h('label', {}, 'Voice model', model), h('label', {}, 'Default voice ', voice), h('label', {}, 'Default reading style', style)),
    h('div', { class: 'card' }, h('h3', {}, 'GitHub'),
      h('p', {}, s.github ? h('span', { class: 'ok' }, `Signed in as ${s.github}.`) : h('span', { class: 'error' }, 'Not signed in.')),
      h('p', { class: 'muted' }, 'To sign in or change account: open a terminal, run gh auth logout (if needed) then gh auth login, and follow the steps in the browser.'),
      h('label', {}, 'Your name for saved changes', name), h('label', {}, 'Your email (it can be seen publicly; GitHub offers a private "noreply" address)', email)),
    h('div', { class: 'card' }, h('h3', {}, 'Backups'), h('label', {}, 'Default backup folder', folder),
      h('p', { class: 'muted' }, 'Whisper pronunciation check: ' + (s.whisper ? 'installed' : 'not installed'))),
    h('button', { class: 'primary', onclick: () => save() }, 'Save settings'));
}

function helpPage() {
  app.replaceChildren(h('h1', {}, 'How it works'),
    h('div', { class: 'card' }, h('ol', {},
      h('li', {}, h('strong', {}, 'Stories: '), 'get ideas from the chat, check sources, start one.'),
      h('li', {}, h('strong', {}, 'Script: '), 'copy the prompt to the chat, paste the answer, read it, approve.'),
      h('li', {}, h('strong', {}, 'Characters: '), 'one sheet per person. Copy prompt → ChatGPT → drop the picture → check → approve.'),
      h('li', {}, h('strong', {}, 'Pictures: '), 'the same for every shot. Attach the files listed. Use “Ask for a fix” when something is wrong.'),
      h('li', {}, h('strong', {}, 'Voice: '), 'one click with Google, then listen to every name.'),
      h('li', {}, h('strong', {}, 'Draft video: '), 'one click. Watch it; change camera, captions or sounds if needed.'),
      h('li', {}, h('strong', {}, 'Final & checks: '), 'make the sharp video, tick the publishing checks, back it up.'),
      h('li', {}, h('strong', {}, 'Save: '), 'upload the episode to GitHub.'))),
    h('div', { class: 'card' }, h('h3', {}, 'Rules that always apply'), h('ul', {},
      h('li', {}, 'Every story, script, picture and video needs your approval.'),
      h('li', {}, 'Be respectful; never present invented lines as scripture.'),
      h('li', {}, 'Every picture must match its character sheet.'),
      h('li', {}, 'Do not copy another creator\'s characters, style or branding.'),
      h('li', {}, 'Have 30 finished videos before the first upload.'))),
    h('p', { class: 'muted' }, 'Stuck? Ask your AI assistant to read AGENTS.md and docs/WORKFLOW.md in the project folder.'));
}

route();
