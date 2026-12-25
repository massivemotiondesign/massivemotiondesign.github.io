{
const $ = id => document.getElementById(id), site = window.SITE;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n };
const mmss = s => { s = Math.max(1, Math.round(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') };
const ratio = v => v.w && v.h ? v.w / v.h : 16 / 9;

/* ---------- Alive: bubbles, bursts, squash, eyes ---------- */
const rnd = (a, b) => a + Math.random() * (b - a), root = document.documentElement;
const page = document.body.classList.contains('home') ? 'home' : document.body.classList.contains('workpage') ? 'work' : 'contact';
const TINT = { home: ['#dccfff', '#ffe34d', '#b79cff'], work: ['#6b34ff', '#ffffff', '#ffc93d'], contact: ['#6b34ff', '#ffffff', '#ff9d2e'] };
const dpr = Math.min(2, devicePixelRatio || 1), sprites = {};
const sprite = c => sprites[c] ??= (() => {
  const n = 160, k = el('canvas', { width: n, height: n }), g = k.getContext('2d'), m = n / 2, R = m - 4;
  const body = g.createRadialGradient(m, m, R * .35, m, m, R); body.addColorStop(0, c + '14'); body.addColorStop(.75, c + '4d'); body.addColorStop(1, c + 'e6');
  g.fillStyle = body; g.beginPath(); g.arc(m, m, R, 0, 7); g.fill();
  g.lineCap = 'round'; g.strokeStyle = '#ffffffe6'; g.lineWidth = 9; g.beginPath(); g.arc(m, m, R * .74, 3.5, 4.35); g.stroke();
  g.fillStyle = '#ffffffe6'; g.beginPath(); g.arc(m + Math.cos(4.72) * R * .74, m + Math.sin(4.72) * R * .74, 4.5, 0, 7); g.fill();
  g.strokeStyle = '#ffffff73'; g.lineWidth = 5; g.beginPath(); g.arc(m, m, R * .8, .5, 1.1); g.stroke(); return k;
})();
const layer = id => { const c = el('canvas', { id }); c.setAttribute('aria-hidden', 'true'); const g = c.getContext('2d'); const size = () => { c.width = innerWidth * dpr; c.height = innerHeight * dpr }; size(); addEventListener('resize', size); return { c, g } };
const air = layer('air'), fx = layer('fx'); document.body.prepend(air.c); document.body.append(fx.c);
const put = (g, b, sx = 1, sy = 1, a = 1) => { g.globalAlpha = a; g.setTransform(dpr * sx, 0, 0, dpr * sy, b.x * dpr, b.y * dpr); g.drawImage(sprite(b.c), -b.r, -b.r, b.r * 2, b.r * 2) };

/* Bubbles that drift behind the page. They move away from the pointer, and a click pops them. */
const mouse = { x: -999, y: -999 }, many = page === 'work' ? 9 : innerWidth < 700 ? 10 : 18;
const fresh = low => ({ x: rnd(0, innerWidth), y: low ? innerHeight + 70 : rnd(0, innerHeight), r: rnd(9, innerWidth < 700 ? 30 : 50) * (Math.random() < .5 ? .5 : 1), vx: 0, vy: 0, up: rnd(.25, .8), ph: rnd(0, 7), w: 0, c: TINT[page][Math.random() * 3 | 0] });
const drift = Array.from({ length: many }, () => fresh(false));
const paintAir = t => {
  const g = air.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, air.c.width, air.c.height);
  drift.forEach((b, i) => {
    if (!calm) {
      const dx = b.x - mouse.x, dy = b.y - mouse.y, d = Math.hypot(dx, dy) || 1, near = b.r + 70; if (d < near) { b.vx += dx / d * (near - d) * .012; b.vy += dy / d * (near - d) * .012; b.w = Math.min(.22, b.w + .02) }
      b.vx *= .95; b.vy *= .95; b.w *= .965; b.x += b.vx + Math.sin(t / 1300 + b.ph) * .35; b.y += b.vy - b.up; if (b.y < -b.r - 10 || b.x < -120 || b.x > innerWidth + 120) drift[i] = fresh(true);
    }
    const s = Math.sin(t / 90 + b.ph) * b.w + Math.sin(t / 700 + b.ph) * .025; put(g, b, 1 + s, 1 - s, .85);
  });
};

/* Bursts on every click */
let bits = [], running = false;
const paintFx = () => {
  const g = fx.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, fx.c.width, fx.c.height); bits = bits.filter(b => (b.t += 1 / 60) < b.life);
  for (const b of bits) {
    const q = b.t / b.life;
    if (b.ring) { g.globalAlpha = (1 - q) * .9; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.strokeStyle = b.c; g.lineWidth = 7 * (1 - q) + 1; g.beginPath(); g.arc(b.x, b.y, b.ring * (1 - (1 - q) ** 3), 0, 7); g.stroke(); continue }
    b.vx *= .94; b.vy = b.vy * .94 - .09; b.x += b.vx; b.y += b.vy; const grow = q < .15 ? q / .15 : q > .8 ? 1 + (q - .8) * 1.6 : 1, s = Math.sin(b.t * 22 + b.ph) * .12 * (1 - q);
    put(g, b, grow * (1 + s), grow * (1 - s), q > .8 ? (1 - q) / .2 : 1);
  }
  g.setTransform(1, 0, 0, 1, 0, 0); if (bits.length) requestAnimationFrame(paintFx); else running = false;
};
const burst = (x, y, n = 11, size = 1) => {
  if (calm) return; ($('player')?.open ? $('player') : document.body).append(fx.c); const c = TINT[page];
  bits.push({ ring: 58 * size, x, y, t: 0, life: .45, c: c[0] });
  for (let i = 0; i < n; i++) { const a = i / n * 6.28 + rnd(-.3, .3), v = rnd(2.5, 8) * size; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rnd(4, 15) * size, t: 0, life: rnd(.6, 1.25), ph: rnd(0, 7), c: c[i % 3] }) }
  if (!running) { running = true; requestAnimationFrame(paintFx) }
};
const jelly = n => { if (calm || !n) return; const a = Math.min(.15, Math.max(.012, 20 / Math.max(60, n.offsetWidth || 60))); n.animate({ scale: ['1 1', `${1 + a} ${1 - a}`, `${1 - a * .7} ${1 + a * .7}`, `${1 + a * .35} ${1 - a * .35}`, '1 1'] }, { duration: 520, easing: 'ease-out' }) };
const hop = (n, h = .3) => { if (calm || !n) return; n.animate([{ translate: '0 0', scale: '1 1', easing: 'ease-out' }, { translate: '0 0', scale: '1.14 .8', offset: .14, easing: 'cubic-bezier(.2,.7,.3,1)' }, { translate: `0 ${-h * 100}%`, scale: '.92 1.1', offset: .45, easing: 'cubic-bezier(.7,0,.8,.4)' }, { translate: '0 0', scale: '1.14 .84', offset: .72 }, { translate: `0 ${-h * 14}%`, scale: '.98 1.03', offset: .86 }, { translate: '0 0', scale: '1 1' }], { duration: 760 }) };

