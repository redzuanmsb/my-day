// Shared by every book. Each book's story.js supplies STORY (the words) and BOOK (its folders and pictures);
// timings.js supplies TIMES (when each word is spoken in each recording).
const $ = id => document.getElementById(id);
const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
// Each name needs its own recordings: see tools/voice.py. A missing recording falls back to the device's voice.
const LOOKS = {
  Ali: {skin:'#c98e62', shirt:'#e8663d', hair:'<path d="M104 134q2-48 48-44t44 42q-26-4-44-22-14 20-48 24z" fill="#2b1d16"/>'},
  Sara: {skin:'#c98e62', shirt:'#2a9d8f', back:'<path d="M98 142q0-58 52-58t52 58v44q-52 16-104 0z" fill="#3a2318"/>',
    hair:'<path d="M104 134q2-48 46-46t46 46q-30-6-46-26-16 20-46 26z" fill="#3a2318"/><path d="M174 98l-14-10v20zM174 98l14-10v20z" fill="#ff5d8f"/><circle cx="174" cy="98" r="5" fill="#d6455c"/>'},
};

// Saved in this browser only. Private windows can refuse storage, so failing is fine.
const store = {
  get(key){ try { return JSON.parse(localStorage.getItem(`myday:${key}`)); } catch { return null; } },
  set(key, value){ try { localStorage.setItem(`myday:${key}`, JSON.stringify(value)); } catch {} },
};
const savedName = () => { const n = store.get('name'); return Object.hasOwn(LOOKS, n) ? n : 'Ali'; };
// keys = the choices so far, such as "wake-morning".
const fresh = () => ({scene:'wake', keys:[], chosen:null, name:savedName()});
let state = fresh(), rec = null, misses = 0, askedWhole = false;

const fill = text => text.replaceAll('{name}', state.name);
// Split "wake-morning" into its scene and option ("wake" alone has no option).
function parse(key){
  const [id, word] = key.split('-'), s = Object.hasOwn(STORY, id) ? STORY[id] : null;
  return {id, word, s, opt: s?.options.find(o => o.word === word)};
}
const heardAs = o => [o.word, ...(o.also || [])];
const emo = (icon, x, y, size, cls = '', delay = 0) =>
  `<g class="${cls}" style="animation-delay:${delay}s"><text x="${x}" y="${y}" font-size="${size}" text-anchor="middle">${icon}</text></g>`;

// ---- Words. Each one is numbered in the order the voice says it, so it can light up.
const split = text => fill(text).split(/\s+/).filter(Boolean);
const tail = s => s.after === '.' ? [] : split(s.after);
// What a recording says. tools/voice.py builds the same list.
function spoken(key){
  const {s, opt} = parse(key);
  if(!opt) return [...split(s.before), ...tail(s), s.options[0].word, 'or', s.options[1].word];
  return [...split(s.before), opt.word + (s.after === '.' ? '.' : ''), ...tail(s), ...split(opt.react)];
}
const spans = (words, from) => words.map((w, i) => `<span data-w="${from + i}">${w}</span>`).join(' ');
function sentenceHTML(s, word, wrap){
  const a = split(s.before), b = tail(s), n = a.length;
  const blank = word ? `<span data-w="${n}">${word}</span>` : '&nbsp;';
  return `${spans(a, 0)} <span style="white-space:nowrap">${wrap(blank)}${s.after === '.' ? '.' : ''}</span> ${spans(b, n + (word ? 1 : 0))}`;
}
const reactHTML = key => { const {opt} = parse(key), r = split(opt.react); return spans(r, spoken(key).length - r.length); };
let scope = document; // where the words being read are
function light(n){
  document.querySelectorAll('[data-w].now').forEach(e => e.classList.remove('now'));
  if(n >= 0) scope.querySelector(`[data-w="${n}"]`)?.classList.add('now');
}

