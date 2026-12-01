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
  const options = body === undefined && !raw ? {} : {
    method: 'POST',
    headers: raw ? { 'X-Filename': encodeURIComponent(raw.name) } : { 'Content-Type': 'application/json' },
    body: raw ? raw : JSON.stringify(body),
  };
  let response;
  try {
    response = await fetch(path, options);
  } catch {
    throw new Error('The Studio did not answer. Is its black window still open? If not, open Mythology Studio again.');
  }
  const data = await response.json().catch(() => ({ error: `The Studio sent an unexpected answer (${response.status}). Press F5 and try again.` }));
  if (!response.ok || data.error) throw new Error((data.error || 'Something went wrong.') + (response.status === 404 ? ` [${options.method || 'GET'} ${path.split('?')[0]}]` : ''));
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

// What each task does, in plain words. "match" is the start of the step message the Studio sends.
const PLANS = {
  'Making the voice': { time: 'about 1 minute', next: 'Listen to the new voice below. Check it is Hindi and every name sounds right.', steps: [
    ['Asking Google', 'Google reads your script aloud'], ['Removing noise', 'Remove noise at the end'],
    ['Checking that the voice speaks Hindi', 'Check it is Hindi'],
    ['Measuring', 'Find where each line starts and ends']] },
  'Adding the recording': { time: 'under a minute', next: 'Listen to the recording below and check the line times.', steps: [
    ['Converting', 'Prepare the recording'], ['Measuring', 'Find where each line starts and ends']] },
  'Measuring timings': { time: 'a few seconds', next: 'Check the line times below.', steps: [['Measuring', 'Find where each line starts and ends']] },
  'Checking pronunciation': { time: 'about 1 minute', next: 'Listen to the words listed below.', steps: [['Listening', 'Whisper listens to the voice']] },
  'Making the draft video': { time: '1–3 minutes', next: 'Watch the draft video below.', steps: [
    ['Measuring', 'Check the voice timings'], ['Making the sound effects', 'Make the sound effects'],
    ['Preparing', 'Put pictures, captions and sounds in order'], ['Making the draft', 'Build the video, frame by frame'],
    ['Making still frames', 'Make still frames for checking']] },
  'Making the final video': { time: '2–5 minutes', next: 'Watch the final video below, then tick the checks.', steps: [
    ['Measuring', 'Check the voice timings'], ['Making the sound effects', 'Make the sound effects'],
    ['Preparing', 'Put pictures, captions and sounds in order'], ['Making the final', 'Build the sharp video, frame by frame']] },
  'Backing up the video': { time: 'a few seconds', next: 'The video is copied.', steps: [['Copying', 'Copy the video']] },
  'Saving to GitHub': { time: 'under a minute', next: 'Saved and merged. Nothing more to do here.', steps: [
    ['Using a new branch', 'Prepare'], ['Saving the episode', 'Save the episode files'],
    ['Uploading', 'Upload to GitHub'], ['Opening a pull request', 'Open a pull request'],
    ['Merging', 'Merge into the main version'], ['Updating', 'Update this PC']] },
  'Merging on GitHub': { time: 'under a minute', next: 'The episode is now in the main version.', steps: [
    ['Merging', 'Merge on GitHub'], ['Updating', 'Update this PC']] },
};

const clock = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