/* One listener makes every click answer */
addEventListener('click', e => {
  const hit = e.target.closest?.('a,button,.fat i,.pal svg'); let x = e.clientX, y = e.clientY; if (!e.detail && hit) { const b = hit.getBoundingClientRect(); x = b.left + b.width / 2; y = b.top + b.height / 2 }
  root.style.setProperty('--cx', x + 'px'); root.style.setProperty('--cy', y + 'px'); if (e.target.closest?.('input,video')) return;
  const got = drift.findIndex(b => Math.hypot(b.x - x, b.y - y) < b.r + 6); if (got >= 0 && !hit) { burst(drift[got].x, drift[got].y, 16, 1.25); drift[got] = fresh(true) } else burst(x, y, hit ? 13 : 8, hit ? 1 : .75);
  if (e.target.closest?.('#word')) { const s = [...document.querySelectorAll('#word span')].find(n => { const b = n.getBoundingClientRect(); return x >= b.left && x <= b.right && y >= b.top && y <= b.bottom }); hop(s, .16) }
  if (hit?.matches('.fat i')) hop(hit, .22); else if (hit && !hit.matches('.pal svg')) jelly(hit.matches('.shot') ? hit.querySelector('.pic') : hit);
}, true);
/* Links to our own pages wait a beat, so the squash and bubbles are seen before the next page opens */
document.addEventListener('click', e => {
  const a = e.target.closest?.('a[href]'); if (!a || a.target || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || !/^[a-z]+\.html(#[a-z]+)?$/.test(a.getAttribute('href'))) return;
  const to = a.getAttribute('href'), here = page === 'home' ? 'index' : page; e.preventDefault();
  if (to === here + '.html') { scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); document.querySelectorAll('.fat i,#word span').forEach((n, i) => setTimeout(hop, i * 60, n, .14)); return }
  if (to === here + '.html#about') { $('about').scrollIntoView(); setTimeout(jelly, 500, document.querySelector('#about h2')); return }
  try { sessionStorage.setItem('at', root.style.getPropertyValue('--cx') + '|' + root.style.getPropertyValue('--cy')) } catch {}
  setTimeout(() => window.OPEN ? window.OPEN(to) : location.href = to, calm ? 0 : 190);
});

/* Big headings: letters drop in, and each one hops when touched */
for (const h of document.querySelectorAll('.fat')) { const t = h.textContent; h.setAttribute('aria-label', t); h.replaceChildren(...[...t].map((c, i) => { const n = el('i', { textContent: c }); n.setAttribute('aria-hidden', 'true'); n.style.setProperty('--k', i); n.addEventListener('pointerenter', e => e.pointerType === 'mouse' && jelly(n)); return n })) }
/* Things bounce a little as they come into view. They are never hidden. */
const arrive = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; arrive.unobserve(e.target); if (!calm) e.target.animate({ translate: ['0 46px', '0 -9px', '0 3px', '0 0'], scale: ['.95', '1.015', '.997', '1'] }, { duration: 750, easing: 'ease-out' }) }), { rootMargin: '0px 0px -6% 0px' });
const greet = () => document.querySelectorAll('.shot,.make li,.way,.say>*,.view,.reel p').forEach(n => arrive.observe(n));
/* Eyes follow the pointer */
const look = (x, y) => { for (const q of document.querySelectorAll('.pupil')) { const b = q.parentNode.getBoundingClientRect(); if (!b.width) continue; const a = Math.atan2(y - b.top - b.height / 2, x - b.left - b.width / 2); q.setAttribute('transform', `translate(${(Math.cos(a) * 13).toFixed(1)} ${(Math.sin(a) * 13).toFixed(1)})`) } };
let lookAt = 0; addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; if (!lookAt) lookAt = requestAnimationFrame(() => { lookAt = 0; look(mouse.x, mouse.y) }) }, { passive: true });
addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') { look(e.clientX, e.clientY); mouse.x = mouse.y = -999 } }); look(innerWidth * .4, innerHeight * .5);
/* Video cards lean towards the pointer */
addEventListener('pointerover', e => { const s = e.target.closest?.('.shot'); if (!s || calm || e.pointerType !== 'mouse' || s.dataset.lean) return; s.dataset.lean = 1; const c = s.querySelector('.pic'); s.addEventListener('pointermove', v => { const b = s.getBoundingClientRect(), k = Math.min(1, 560 / b.width); c.style.transform = `perspective(1100px) rotateY(${((v.clientX - b.left) / b.width - .5) * 11 * k}deg) rotateX(${(.5 - (v.clientY - b.top) / b.height) * 9 * k}deg)` }); s.addEventListener('pointerleave', () => c.style.transform = '') });
const loop = t => { if (!document.hidden) paintAir(t); if (!calm) requestAnimationFrame(loop) }; requestAnimationFrame(loop);