// ---- Pictures
function backdrop(place, evening){
  const sky = evening ? '#3b3470' : '#9bdcff', grass = evening ? '#4f7a5b' : '#8fd17a';
  const stars = [[60,40],[140,70],[250,30],[200,55],[375,120],[30,100]].map(([x,y],i) => `<circle class="star" style="animation-delay:${i*.25}s" cx="${x}" cy="${y}" r="4" fill="#fff"/>`).join('');
  const orb = evening ? `<path d="M335 28a28 28 0 1 0 22 44 25 25 0 0 1-22-44z" fill="#fdf3c0"/>${stars}`
    : `<g class="sun"><circle cx="330" cy="55" r="38" fill="none" stroke="#ffd23f" stroke-width="8" stroke-dasharray="6 14"/><circle cx="330" cy="55" r="27" fill="#ffd23f"/></g>`;
  const cloud = (x,y) => `<g class="cloud" fill="#fff" opacity="${evening ? .2 : .9}"><ellipse cx="${x}" cy="${y}" rx="34" ry="13"/><ellipse cx="${x+6}" cy="${y-9}" rx="18" ry="13"/></g>`;
  const fill = c => `<rect width="400" height="240" fill="${c}"/>`;
  const floor = c => `<rect y="190" width="400" height="50" fill="${c}"/>`;
  const window_ = `<g transform="translate(270 25)"><rect width="100" height="85" rx="8" fill="${sky}" stroke="#fff" stroke-width="6"/>${emo(evening ? '🌙' : '🌞', 50, 55, 40)}</g>`;
  if(place === 'bedroom') return fill('#ffd9e6') + window_ + floor('#c99a6b') + '<rect x="20" y="170" width="150" height="50" rx="14" fill="#7b5cd6"/>';
  if(place === 'home') return fill('#ffe2c2') + window_ + floor('#b98455') + '<rect x="15" y="160" width="100" height="55" rx="16" fill="#2a9d8f"/>';
  if(place === 'class') return fill('#e4f0d8') + floor('#c99a6b') + '<rect x="90" y="20" width="220" height="80" rx="8" fill="#2f5d46" stroke="#a9774a" stroke-width="8"/><text x="200" y="70" font-size="32" fill="#fff" text-anchor="middle">ABC 123</text>';
  if(place === 'kitchen') return fill('#fff0b8') + window_ + floor('#d98e5f') + emo('🍳', 45, 70, 40, 'party');
  if(place === 'bathroom') return fill('#c9f1ee') + window_ + floor('#8fc9c6') +
    [[30,60],[70,120],[240,150],[200,40],[360,160]].map(([x,y],i) => `<circle class="bubble" style="animation-delay:${i*.4}s" cx="${x}" cy="${y}" r="${8+i*2}" fill="#fff" opacity=".7"/>`).join('');
  if(place === 'jungle') return fill('#bfeaa0') + floor('#3f8f4a') + ['🌴','🌴','🌿','🌴'].map((t,i) => emo(t, [30,370,80,250][i], 195, i === 2 ? 50 : 100, 'sway', i*.3)).join('') + emo('🐒', 320, 70, 55, 'wiggle') + emo('🦜', 70, 60, 40, 'fly');
  if(place === 'moon') return fill('#14122e') + stars + emo('🌍', 60, 80, 60, 'spin') + '<ellipse cx="200" cy="250" rx="300" ry="70" fill="#b9bccb"/><circle cx="90" cy="215" r="14" fill="#9a9db0"/><circle cx="310" cy="222" r="20" fill="#9a9db0"/>';
  if(place === 'party') return fill('#4a2a7a') + ['#ff5d8f','#ffd23f','#4fd1c5','#8fd17a'].map((c,i) => `<circle class="disco" style="animation-delay:${i*.3}s" cx="${50+i*100}" cy="60" r="55" fill="${c}"/>`).join('') + floor('#2b2440') + emo('🎈', 35, 120, 45, 'sway') + emo('🎈', 365, 130, 45, 'sway', 1) + emo('🎵', 90, 90, 30, 'party', .5);
  return fill(sky) + orb + cloud(45,55) + cloud(190,30) + floor(grass) + '<rect y="215" width="400" height="12" fill="#8b8794"/>' + emo('🌳', 30, 200, 70) + emo('🏠', 370, 200, 70);
}