function showJob(job) {
  const plan = PLANS[job.title] || { time: '', next: '', steps: [] };
  const said = job.log.filter(l => l.startsWith('— ')).map(l => l.slice(2));
  const last = said[said.length - 1] || '';
  let current = plan.steps.findIndex(([match]) => last.startsWith(match));
  if (job.status === 'done') current = plan.steps.length;
  const running = job.status === 'running';
  const head = running ? `Working… ${job.title}` : job.status === 'done' ? `Done: ${job.title}` : `Stopped: ${job.title}`;
  jobBox.hidden = false;
  jobBox.className = 'job ' + job.status;
  jobBox.replaceChildren(...[
    h('div', { class: 'job-head' },
      h('span', { class: 'job-icon' }, running ? h('span', { class: 'spin' }) : job.status === 'done' ? '✓' : '!'),
      h('div', { class: 'job-title' }, h('strong', {}, head),
        h('span', { class: 'muted' }, running ? `${clock(job.seconds)} so far${plan.time ? ` · usually ${plan.time}` : ''} · you can keep reading, but don't close the Studio`
          : `took ${clock(job.seconds)}`)),
      !running && h('button', { onclick: () => { jobBox.hidden = true; } }, 'Close')),
    running && h('div', { class: 'bar' + (job.progress === null ? ' busy' : '') },
      h('div', { style: job.progress === null ? '' : `width:${job.progress}%` })),
    running && job.progress !== null && h('p', { class: 'muted small' }, job.step),
    plan.steps.length > 0 && h('ol', { class: 'job-steps' }, plan.steps.map(([, label], i) => {
      const state = i < current ? 'done' : i === current && running ? 'now' : job.status === 'failed' && i === current ? 'bad' : 'todo';
      return h('li', { class: state }, h('span', { class: 'mark' }, state === 'done' ? '✓' : state === 'now' ? '' : state === 'bad' ? '!' : ''), label);
    })),
    job.status === 'failed' && h('div', { class: 'job-msg bad' }, h('strong', {}, 'What happened: '), job.error),
    job.status === 'done' && plan.next && h('div', { class: 'job-msg good' }, h('strong', {}, 'Next: '), plan.next),
    h('details', {}, h('summary', {}, 'Technical details'), h('pre', {}, job.log.join('\n')))].filter(Boolean));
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
  const section = ['stories', 'settings', 'help', 'library'].includes(parts[0]) ? parts[0] : 'home';
  document.querySelectorAll('#nav a').forEach(a => a.classList.toggle('on', a.dataset.nav === section));
  try {
    if (parts[0] === 'ep' && parts[1]) return await episodePage(parts[1], parts[2] || null);
    if (parts[0] === 'stories') return await storiesPage();
    if (parts[0] === 'library') return await libraryPage(parts[1] ? decodeURIComponent(parts[1]) : null);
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
  const stories = await api('/api/backlog').then(d => d.stories).catch(() => []);
  const eps = data.episodes.filter(e => !e.legacy);
  const stageKeys = TABS.filter(t => t[2]).map(t => t[2]);
  const pct = ep => Math.round(100 * stageKeys.filter(k => ep.stages[k] === 'done').length / stageKeys.length);
  const finished = eps.filter(e => e.stages.final === 'done').length;
  const goal = 30;
  const stat = (label, value, meter) => h('div', { class: 'stat' }, h('div', { class: 'label' }, label),
    h('div', { class: 'value' }, value), meter !== undefined && h('div', { class: 'meter' }, h('div', { style: `width:${meter}%` })));
  app.replaceChildren(
    h('div', { class: 'page-head' },
      h('div', {}, h('div', { class: 'eyebrow' }, 'Dashboard'), h('h1', {}, 'Your videos'),
        h('p', { class: 'muted' }, 'Pick up where you left off, or start a new story.')),
      h('a', { class: 'button primary', href: '#/stories' }, '+ New video')),
    h('div', { class: 'stats' },
      stat('Finished videos', finished),
      stat('In progress', eps.length - finished),
      stat('Story ideas waiting', stories.filter(s => s.status === 'candidate').length),
      stat(`Goal before first upload`, `${finished} / ${goal}`, Math.min(100, Math.round(100 * finished / goal)))),
    h('h2', {}, 'Videos'),
    eps.length ? h('div', { class: 'grid' }, eps.slice().reverse().map(ep => h('a', { class: 'card ep-card', href: `#/ep/${ep.id}`, style: 'text-decoration:none;color:inherit' },
      h('div', { class: 'thumb', style: ep.cover ? `background-image:url('${ep.cover}')` : '' }),
      h('div', { class: 'row spread' }, h('span', { class: 'badge' + (pct(ep) === 100 ? ' ok' : '') }, pct(ep) === 100 ? 'Finished' : 'In progress'),
        h('span', { class: 'pct' }, pct(ep) + '%')),
      h('h3', { class: 'hi' }, ep.title),
      h('div', { class: 'mini' }, h('div', { style: `width:${pct(ep)}%` })),
      h('div', { class: 'steps' }, TABS.filter(t => t[2]).map(t => h('span', {}, dot(ep.stages[t[2]]), t[1].slice(3)))))))
      : h('div', { class: 'card empty' }, 'No videos yet. ', h('a', { href: '#/stories' }, 'Start your first one')),
    data.episodes.some(e => e.legacy) && h('p', { class: 'muted', style: 'margin-top:1.5rem' },
      'Older tests made before the Studio: ' + data.episodes.filter(e => e.legacy).map(e => e.id).join(', ')));
}

// ------------------------------------------------------------------ wizard (one task at a time)

let inWizard = false;

function tasks(ep) {
  const list = [{ key: 'script', title: 'Write the script', done: !!ep.script.approved }];
  if (!ep.script.approved) return list.concat([{ key: 'locked', title: 'Pictures, voice and video', done: false }]);
  ep.characters.forEach((c, i) => list.push({ key: 'character', item: c,
    title: `Character ${i + 1} of ${ep.characters.length}: ${c.name}`, done: !!c.sheet }));
  ep.shots.forEach((s, i) => list.push({ key: 'shot', item: s,
    title: `Picture ${i + 1} of ${ep.shots.length + 1}`, done: !!s.image }));
  if (ep.titleCard) list.push({ key: 'title', item: ep.titleCard, title: `Picture ${ep.shots.length + 1} of ${ep.shots.length + 1}: title`, done: !!ep.titleCard.image });
  list.push({ key: 'voice', title: 'Make the voice', done: ep.stages.voice === 'done' });
  list.push({ key: 'draft', title: 'Make and watch the draft video', done: ep.stages.draft === 'done' });
  list.push({ key: 'final', title: 'Final video and checks', done: ep.stages.final === 'done' && ep.stages.checks === 'done' });
  list.push({ key: 'save', title: 'Save on GitHub', done: ep.stages.saved === 'done' });
  return list;
}

function bigStep(n, title, ...body) {
  return h('div', { class: 'bigstep' }, h('div', { class: 'num' }, n), h('div', { class: 'body' }, h('h3', {}, title), ...body));
}

function pictureTask(ep, kind, item, attach, promptText, checks, sheet) {
  if (item.candidate) return candidateBlock(ep, kind, kind === 'sheet' ? item.slug : item.id, item.candidate, checks, sheet);
  const steps = [
    bigStep(1, 'Open a new chat in ChatGPT', h('a', { class: 'button', href: 'https://chatgpt.com/', target: '_blank', rel: 'noopener' }, 'Open ChatGPT')),
    bigStep(2, attach.length ? `Attach ${attach.length === 1 ? 'this picture' : `these ${attach.length} pictures`}` : 'Nothing to attach',
      sheet && h('p', { class: 'muted' }, 'Only for the painting style. ChatGPT will draw a new person.'),
      h('div', { class: 'pics' }, attach.map(f => h('div', {}, picture('/repo/' + f, { sheet: true }),
        h('button', { onclick: () => openFile(f) }, 'Show in folder'))))),
    bigStep(3, 'Copy the prompt and paste it in the chat',
      h('button', { class: 'primary', onclick: () => copy(promptText) }, '📋 Copy prompt'),
      h('details', {}, h('summary', {}, 'See the prompt'), h('textarea', { class: 'prompt', readOnly: true, rows: 8 }, promptText))),
    bigStep(4, 'Save ChatGPT\'s picture and drop it here',
      dropZone('Drag the picture here, or click to choose it', 'image/*', f => upload(ep, kind, kind === 'sheet' ? item.slug : item.id, f)))];
  const approved = item.image || item.sheet;
  if (!approved) return h('div', {}, steps);
  return h('div', {},
    h('p', { class: 'ok' }, '✅ Done. Press "Next step".'),
    picture(fileUrl(ep, approved), { guide: !sheet, sheet }),
    h('details', {}, h('summary', {}, 'Remake it'), steps));
}

function taskBody(ep, task) {
  switch (task.key) {
    case 'script': return scriptTab(ep);
    case 'locked': return h('div', { class: 'card' }, 'Approve the script first.');
    case 'character': return h('div', {}, task.item.description && h('details', {}, h('summary', {}, 'How this person looks'),
      h('p', { class: 'muted' }, task.item.description)),
      pictureTask(ep, 'sheet', task.item, ep.styleReference ? [ep.styleReference] : [], task.item.prompt, SHEET_CHECKS, true));
    case 'shot': case 'title': return h('div', {},
      task.key === 'shot' && h('p', { class: 'hi', style: 'font-size:1.2rem' }, task.item.narration),
      pictureTask(ep, task.key, task.item, task.item.attach, task.item.prompt, SHOT_CHECKS, false));
    case 'voice': return voiceTab(ep);
    case 'draft': return h('div', {},
      bigStep(1, 'Make the draft video', h('button', { class: 'primary', onclick: () => startJob(`/api/ep/${ep.id}/draft`) }, '🎬 Make the draft video'),
        h('p', { class: 'muted' }, 'Takes 1–2 minutes. It is half size, so it looks blurry.')),
      ep.stages.draft === 'partial' && h('p', { class: 'error' }, 'The draft below is out of date: the voice or a picture changed after it was made. Make it again.'),
      ep.files.draft && bigStep(2, 'Watch it', h('video', { controls: true, src: `/video/${ep.id}-draft.mp4?t=${Date.now()}` })),
      ep.files.draft && bigStep(3, 'Something to change?', h('p', { class: 'muted' }, 'Camera, captions, gold words and sounds can be changed shot by shot.'),
        h('a', { class: 'button', href: `#/ep/${ep.id}/video` }, 'Open video settings')));
    case 'final': return finalTab(ep);
    default: return saveTab(ep);
  }
}

async function wizardPage(id, index) {
  inWizard = true;
  const ep = await api('/api/ep/' + id);
  const list = tasks(ep);
  let n = Number.isInteger(index) ? index : list.findIndex(t => !t.done);
  if (n < 0 || n >= list.length) n = list.length - 1;
  // keep this step in the address, so a finished task does not jump to another step
  history.replaceState(null, '', `#/ep/${id}/do/${n}`);
  const task = list[n];
  const done = list.filter(t => t.done).length;
  const go = i => { location.hash = `#/ep/${id}/do/${i}`; };
  app.replaceChildren(...[
    h('div', { class: 'row spread' }, h('a', { href: '#/' }, '← All videos'),
      h('a', { href: `#/ep/${id}/script` }, 'Show all details')),
    h('h1', { class: 'hi' }, ep.title || ep.id),
    h('div', { class: 'progress' }, h('div', { style: `width:${Math.round(100 * done / list.length)}%` })),
    h('p', { class: 'muted' }, `${done} of ${list.length} steps done`),
    h('div', { class: 'card task' },
      h('div', { class: 'row spread' }, h('span', { class: 'badge' }, `Step ${n + 1} of ${list.length}`),
        task.done && h('span', { class: 'badge ok' }, 'Done')),
      h('h2', { style: 'margin-top:.4rem' }, task.title),
      taskBody(ep, task)),
    task.done && list.some(t => !t.done) && h('div', { class: 'card next' },
      h('strong', {}, 'Still to do: '), list.map((t, i) => [t, i]).filter(([t]) => !t.done).map(([t, i]) =>
        h('a', { href: `#/ep/${id}/do/${i}`, style: 'margin-right:1rem' }, `Step ${i + 1}: ${t.title}`))),
    task.done && list.every(t => t.done) && h('div', { class: 'card next' }, '🎉 All steps are done for this video.'),
    h('div', { class: 'row spread' },
      h('button', { disabled: n === 0, onclick: () => go(n - 1) }, '← Back'),
      h('button', { class: task.done ? 'primary' : '', disabled: n === list.length - 1, onclick: () => go(n + 1) },
        task.done ? 'Next step →' : 'Skip for now →')),
    h('details', { class: 'card' }, h('summary', {}, 'All steps'),
      h('ol', {}, list.map((t, i) => h('li', {}, dot(t.done ? 'done' : ''),
        h('a', { href: `#/ep/${id}/do/${i}`, style: i === n ? 'font-weight:700' : '' }, t.title)))))].filter(Boolean));
}

async function episodePage(id, tab) {
  if (!tab || tab === 'do') return wizardPage(id, tab === 'do' ? Number(location.hash.split('/do/')[1]) : null);
  inWizard = false;
  const ep = await api('/api/ep/' + id);
  const firstOpen = TABS.find(t => t[2] && ep.stages[t[2]] !== 'done');
  tab = tab || (firstOpen ? firstOpen[0] : 'save');
  const nextStage = Object.keys(NEXT).find(k => ep.stages[k] !== 'done');
  const pages = { script: scriptTab, characters: charactersTab, pictures: picturesTab, voice: voiceTab,
    video: videoTab, final: finalTab, save: saveTab };
  app.replaceChildren(
    h('div', { class: 'row spread' }, h('a', { href: '#/' }, '← All videos'),
      h('a', { class: 'button primary', href: `#/ep/${id}` }, 'Back to step-by-step')),
    h('h1', { class: 'hi' }, ep.title || ep.id), h('p', { class: 'muted' }, ep.id + ' · all details'),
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
          if (await act(() => api(`/api/ep/${ep.id}/approve-script`, {}), 'Script approved.')) location.hash = inWizard ? `#/ep/${ep.id}/do/1` : `#/ep/${ep.id}/characters`;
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
    if (await act(() => api(`/api/ep/${ep.id}/approve`, { kind, target }), 'Saved. On to the next step.')) {
      if (inWizard) history.replaceState(null, '', `#/ep/${ep.id}`);
      route();
    }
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
    h('p', { class: 'muted' }, 'One sheet per character. Start a NEW chat in ChatGPT for each, attach the style reference shown, and paste the prompt.'),
    ep.characters.map(c => h('div', { class: 'card' },
      h('div', { class: 'row spread' }, h('h3', {}, dot(c.sheet ? 'done' : (c.candidate ? 'partial' : '')), c.name),
        c.sheet && h('span', { class: 'badge ok' }, 'Approved ' + c.approved)),
      c.sheet && h('div', { class: 'pics' }, picture(fileUrl(ep, c.sheet), { sheet: true, label: 'approved' })),
      h('details', { open: !c.sheet }, h('summary', {}, c.sheet ? 'Remake this sheet' : 'Make this sheet'),
        h('p', {}, h('strong', {}, '1. Attach this picture as a style reference')),
        h('p', { class: 'muted' }, 'It is only there so the new sheet has the same painting style and layout. ' +
          'It may be a character from another video; the prompt tells ChatGPT to draw a new person and not copy this one.'),
        ep.styleReference && h('div', { class: 'row' },
          picture('/repo/' + ep.styleReference, { sheet: true, label: 'style only' }),
          h('button', { onclick: () => openFile(ep.styleReference) }, 'Show in folder')),
        h('details', {}, h('summary', {}, 'Use a different style reference'),
          h('p', { class: 'muted' }, 'If the new sheet copies the face or dress of the reference, try one of a different gender.'),
          fileList(ep.styleReferences)),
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
  const saved = ep.stages.saved;
  return h('div', {},
    saved === 'done' && h('div', { class: 'job-msg good' }, '✅ This episode is saved on GitHub. Nothing more to do here. ' +
      'If you change something later, press Save to GitHub again.'),
    saved !== 'done' && h('div', { class: 'job-msg bad' }, 'This episode has changes that are not on GitHub yet ' +
      '(for example, ticked checks). Press Save to GitHub once.'),
    h('div', { class: 'card' }, h('h3', {}, 'Save this episode on GitHub'), box,
      h('p', {}, 'One button does everything: saves the script, pictures, voice and settings (not the video) and merges them into the main version.'),
      h('button', { class: 'primary', disabled: saved === 'done', onclick: () => confirm('Upload this episode to GitHub? The repository may be public.') && startJob(`/api/ep/${ep.id}/github-save`) }, '☁️ Save to GitHub'),
      result && result.pr && h('p', {}, 'Pull request: ', h('a', { href: result.pr, target: '_blank' }, result.pr))));
}

// ------------------------------------------------------------------ video library

let showDrafts = false;

async function libraryPage() {
  const all = (await api('/api/videos')).videos;
  const videos = all.filter(v => v.draft === showDrafts);
  const time = s => (s === null ? '' : clock(s));
  const latest = showDrafts ? null : videos[0];
  const finished = all.filter(v => !v.draft);
  const drafts = all.filter(v => v.draft);
  const tab = (drafted, label, count) => h('a', { href: '#/library', class: showDrafts === drafted ? 'on' : '',
    onclick: e => { e.preventDefault(); showDrafts = drafted; route(); } }, `${label} `, h('span', { class: 'count' }, count));
  const ready = finished.filter(v => v.checks === v.checksTotal).length;
  app.replaceChildren(...[
    h('div', { class: 'page-head' },
      h('div', {}, h('div', { class: 'eyebrow' }, 'Library'), h('h1', {}, 'My videos'),
        h('p', { class: 'muted' }, `${finished.length} finished · ${ready} ready to publish · goal 30 before the first upload`))),
    h('div', { class: 'tabs' }, tab(false, 'Finished', finished.length), tab(true, 'Drafts', drafts.length)),
    showDrafts && videos.length > 0 && h('p', { class: 'muted' }, 'Drafts are half size, made for checking; they look blurry.'),
    !videos.length && h('div', { class: 'card empty' }, showDrafts ? 'No drafts.' : 'No finished videos yet. Finish a video and it appears here.'),
    latest && h('div', { class: 'hero', onclick: () => openPlayer(latest) },
      h('div', { class: 'hero-bg', style: latest.cover ? `background-image:url('${latest.cover}')` : '' }),
      h('div', { class: 'hero-poster', style: latest.cover ? `background-image:url('${latest.cover}')` : '' }, h('span', { class: 'play' }, '▶')),
      h('div', { class: 'hero-text' },
        h('span', { class: 'eyebrow' }, 'Latest video'),
        h('h2', { class: 'hi' }, latest.title),
        h('p', { class: 'meta' }, [time(latest.seconds), latest.made, `${latest.mb} MB`].filter(Boolean).join('  ·  ')),
        videoStatus(latest),
        h('div', { class: 'row', style: 'margin-top:1rem' },
          h('button', { class: 'primary', onclick: e => { e.stopPropagation(); openPlayer(latest); } }, '▶  Watch'),
          h('a', { class: 'button', href: latest.url.split('?')[0], download: latest.file, onclick: e => e.stopPropagation() }, '⬇ Download')))),
    !showDrafts && videos.length > 1 && h('h2', {}, 'All finished videos'),
    (showDrafts ? videos.length > 0 : videos.length > 1) && h('div', { class: 'lib' }, videos.map(v => h('button', { class: 'lib-item', onclick: () => openPlayer(v) },
      h('div', { class: 'lib-thumb', style: v.cover ? `background-image:url('${v.cover}')` : '' },
        h('span', { class: 'play' }, '▶'), v.seconds !== null && h('span', { class: 'dur' }, time(v.seconds)),
        v.draft && h('span', { class: 'tag' }, 'Draft')),
      h('div', { class: 'lib-title hi' }, v.title),
      h('div', { class: 'lib-meta' }, videoStatus(v), h('span', { class: 'muted small' }, v.made.split(',')[0]))))),
  ].filter(Boolean));
}

function videoStatus(v) {
  if (v.draft) return h('span', { class: 'pill' }, 'Draft · half size');
  return v.checks === v.checksTotal ? h('span', { class: 'pill ok' }, '● Ready to publish')
    : h('span', { class: 'pill warn' }, `● ${v.checksTotal - v.checks} checks left`);
}

function openPlayer(v) {
  const close = () => { overlay.remove(); document.removeEventListener('keydown', onKey); };
  const onKey = e => { if (e.key === 'Escape') close(); };
  const overlay = h('div', { class: 'overlay', onclick: e => { if (e.target === overlay) close(); } },
    h('div', { class: 'player-modal' },
      h('video', { controls: true, autoplay: true, playsInline: true, src: v.url }),
      h('div', { class: 'player-info' },
        h('button', { class: 'player-close', onclick: close, title: 'Close (Esc)' }, '✕'),
        h('div', {}, videoStatus(v)),
        h('h2', { class: 'hi' }, v.title),
        h('div', { class: 'player-meta' },
          v.seconds !== null && h('span', {}, clock(v.seconds)), h('span', {}, `${v.mb} MB`), h('span', {}, v.made.split(',')[0])),
        !v.draft && v.checks < v.checksTotal && h('p', { class: 'muted small' },
          `${v.checksTotal - v.checks} publishing checks are not ticked yet. Open it in the Studio to finish them.`),
        h('div', { class: 'player-actions' },
          h('a', { class: 'button primary', href: v.url.split('?')[0], download: v.file }, '⬇  Download video'),
          h('button', { onclick: () => openFile(`output/videos/${v.file}`) }, 'Show in folder'),
          h('a', { class: 'button', href: `#/ep/${v.episode}`, onclick: close }, 'Open in Studio'),
          h('p', { class: 'player-hint' }, 'Press Esc or click outside to close')))));
  document.addEventListener('keydown', onKey);
  document.body.append(overlay);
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
    ...data.stories.slice().reverse().map(s => {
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