if ($('word')) {
/* ---------- Wordmark: the letter under the playhead swells ---------- */
const WORD = 'MASSIVE', STOPS = [50, 75, 100, 125, 150];
let rows = [], adv = {}, W = 0, p = .18, playing = !calm, seen = true, last = 0;
const energy = [...WORD].map(() => 0), speed = [...WORD].map(() => 0);
const measure = () => {
  const m = el('span'); m.style.cssText = 'position:absolute;visibility:hidden;font:900 200px/1 var(--show);white-space:nowrap';
  document.body.append(m);
  for (const c of new Set(WORD)) adv[c] = STOPS.map(w => { m.textContent = c; m.style.fontVariationSettings = `"wdth" ${w}, "wght" 900`; return m.getBoundingClientRect().width / 200 });
  m.remove();
};
const wide = (c, w) => { const t = (w - 50) / 25, k = Math.min(3, Math.floor(t)); return adv[c][k] + (adv[c][k + 1] - adv[c][k]) * (t - k) };
const layout = () => {
  W = $('word').clientWidth; if (!W) return;
  const parts = W < 640 ? ['MASS', 'IVE'] : ['MASSIVE'];
  const fs = W / [...parts[0]].reduce((a, c) => a + wide(c, parts.length > 1 ? 84 : 74), 0);
  let i = 0;
  rows = parts.map(t => { const n = el('div', { className: 'row' }); n.style.fontSize = fs + 'px'; return { n, let: [...t].map(c => { const s = el('span', { textContent: c }); n.append(s); return { c, s, i: i++ } }) } });
  $('word').replaceChildren(...rows.map(r => r.n));
  const big = Math.max(24, Math.round(W / 14)), H = 64; let g = '';
  for (let k = 0; k <= big; k++) { const x = 12 + k / big * (W - 24), t = k % 4 ? 8 : 16; g += `<path d="M${x} 0v${t}" stroke="#a98bff" stroke-width="1.5"/>` }
  g += `<path d="M12 42H${W - 12}" stroke="#a98bff" stroke-width="1.5"/>`;
  [...WORD].forEach((_, k) => { const x = 12 + (k + .5) / 7 * (W - 24); g += `<path class="key" d="M${x - 9} 42l9-9 9 9-9 9z" fill="#6b34ff" stroke="#ffe34d" stroke-width="2"/>` });
  $('ticks').setAttribute('viewBox', `0 0 ${W} ${H}`); $('ticks').innerHTML = g;
  draw(true);
};
const draw = snap => {
  const x = 12 + p * (W - 24);
  for (const r of rows) {
    const n = r.let.length;
    r.let.forEach((L, k) => {
      const c = (k + .5) / n, d = (p - c) * n / (n > 5 ? 1.05 : .95), want = Math.exp(-d * d * 1.4);
      if (snap) { energy[L.i] = want; speed[L.i] = 0 } else { speed[L.i] = (speed[L.i] + (want - energy[L.i]) * .09) * .78; energy[L.i] += speed[L.i] }
    });
    let lo = -80, hi = 150; const at = b => L => Math.min(150, Math.max(50, b + energy[L.i] * 95));
    for (let q = 0; q < 14; q++) { const b = (lo + hi) / 2, f = at(b); r.let.reduce((a, L) => a + wide(L.c, f(L)), 0) * parseFloat(r.n.style.fontSize) > W ? hi = b : lo = b }
    const f = at(lo); let sum = 0;
    for (const L of r.let) { const w = f(L); sum += wide(L.c, w); L.s.style.fontVariationSettings = `"wdth" ${w.toFixed(1)}, "wght" 900`; L.s.style.setProperty('--e', Math.min(1, Math.max(0, energy[L.i] * 1.5 - .5)).toFixed(3)) }
    r.n.style.transform = `scaleX(${(W / (sum * parseFloat(r.n.style.fontSize))).toFixed(4)})`;
  }
  $('needle').style.transform = `translateX(${x}px)`;
  document.querySelectorAll('.key').forEach((k, i) => k.setAttribute('fill', p >= (i + .5) / 7 ? '#ffe34d' : '#6b34ff'));
};
const settled = () => energy.every((_, i) => Math.abs(speed[i]) < .0006);
const frame = t => {
  const dt = Math.min(50, t - last || 16); last = t;
  if (seen && !document.hidden && rows.length) {
    if (playing) { p = (p + dt / 7000) % 1; $('scrub').value = p * 1000 }
    if (playing || !settled() || moved) { draw(false); moved = false }
  }
  requestAnimationFrame(frame);
};
let moved = false;
const setPlay = on => { playing = on; $('pause').textContent = on ? 'Pause' : 'Play' };
const scrubTo = q => { p = Math.min(1, Math.max(0, q)); $('scrub').value = p * 1000; setPlay(false); moved = true };
$('scrub').addEventListener('input', e => scrubTo(e.target.value / 1000));
$('pause').addEventListener('click', () => setPlay(!playing));
let held = false; const toX = e => { const b = $('word').getBoundingClientRect(); scrubTo((e.clientX - b.left - 12) / (b.width - 24)) };
$('word').addEventListener('pointerdown', e => { held = true; $('word').setPointerCapture(e.pointerId); toX(e) });
$('word').addEventListener('pointermove', e => held && toX(e));
for (const n of ['pointerup', 'pointercancel']) $('word').addEventListener(n, () => held = false);
new IntersectionObserver(e => seen = e[0].isIntersecting).observe($('stage'));
measure(); setPlay(playing);
new ResizeObserver(() => $('word').clientWidth !== W && layout()).observe($('word'));
document.fonts?.load('900 100px Anybody', WORD).then(() => { measure(); layout() }).catch(() => {});
document.fonts?.ready.then(() => { measure(); layout() });
requestAnimationFrame(frame);

}