// Mum or a friend, standing beside Ali.
function person(who, mood){
  const mum = who === 'mum', skin = mum ? '#c98e62' : '#8d5a3b', y = mum ? 0 : 18;
  const hair = mum ? '<circle cx="300" cy="78" r="18" fill="#2b1d16"/><path d="M258 130q-4-50 42-50t42 50q-20-30-42-30t-42 30z" fill="#2b1d16"/>'
    : '<path d="M260 118q4-42 40-42t40 42q-40-24-80 0z" fill="#17120f"/>';
  const mouth = mood === 'happy' ? 'M284 144q16 18 32 0' : mood ? 'M284 154q16-16 32 0' : 'M288 148h24';
  const brows = mood === 'upset' ? '<path d="M278 106l18 8M322 106l-18 8" stroke="#2b2440" stroke-width="4"/>' : '';
  return `<g transform="translate(0 ${y})"><g class="${mood === 'upset' ? 'cross-person' : 'hero'}">
    <path d="M258 240q0-76 42-76t42 76z" fill="${mum ? '#7b5cd6' : '#f2a900'}"/><circle cx="300" cy="125" r="42" fill="${skin}"/>${hair}${brows}
    <circle cx="287" cy="124" r="5" fill="#2b2440"/><circle cx="313" cy="124" r="5" fill="#2b2440"/>
    <path d="${mouth}" fill="none" stroke="#2b2440" stroke-width="4" stroke-linecap="round"/>
    ${mood === 'sad' ? '<path d="M284 134q-8 12 0 14t0-14z" fill="#4aa8ff"/>' : ''}</g></g>`;
}

const head = (look, eyes, mouth) => `<circle cx="150" cy="140" r="46" fill="${look.skin}"/>${look.hair}${eyes}<g class="mouth">${mouth}</g>`;
const EYES = '<circle class="eye" cx="136" cy="137" r="5" fill="#2b2440"/><circle class="eye" cx="164" cy="137" r="5" fill="#2b2440"/>';
const curve = d => `<path d="${d}" fill="none" stroke="#2b2440" stroke-width="4" stroke-linecap="round"/>`;
const SMILE = curve('M136 156q14 14 28 0');

function art(){
  const recap = state.scene === 'recap';
  const {id, word, s, opt} = parse(recap ? state.keys.at(-1) : state.chosen ? `${state.scene}-${state.chosen}` : state.scene);
  const evening = (state.keys[0] || `wake-${state.chosen}`) === 'wake-evening';
  const look = LOOKS[state.name];
  // The book decides what is happening in this scene.
  const d = {place:s.place, evening, asleep:id === 'wake' && !word, sad:false, act:'idle', who:null, mood:null, front:'', worn:'', dx:0, lift:0, grin:false,
    ...BOOK.draw({id, word, s, opt, recap, evening})};
  const eyes = d.asleep ? '<path d="M128 138h16M156 138h16" stroke="#2b2440" stroke-width="4"/>' : EYES;
  const mouth = d.asleep ? '<circle cx="150" cy="160" r="5" fill="#2b2440"/>'
    : d.sad ? curve('M136 166q14-14 28 0') : d.grin ? '<path d="M134 154q16 24 32 0z" fill="#2b2440"/>' : SMILE;
  const limb = (cls, x, y, x2, y2, color) => `<g class="limb ${cls}" style="transform-origin:${x}px ${y}px"><path d="M${x} ${y}L${x2} ${y2}" stroke="${color}" stroke-width="15" stroke-linecap="round"/></g>`;
  $('art').innerHTML = `<svg viewBox="0 0 400 240" role="img" aria-label="${state.name}${d.who ? ' with ' + (d.who === 'mum' ? 'Mum' : 'a friend') : ''}">
    ${backdrop(d.place, d.evening)}${d.who ? person(d.who, d.mood) : ''}
    <g transform="translate(${d.dx} ${d.lift})"><g class="act-${d.asleep ? 'rest' : d.act}"><g class="trick">
    <g transform="translate(22 -6) scale(.85)" style="transform-box:view-box;transform-origin:0 0">
    ${look.back || ''}${limb('leg left', 133, 226, 126, 262, '#3b5bdb')}${limb('leg right', 167, 226, 174, 262, '#3b5bdb')}
    ${limb('arm left', 118, 198, 80, 225, look.skin)}${limb('arm right', 182, 198, 220, 225, look.skin)}
    <path d="M108 232q0-52 42-52t42 52z" fill="${look.shirt}"/>
    ${head(look, eyes, mouth)}${d.worn}</g></g></g></g>${d.front}
  </svg>`;
}