/* ---------- Home: strip of covers, about ---------- */
if ($('reel') && site.videos.length) {
  const one = () => site.videos.filter(v => v.cover).map(v => el('img', { src: v.cover, alt: '', width: v.w, height: v.h }));
  const times = Math.max(1, Math.ceil(5 / site.videos.length)), half = () => Array.from({ length: times }, one).flat();
  $('run').append(...half(), ...half()); $('run').style.setProperty('--n', site.videos.length * times);
  $('reelText').textContent = site.videos.length > 1 ? `Watch all ${site.videos.length} videos` : 'Watch the video'; $('reel').hidden = false;
}
if ($('make')) {
  const box = $('make'), rows = [...box.querySelectorAll('li')], views = [...box.querySelectorAll('.view svg')];
  let at = 0, timer = 0, auto = !calm, near = false;
  const show = i => { at = (i + rows.length) % rows.length; rows.forEach((r, k) => { r.classList.toggle('on', k === at); r.firstElementChild.setAttribute('aria-pressed', k === at) }); views.forEach((v, k) => v.classList.toggle('on', k === at)) };
  const tick = () => { clearTimeout(timer); box.classList.toggle('auto', auto && near); if (auto && near) timer = setTimeout(() => { show(at + 1); tick() }, 4500) };
  rows.forEach((r, i) => { const pick = () => { auto = false; show(i); tick() }; r.firstElementChild.addEventListener('click', pick); r.addEventListener('pointerenter', e => e.pointerType === 'mouse' && pick()) });
  new IntersectionObserver(e => { near = e[0].isIntersecting; tick() }, { threshold: .25 }).observe(box);
  show(0);
}