// Tap the picture to make the character do a random trick.
$('art').onclick = () => {
  const g = $('art').querySelector('.trick');
  if(!g) return;
  g.getAnimations().forEach(a => a.cancel());
  const tricks = [
    ['rotate(0deg)', 'rotate(360deg)'],
    ['translateY(0)', 'translateY(-70px)', 'translateY(0)'],
    ['scale(1)', 'scale(1.35,.65)', 'scale(.8,1.25)', 'scale(1)'],
    ['translateX(0)', 'translateX(-90px)', 'translateX(90px)', 'translateX(0)'],
  ];
  if(!calm())
    g.animate(tricks[Math.random() * tricks.length | 0].map(transform => ({transform})), {duration:800});
};

// ---- Voice
const player = new Audio();
const PACE = 0.82; // lower is slower; pitch stays the same
player.defaultPlaybackRate = PACE;
let unlocked = false;
let after = null; // what to do when the current line finishes
let times = null; // when each word of the current recording starts, in seconds
const talking = on => $('art').classList.toggle('talking', on);
function follow(){
  if(player.paused || !times) return;
  light(times.findLastIndex(t => t <= player.currentTime + .04));
  requestAnimationFrame(follow);
}
player.onplaying = () => { talking(true); follow(); };
player.onpause = () => talking(false);
function finished(){ talking(false); light(-1); const next = after; after = null; next?.(); }
player.onended = finished;
function hush(){ after = times = null; markLine(-1); light(-1); window.speechSynthesis?.cancel(); player.pause(); talking(false); }
function clipName(key){
  const {s, opt} = parse(key);
  return (s.before + s.after + (opt ? opt.react : '')).includes('{name}') ? `${state.name.toLowerCase()}/${key}` : key;
}
const clipPath = key => `${BOOK.audio}/${clipName(key)}.mp3`;
function playFile(src, words, timing, done){
  window.speechSynthesis?.cancel();
  after = done; times = timing; unlocked = true; light(-1);
  player.muted = false; player.src = src; player.playbackRate = PACE;
  player.play().catch(e => { talking(false); if(e.name === 'NotSupportedError') deviceVoice(words, done); });
}
function play(key, done = null, where = document){ scope = where; playFile(clipPath(key), spoken(key), TIMES[clipName(key)] || null, done); }
// Stand-in for a line that has no recording yet.
function deviceVoice(words, done){
  if(!window.speechSynthesis) return;
  const u = new SpeechSynthesisUtterance(words.join(' '));
  u.lang = 'en-US'; u.rate = .65;
  u.onboundary = e => { if(after === done && e.name !== 'sentence') light(words.join(' ').slice(0, e.charIndex + 1).split(' ').length - 1); };
  u.onend = () => { if(after === done) finished(); };
  speechSynthesis.speak(u);
}
// Phones only allow later playback if the player was first started by a tap.
function unlock(){ if(unlocked) return; unlocked = true; player.src = clipPath('wake'); player.muted = true; player.play().then(() => { if(player.muted) player.pause(); player.muted = false; }).catch(() => player.muted = false); }

// Spoken help, so a child who cannot read the message still gets it.
const HINTS = {
  retry: 'Good try! Listen, then you try again.',
  quiet: 'I did not hear you. Listen, then you try again.',
  either: 'Nice trying! Try once more, or tap your word.',
  whole: 'Great word! Now read the whole sentence.',
  tap: 'Tap your word.',
};
function hint(id, heard = '', done = null){
  $('say').textContent = heard + HINTS[id];
  scope = $('hints'); // nothing to light up
  playFile(`${BOOK.hints}/${id}.mp3`, HINTS[id].split(' '), null, done);
}

// Highlight one line of the recap (-1 for none).
function markLine(n){
  document.querySelectorAll('#sentence li').forEach((li, i) => {
    li.classList.toggle('now', i === n);
    if(i === n) li.scrollIntoView({block:'center', behavior:calm() ? 'auto' : 'smooth'});
  });
}
// Read the child's own story, one recorded line after another.
function readStory(i = 0){
  if(i === 0) hush();
  if(i >= state.keys.length){ markLine(-1); window.scrollTo({top:0, behavior:calm() ? 'auto' : 'smooth'}); return; }
  markLine(i);
  play(state.keys[i], () => readStory(i + 1), document.querySelectorAll('#sentence li')[i]);
}

function confetti(){
  if(calm()) return;
  for(let i = 0; i < 28; i++){
    const s = document.createElement('span');
    s.className = 'bit'; s.textContent = ['⭐','🎉','✨','💜','🌟'][i % 5];
    s.style.left = Math.random() * 100 + 'vw'; s.style.animationDelay = Math.random() * .5 + 's';
    s.onanimationend = () => s.remove();
    document.body.append(s);
  }
}

// Which scenes this browser has seen, to invite another go.
function foundText(){
  const all = Object.keys(STORY), before = store.get(`seen:${BOOK.id}`);
  const seen = new Set((Array.isArray(before) ? before : []).concat(state.keys.map(k => parse(k).id)).filter(id => all.includes(id)));
  store.set(`seen:${BOOK.id}`, [...seen]);
  return seen.size === all.length ? `🏆 You found all ${all.length} scenes!` : `🔎 You found ${seen.size} of ${all.length} scenes. Pick new words to find more!`;
}

function renderWho(show){
  $('who').hidden = !show;
  if(!show) return;
  $('who').innerHTML = Object.entries(LOOKS).map(([name, look]) =>
    `<button data-name="${name}" aria-pressed="${name === state.name}"><svg viewBox="92 80 116 116" aria-hidden="true"><rect x="92" y="80" width="116" height="116" fill="#ffd9e6"/>${look.back || ''}${head(look, EYES, SMILE)}</svg>${name}</button>`).join('');
}
$('who').onclick = e => {
  const name = e.target.closest('button')?.dataset.name;
  if(!name) return;
  store.set('name', name); state.name = name; render();
  $('who').querySelector(`[data-name="${name}"]`).focus();
};

function render(){
  stopListening();
  hush();
  store.set(`story:${BOOK.id}`, state);
  misses = 0; askedWhole = false;
  const recap = state.scene === 'recap', s = STORY[state.scene];
  $('stars').textContent = '⭐'.repeat(state.keys.length + (state.chosen ? 1 : 0));
  $('choices').innerHTML = ''; $('choices').classList.remove('nudge');
  $('controls').hidden = recap || !!state.chosen;
  $('next').hidden = !recap && !state.chosen;
  $('next').textContent = recap ? 'Play again ↺' : 'Next ➜';
  $('story').hidden = !recap;
  $('again').hidden = recap || !state.chosen;
  $('restart').hidden = recap || !state.keys.length;
  $('found').hidden = !recap;
  $('say').textContent = '';
  // At the end the buttons go above the story, where they can be seen without scrolling.
  if(recap) $('sentence').before($('say'), $('found'), $('actions')); else $('choices').after($('controls'), $('who'), $('say'), $('actions'));
  renderWho(state.scene === 'wake' && !state.chosen);
  art();
  if(recap){
    $('found').textContent = foundText();
    $('say').textContent = fill(parse(state.keys.at(-1)).opt.react);
    $('sentence').innerHTML = `<ol>${state.keys.map(k => { const {s, word} = parse(k); return `<li>${sentenceHTML(s, word, w => `<b>${w}</b>`)}<span class="react">${reactHTML(k)}</span></li>`; }).join('')}</ol>`;
    return;
  }
  $('sentence').innerHTML = sentenceHTML(s, state.chosen, w => `<span class="blank">${w}</span>`);
  if(state.chosen){ $('say').innerHTML = reactHTML(`${state.scene}-${state.chosen}`); return; }
  const first = split(s.before).length + tail(s).length;
  s.options.forEach((o, i) => {
    const b = document.createElement('button');
    b.className = 'choice'; b.textContent = `${o.icon} ${o.word}`; b.dataset.w = first + i * 2;
    b.onclick = () => choose(o.word);
    $('choices').append(b);
  });
  if(!Rec) unavailable('This browser cannot listen. Read aloud, then tap your word.');
}