/* ---------- Work page ---------- */
if ($('wall')) {
  let kind = '', shown = [], now = 0; const line = v => [v.kind, v.type && v.type + (v.client ? ' for ' + v.client : '')].filter(Boolean).join(', ');
  const icon = '<svg viewBox="0 0 20 24" aria-hidden="true"><path d="M1 1l18 11L1 23z" fill="#1b0a45"/></svg>';
  /* Small silent previews play while they are on screen; the full video with sound loads only when it is opened. */
  const light = calm || navigator.connection?.saveData;
  const eye = new IntersectionObserver(es => es.forEach(e => { const f = e.target; if (e.isIntersecting) { if (!f.src) f.src = f.dataset.src; f.play().then(() => f.style.opacity = 1).catch(() => {}) } else f.pause() }), { threshold: .45 });
  const card = (v, i) => {
    const r = ratio(v), b = el('button', { type: 'button', className: 'shot' }); b.style.setProperty('--r', r.toFixed(4)); b.setAttribute('aria-label', 'Play ' + v.title);
    const pic = el('span', { className: 'pic' + (r < 1.2 ? ' tall' : '') }); pic.append(el('img', { src: v.cover, alt: '' }));
    if (v.preview && !light) { const f = el('video', { muted: true, loop: true, playsInline: true, preload: 'none' }); f.dataset.src = v.preview; f.style.opacity = 0; f.setAttribute('aria-hidden', 'true'); pic.append(f); eye.observe(f) }
    const go = el('span', { className: 'go' }); go.innerHTML = icon; pic.append(go, el('span', { className: 'len', textContent: mmss(v.dur) }));
    b.append(pic, el('b', { textContent: v.title })); const sub = line(v); if (sub) b.append(el('small', { textContent: sub }));
    b.addEventListener('click', () => open(i)); return b;
  };
  const render = () => {
    eye.disconnect(); const kinds = [...new Set(site.videos.map(v => v.kind).filter(Boolean))];
    $('chips').replaceChildren(...(site.videos.length > 4 && kinds.length > 1 ? ['', ...kinds] : []).map(k => { const b = el('button', { type: 'button', className: 'quiet', textContent: k || 'All' }); b.setAttribute('aria-pressed', k === kind); b.addEventListener('click', () => { kind = k; render() }); return b }));
    shown = site.videos.filter(v => !kind || v.kind === kind);
    /* First video full width, then pairs; an odd one at the end gets the full width too. */
    const rows = shown.length ? [[0]] : []; for (let i = 1; i < shown.length; i += 2) rows.push(i + 1 < shown.length ? [i, i + 1] : [i]);
    $('wall').replaceChildren(...rows.map(ix => { const d = el('div', { className: ix.length > 1 ? 'duo' : 'solo' }, ...ix.map(i => card(shown[i], i))); d.style.setProperty('--s', ix.reduce((s, i) => s + ratio(shown[i]), 0).toFixed(3)); return d }));
    $('wall').hidden = !shown.length; $('blank').hidden = !!site.videos.length; greet();
  };
  const mark = h => { try { history.replaceState(null, '', h || location.pathname + location.search) } catch {} };
  /* Long films stream in small pieces (.m3u8). The player for them loads with the page, so a click can start it at once. */
  let tube = null; const wait = site.videos.some(v => v.video.endsWith('.m3u8')) && !window.Hls ? new Promise(ok => document.head.append(el('script', { src: 'hls.js', onload: ok, onerror: ok }))) : null;
  const drop = () => { tube?.destroy(); tube = null };
  const play = v => {
    const f = $('film'), native = () => { f.src = v.video; f.play().catch(() => {}) }; drop(); f.poster = v.cover; if (!v.video.endsWith('.m3u8')) return native();
    const go = () => { if (shown[now] !== v || !$('player').open) return; if (!window.Hls?.isSupported()) return native(); tube = new Hls({ maxBufferLength: 40 }); tube.loadSource(v.video); tube.attachMedia(f); tube.on(Hls.Events.MANIFEST_PARSED, () => f.play().catch(() => {})); tube.on(Hls.Events.ERROR, (e, d) => { if (d.fatal) d.type === 'mediaError' ? tube.recoverMediaError() : (drop(), native()) }) };
    window.Hls ? go() : (f.removeAttribute('src'), f.load(), wait.then(go));
  };
  const open = i => {
    now = (i + shown.length) % shown.length; const v = shown[now];
    $('capT').textContent = v.title;
    $('capP').textContent = [line(v), v.about].filter(Boolean).join('\n');
    $('prev').hidden = $('nxt').hidden = shown.length < 2; if (!$('player').open) $('player').showModal(); mark('#' + v.id); play(v);
  };
  $('prev').addEventListener('click', () => open(now - 1)); $('nxt').addEventListener('click', () => open(now + 1)); $('shut').addEventListener('click', () => $('player').close());
  $('player').addEventListener('close', () => { $('film').pause(); drop(); $('film').removeAttribute('src'); $('film').load(); mark() });
  $('player').addEventListener('keydown', e => { if (e.target === $('film') || shown.length < 2) return; if (e.key === 'ArrowRight') open(now + 1); if (e.key === 'ArrowLeft') open(now - 1) });
  render(); const want = site.videos.findIndex(v => '#' + v.id === location.hash); if (want >= 0) open(want);
}

greet();
/* ---------- Contact page ---------- */
if ($('pal')) {
  for (const a of document.querySelectorAll('.way a')) { const up = () => { const b = a.querySelector('b').getBoundingClientRect(); look(b.left + 60, b.top); $('pal').classList.add('up') }; for (const n of ['pointerenter', 'focus']) a.addEventListener(n, up); for (const n of ['pointerleave', 'blur']) a.addEventListener(n, () => $('pal').classList.remove('up')) }
  $('pal').firstElementChild.addEventListener('click', e => hop(e.currentTarget, .2));
  $('copy')?.addEventListener('click', async () => { try { await navigator.clipboard.writeText(site.email); $('copy').textContent = 'Copied' } catch { getSelection().selectAllChildren(document.querySelector('.way b')); $('copy').textContent = 'Selected' } setTimeout(() => $('copy').textContent = 'Copy', 2500) });
}
}