function choose(word){
  state.chosen = word; render(); confetti();
  $('next').focus();
  play(`${state.scene}-${word}`);
}

function unavailable(msg){ $('mic').hidden = true; $('choices').classList.add('nudge'); $('say').textContent = msg; }

// After a miss, say something kind and read the sentence again so the child can copy it.
function missed(heard, quiet){
  misses++;
  if(misses >= 2) $('choices').classList.add('nudge');
  const scene = state.scene;
  hint(misses >= 2 ? 'either' : quiet ? 'quiet' : 'retry', heard, () => play(scene));
}

function handle(alternatives){
  const s = STORY[state.scene];
  const words = alternatives.map(a => a.toLowerCase().match(/[a-z]+/g) || []);
  let hit = [], said = words[0] || [];
  for(const w of words){
    hit = s.options.filter(o => heardAs(o).some(h => w.includes(h)));
    if(hit.length){ said = w; break; }
  }
  const heard = alternatives[0] ? `I heard "${alternatives[0]}". ` : '';
  if(hit.length !== 1) missed(heard, !heard);
  else if(said.length < 3 && !askedWhole){ askedWhole = true; hint('whole', heard); }
  else choose(hit[0].word);
}

function stopListening(){
  if(rec){ rec.onresult = rec.onerror = rec.onend = null; rec.abort(); rec = null; }
  $('mic').classList.remove('on'); $('mic').textContent = '🎤 Say it';
}

$('mic').onclick = () => {
  if(rec){ rec.stop(); return; }
  unlock(); hush();
  rec = new Rec();
  rec.lang = 'en-US'; rec.maxAlternatives = 5;
  let got = false;
  rec.onresult = e => { got = true; const r = [...e.results[0]].map(a => a.transcript); stopListening(); handle(r); };
  rec.onerror = e => {
    got = true; stopListening();
    if(['not-allowed','audio-capture','service-not-allowed','language-not-supported'].includes(e.error))
      unavailable('The microphone is not available. Read aloud, then tap your word. If you just allowed it, reload.');
    else if(e.error === 'network'){ $('choices').classList.add('nudge'); hint('tap', "I can't listen right now. "); }
    else handle([]);
  };
  rec.onend = () => { stopListening(); if(!got) handle([]); };
  $('mic').classList.add('on'); $('mic').textContent = '👂 Listening…';
  $('say').textContent = '';
  try { rec.start(); } catch { stopListening(); unavailable('Could not start the microphone. Tap your word.'); }
};

$('hear').onclick = () => { stopListening(); play(state.scene); };
$('story').onclick = () => readStory();
$('again').onclick = () => play(`${state.scene}-${state.chosen}`);

// Show a new scene from the top, and move keyboard and screen-reader users to its sentence.
function turnPage(){ render(); window.scrollTo(0, 0); $('sentence').focus({preventScroll:true}); }
function restart(){ state = fresh(); $('mic').hidden = false; turnPage(); }
$('restart').onclick = restart;
$('next').onclick = () => {
  if(state.scene === 'recap') return restart();
  const key = `${state.scene}-${state.chosen}`;
  state.keys.push(key);
  state.scene = parse(key).opt.next;
  state.chosen = null;
  turnPage();
};

// Only pick up a saved story that still fits the words in story.js.
function valid(s){
  if(!s || !Object.hasOwn(LOOKS, s.name) || !Array.isArray(s.keys)) return false;
  let at = 'wake';
  for(const k of s.keys){ const p = parse(String(k)); if(p.id !== at || !p.opt) return false; at = p.opt.next; }
  return s.scene === at && (!s.chosen || !!parse(`${at}-${s.chosen}`).opt);
}
function start(hot){ const saved = [hot, store.get(`story:${BOOK.id}`)].find(valid); if(saved) state = saved; render(); }
window.claude?.hot?.snapshot(() => state);
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data);
