(function () {
'use strict';
const D = document, SDE = window.SDE, $ = (s, r = D) => r.querySelector(s), $$ = (s, r = D) => Array.from(r.querySelectorAll(s));
const sleep = ms => new Promise(r => setTimeout(r, ms)), rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[(Math.random() * a.length) | 0], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lowPerf = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 2;
const ROLES = [
  ['Editor', 4, '#A9C8E8', '[data-f]'], ['Designer', 5, '#E8A0BF', '.sw,[data-b]'], ['Illustrator', 3, '#F2C879', '.mini-gal,.hero-art'],
  ['Developer', 4, '#7FD1AE', '.lib-item'], ['Photographer', 2, '#B79CF0', '.hero-art'], ['Typographer', 3, '#F0A07A', '.fontsel,.blk h1,.blk h2'],
  ['Reviewer', 3, '#FF8A8A', '[data-b]'], ['Manager', 2, '#FFFFFF', '.tb,.statusbar']
];
const ACTIONS = { Editor: ['選択中', '入力中', '校正中'], Designer: ['配色調整', '余白調整', 'サイズ変更'], Illustrator: ['画像配置', 'スケッチ確認'], Developer: ['ブロック追加', '構造整理'], Photographer: ['写真トリミング', '画像確認'], Typographer: ['書体選定', '字詰め'], Reviewer: ['確認中', 'コメント'], Manager: ['進行確認', '承認待ち'] };
const SAY = { Editor: ['ここ、言い回し直します', 'いい感じです'], Designer: ['もう少し大きく？', 'こっちの方が映えますね'], Illustrator: ['この位置でどうでしょう', '縁、少し寄せます'], Developer: ['ブロック足します', '構造、整理しました'], Photographer: ['トリミングします', '明るさ、もう少し'], Typographer: ['字間が気になります', '書体、変えてみます'], Reviewer: ['ここ OK です', '余白だけ確認します'], Manager: ['進めましょう', '公開前に最終確認を'] };

window.SDE.intro = function (blocks) {
  const html = D.documentElement; let done = false, finalizing = false, userAt = 0, raf = 0; const timers = [];
  const at = (ms, fn) => timers.push(setTimeout(() => { if (!done) try { fn(); } catch (e) { console.warn(e); finish(true); } }, ms));
  const finish = fast => { if (done) return; done = true; timers.forEach(clearTimeout); cancelAnimationFrame(raf); D.removeEventListener('keydown', onKey); const o = $('#sde'); html.classList.remove('intro'); if (o) { if (fast) o.remove(); else { o.classList.add('out'); setTimeout(() => o.remove(), 900); } } };
  const SCROLLKEYS = { PageDown: 1, PageUp: -1, ' ': 1, ArrowDown: .1, ArrowUp: -.1, Home: -99, End: 99 };
  const onKey = e => { if (e.key === 'Escape') return finish(true); if (e.key in SCROLLKEYS && !/INPUT|TEXTAREA|BUTTON/.test(e.target.tagName || '')) { e.preventDefault(); userAt = Date.now(); const k = SCROLLKEYS[e.key]; wrap.scrollBy({ top: Math.abs(k) > 50 ? k * 1e5 : k * wrap.clientHeight * .8, behavior: 'smooth' }); } };
  D.addEventListener('keydown', onKey);
  timers.push(setTimeout(() => finish(true), 45000)); /* 安全弁 */

  const lib = ['Hero', 'Section', 'Paragraph', 'List', 'Gallery', 'Image', 'Links', 'Columns'];
  const ov = D.createElement('div'); ov.id = 'sde';
  ov.innerHTML = `<div class="ed" aria-hidden="true"><div class="tb"><b>SDE Studio</b><span class="muted">Home ── 下書き</span><span class="grow"></span><span id="ed-users">0 / 26 collaborators</span><span class="tbb">Save</span><span class="tbb pub">Publish</span></div>
  <div class="main"><aside class="lib"><h4>Blocks</h4>${lib.map(l => `<div class="lib-item">${l}</div>`).join('')}</aside><div class="canvas"><div id="sde-canvas" class="page" style="--hs:.82;--pad:.6"></div></div>
  <aside class="set"><h4>Settings</h4><label>Font</label><div class="fontsel" id="fsel">Georgia</div><label>Size</label><div class="fontsel" id="ssel">82%</div><label>Spacing</label><div class="fontsel" id="psel">Tight</div><label>Accent</label><div class="sws">${['#AAB7C8', '#A9C8E8', '#245DB5', '#F0F2F5', '#702B48'].map(c => `<i class="sw" style="background:${c}" data-c="${c}"></i>`).join('')}</div></aside></div>
  <div class="statusbar"><span id="ed-phase">PHASE 1 ── INITIALIZING</span><span id="ed-save">Draft</span><span id="ed-count">0 blocks</span></div></div><div id="sde-cur" aria-hidden="true"></div>${SDE.cfg && SDE.cfg.showSkip ? '<button type="button" class="skipintro">演出をスキップ（Esc）</button>' : ''}`;
  D.body.appendChild(ov); const sk = $('.skipintro', ov); if (sk) sk.onclick = () => finish(true);
  const canvas = $('#sde-canvas'), wrap = $('.canvas', ov), cl = $('#sde-cur'), phase = t => $('#ed-phase').textContent = t, setSave = t => $('#ed-save').textContent = t;

  /* ── スクロール：利用者の操作を最優先（操作後4.5秒は自動スクロールしない） ── */
  ['wheel', 'touchstart', 'touchmove', 'pointerdown'].forEach(ev => wrap.addEventListener(ev, () => userAt = Date.now(), { passive: true }));
  ov.addEventListener('wheel', e => { if (!wrap.contains(e.target)) { e.preventDefault(); userAt = Date.now(); wrap.scrollTop += e.deltaY; } }, { passive: false });
  const idleUser = () => Date.now() - userAt > 4500;
  const follow = (el, off = 56) => { if (!idleUser() || !el) return; const r = el.getBoundingClientRect(), w = wrap.getBoundingClientRect(); wrap.scrollTo({ top: wrap.scrollTop + r.top - w.top - off, behavior: 'smooth' }); };

  /* ── カーソル（個性：速さ・手ぶれ・ためらい・行き過ぎ・誤字率） ── */
  const cursors = []; let n = 0;
  ROLES.forEach(([role, cnt, color, zone]) => { for (let i = 1; i <= cnt; i++) {
    const c = { id: 'c' + (++n), name: role + ' ' + String(i).padStart(2, '0'), role, color, zone, x: -40, y: -40, action: ACTIONS[role][0], status: 'offline', busy: false, i,
      speed: rnd(.75, 1.5), jit: rnd(.35, 1.2), hes: rnd(0, 1), over: rnd(.15, .65), typo: rnd(.015, .05), slip: rnd(.05, .3), typing: false, lift: 0, px: -40, py: -40, idle: rnd(.7, 1.6), ph: rnd(0, 6.28), anim: null, anchor: null };
    const el = D.createElement('div'); el.className = 'cur'; el.style.setProperty('--cc', color);
    el.innerHTML = `<svg width="16" height="16" viewBox="0 0 16 16"><path d="M1 1l12 5-5 2-2 5z" fill="${color}" stroke="#071326" stroke-width="1"/></svg><span class="tag"><b>${role[0]}${i}</b><em></em></span>`;
    cl.appendChild(el); c.el = el; c.tag = $('em', el); cursors.push(c); } });
  const by = r => cursors.filter(c => c.role === r);
  const setAct = (c, a) => { c.action = a; c.tag.textContent = ' ' + a; };
  const say = (c, t, ms = 1900) => { if (done || (lowPerf && Math.random() < .5)) return; let b = $('.bub', c.el); if (!b) { b = D.createElement('span'); b.className = 'bub'; c.el.appendChild(b); } b.textContent = t; b.classList.add('on'); clearTimeout(c.bt); c.bt = setTimeout(() => b.classList.remove('on'), ms); };

  /* ── 動き：ベジェ曲線＋最小躍度の加減速＋Fittsの法則＋常時の微小な揺れ ── */
  const tick = now => {
    if (done) return; const cr = wrap.getBoundingClientRect();
    for (const c of cursors) {
      if (c.status !== 'online') continue; const a = c.anim;
      if (a) {
        let x1 = a.x1, y1 = a.y1; if (a.el) { const r = a.el.getBoundingClientRect(); x1 = r.left + a.ox; y1 = r.top + a.oy; }
        const t = (now - a.t0) / a.dur;
        if (t >= 1) { c.x = x1; c.y = y1; c.anim = null; c.anchor = a.el ? { el: a.el, ox: a.ox, oy: a.oy, inCanvas: wrap.contains(a.el) } : null; a.resolve && a.resolve(); }
        else { const s = t * t * t * (10 - 15 * t + 6 * t * t), u = 1 - s, dx = x1 - a.x0, dy = y1 - a.y0, cx = (a.x0 + x1) / 2 - dy * a.bend, cy = (a.y0 + y1) / 2 + dx * a.bend; c.x = u * u * a.x0 + 2 * u * s * cx + s * s * x1; c.y = u * u * a.y0 + 2 * u * s * cy + s * s * y1; }
      } else if (c.anchor) { const r = c.anchor.el.getBoundingClientRect(); c.x = r.left + c.anchor.ox; c.y = r.top + c.anchor.oy; }
      const amp = c.jit * (c.anim ? .5 : .9) * (c.typing ? 2.4 : 1), nx = lowPerf ? 0 : (Math.sin(now / 370 + c.ph) + .5 * Math.sin(now / 173 + c.ph * 2.1)) * amp, ny = lowPerf ? 0 : (Math.cos(now / 410 + c.ph) + .5 * Math.sin(now / 197 + c.ph * 1.7)) * amp;
      const hide = c.anchor && c.anchor.inCanvas && !c.anim && (c.y < cr.top || c.y > cr.bottom - 4);
      const sp = Math.hypot(c.x - c.px, c.y - c.py); c.px = c.x; c.py = c.y; const lf = c.lift * .8 + clamp(sp / 16, 0, 1) * .2; if (Math.abs(lf - c.lift) > .03) { c.lift = lf; c.el.style.setProperty('--lift', lf.toFixed(2)); }
      c.el.style.transform = `translate(${(c.x + nx).toFixed(1)}px,${(c.y + ny).toFixed(1)}px)`; c.el.style.opacity = hide ? 0 : 1;
    }
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  const moveTo = (c, target, opt = {}) => new Promise(res => {
    if (c.anim && c.anim.resolve) c.anim.resolve();
    let el = null, ox = 0, oy = 0, x1, y1;
    if (target && target.getBoundingClientRect) { el = target; const r = el.getBoundingClientRect(); ox = opt.ox != null ? opt.ox : Math.min(r.width * .8, rnd(24, 180)); oy = opt.oy != null ? opt.oy : Math.min(r.height * .6, rnd(8, 26)); x1 = r.left + ox; y1 = r.top + oy; } else { x1 = target.x; y1 = target.y; }
    const d = Math.hypot(x1 - c.x, y1 - c.y); let dur = (opt.slow ? 1.9 : 1) * (200 + 170 * Math.log2(1 + d / 30)) * c.speed; dur = opt.dur != null ? opt.dur : clamp(dur, 260, lowPerf ? 800 : (opt.slow ? 2600 : 1600));
    c.anim = { x0: c.x, y0: c.y, x1, y1, el, ox, oy, t0: performance.now(), dur, bend: (Math.random() < .5 ? -1 : 1) * rnd(.04, .16) * (d > 80 ? 1 : .3), resolve: res };
  });
  /* 目標へ：ためらってから動き、遠いと行き過ぎて少し戻る */
  const go = async (c, target, act, opt = {}) => {
    if (!target || done) return; if (act) setAct(c, act); if (!opt.noHes) await sleep(rnd(0, 280) * c.hes); if (done) return;
    const r = target.getBoundingClientRect ? target.getBoundingClientRect() : null;
    if (r && !lowPerf && Math.random() < c.over && Math.hypot(r.left - c.x, r.top - c.y) > 240) { const ang = Math.atan2(r.top - c.y, r.left - c.x), o = rnd(10, 20); await moveTo(c, { x: r.left + 40 + Math.cos(ang) * o, y: r.top + 14 + Math.sin(ang) * o }); await sleep(rnd(40, 120)); }
    await moveTo(c, target, opt);
  };
  const ripple = c => { const r = D.createElement('i'); r.className = 'rip'; r.style.left = c.x + 'px'; r.style.top = c.y + 'px'; r.style.setProperty('--cc', c.color); cl.appendChild(r); setTimeout(() => r.remove(), 500); };
  const nudge = (c, dx, dy, dur) => c.anchor && c.anchor.el.isConnected ? moveTo(c, c.anchor.el, { ox: c.anchor.ox + dx, oy: c.anchor.oy + dy, dur }) : moveTo(c, { x: c.x + dx, y: c.y + dy }, { dur });
  /* クリック：ときどき外す→「あれ？」→ずれを直してもう一度 */
  const click = async (c, allowSlip = true) => {
    await sleep(rnd(60, 170)); if (done) return;
    if (allowSlip && !lowPerf && Math.random() < c.slip) { const dx = pick([-1, 1]) * rnd(12, 24), dy = rnd(6, 16); await nudge(c, dx, dy, 90); ripple(c); c.el.classList.add('click'); setTimeout(() => c.el.classList.remove('click'), 180); await sleep(rnd(220, 420)); await nudge(c, -dx, -dy, 170); await sleep(rnd(60, 140)); }
    c.el.classList.add('click'); ripple(c); setTimeout(() => c.el.classList.remove('click'), 180); await sleep(rnd(90, 210));
  };
  /* 入力：打鍵の揺らぎ・一息・打ち間違い→気づいて消す→打ち直し */
  const type = async (c, el, text, ms) => {
    if (!el) return; setAct(c, '入力中'); c.typing = true; el.classList.add('typing'); const base = Math.max(14, ms / Math.max(1, text.length)); let cur = '';
    for (let i = 0; i < text.length && !finalizing && !done; i++) {
      const ch = text[i];
      if (i > 2 && Math.random() < c.typo && /[A-Za-z\u3040-\u30ff\u4e00-\u9fff]/.test(ch)) { el.textContent = cur + pick(text.replace(/\s/g, '')); await sleep(base * rnd(.8, 1.6) + 140); await sleep(rnd(170, 400)); el.textContent = cur; await sleep(rnd(100, 200)); }
      cur += ch; el.textContent = cur; let d = base * rnd(.55, 1.45); if (/[ 、。,.・]/.test(ch)) d += rnd(90, 260); if (Math.random() < .035) d += rnd(300, 700); await sleep(d);
    }
    el.textContent = text; el.classList.remove('typing'); c.typing = false;
  };
  /* 待機中の振る舞い：その場で少し動く／担当エリアへ行く／文章を目で追う */
  const vis = e => { const r = e.getBoundingClientRect(), w = wrap.getBoundingClientRect(); return !wrap.contains(e) || (r.bottom > w.top + 20 && r.top < w.bottom - 20); };
  const ABORT = {}, live = c => { if (done || c.busy) throw ABORT; };
  const anud = async (c, dx, dy, dur) => { live(c); await nudge(c, dx, dy, dur); live(c); };
  const apause = async (c, ms) => { live(c); await sleep(ms); live(c); };
  const others = c => cursors.filter(o => o !== c && o.status === 'online' && o.x > 0 && o.x < innerWidth);
  const flashSel = (el, ms) => { if (!el) return; el.classList.add('sel'); setTimeout(() => el.classList.remove('sel'), ms); };
  /* 人間にしかない「無駄な動き」の行動集 [重み, 動作] */
  const B = {
    wander: [8, c => anud(c, rnd(-60, 60), rnd(-34, 34), rnd(550, 1100) * c.speed)],
    zone: [10, async c => { const z = $$(c.zone, ov).filter(vis); if (!z.length) return; live(c); await go(c, pick(z), pick(ACTIONS[c.role])); live(c); }],
    read: [8, async c => { const z = $$(c.zone, ov).filter(e => vis(e) && e.getBoundingClientRect().width > 200); if (!z.length) return; const e = pick(z); setAct(c, '確認中'); live(c); await moveTo(c, e, { ox: 12, oy: 10 }); live(c); const w = Math.min(e.clientWidth * .6, rnd(140, 320)); await moveTo(c, e, { ox: w, oy: rnd(8, 20), slow: true }); if (Math.random() < .6) { await apause(c, rnd(200, 500)); await moveTo(c, e, { ox: 12, oy: rnd(8, 20), dur: rnd(300, 500) }); await apause(c, rnd(200, 400)); await moveTo(c, e, { ox: w * .7, oy: rnd(8, 20), slow: true }); } live(c); }],
    circle: [8, async c => { setAct(c, '考え中'); const r = rnd(12, 30), n = Math.round(rnd(1.5, 3) * 10), dir = Math.random() < .5 ? 1 : -1; let px = 0, py = 0; for (let i = 1; i <= n; i++) { const a = i / 10 * 2 * Math.PI * dir, x = Math.cos(a) * r - r, y = Math.sin(a) * r; await anud(c, x - px, y - py, rnd(70, 110)); px = x; py = y; } await anud(c, -px, -py, 160); }],
    fidget: [7, async c => { const n = Math.round(rnd(5, 8)); for (let i = 0; i < n; i++) await anud(c, (i % 2 ? 1 : -1) * rnd(4, 11), rnd(-3, 3), rnd(60, 95)); }],
    scribble: [5, async c => { setAct(c, '考え中'); const n = Math.round(rnd(4, 7)); for (let i = 0; i < n; i++) await anud(c, rnd(-40, 40), rnd(-26, 26), rnd(120, 230)); }],
    hover: [8, async c => { const z = $$('.sw,.lib-item,.tbb,[data-f],.fig', ov).filter(vis); if (!z.length) return; setAct(c, '確認中'); live(c); await go(c, pick(z), null); await apause(c, rnd(1000, 2600)); if (Math.random() < .5) await anud(c, rnd(-30, 30), rnd(-20, 20), rnd(300, 600)); }],
    dblclick: [5, async c => { const z = $$('[data-f]', canvas).filter(vis); if (!z.length) return; const t = pick(z); setAct(c, '選択中'); live(c); await go(c, t, null); await click(c, false); await sleep(rnd(70, 130)); await click(c, false); flashSel(t, rnd(450, 900)); await apause(c, rnd(300, 700)); }],
    impatient: [3, async c => { setAct(c, '連打中'); for (let i = 0; i < 3; i++) { await click(c, false); await apause(c, rnd(80, 170)); } say(c, 'まだかな…'); }],
    misclick: [6, async c => { const z = $$('.sw,.lib-item,.tbb', ov).filter(vis); if (!z.length) return; live(c); await go(c, pick(z), null); const dx = pick([-1, 1]) * rnd(14, 26), dy = rnd(8, 18); await anud(c, dx, dy, 90); ripple(c); await apause(c, rnd(260, 520)); say(c, 'あれ？'); await anud(c, -dx, -dy, rnd(180, 260)); await click(c, false); }],
    sleep: [6, async c => { setAct(c, '考え中'); await apause(c, rnd(2000, 4200)); }],
    park: [3, async c => { setAct(c, '離席中'); live(c); await moveTo(c, { x: rnd(innerWidth * .2, innerWidth * .8), y: innerHeight - 34 - rnd(0, 10) }, { slow: true }); live(c); await apause(c, rnd(2200, 4200)); }],
    follow: [5, async c => { const o = pick(others(c)); if (!o) return; setAct(c, '見学中'); if (Math.random() < .6) say(c, '何してるんですか？'); const t0 = Date.now(), L = rnd(2500, 4500), ox = rnd(26, 60), oy = rnd(12, 32); while (Date.now() - t0 < L) { live(c); await moveTo(c, { x: o.x + ox, y: o.y + oy }, { dur: rnd(280, 480) }); } }],
    bump: [3, async c => { const o = pick(others(c)); if (!o) return; live(c); await moveTo(c, { x: o.x + rnd(-8, 8), y: o.y + rnd(-6, 6) }); say(c, 'あ、ごめん'); await apause(c, rnd(500, 900)); await anud(c, rnd(40, 80) * pick([-1, 1]), rnd(-30, 30), rnd(300, 500)); }],
    indecisive: [7, async c => { const z = $$(c.zone + ',.lib-item,.sw', ov).filter(vis); if (z.length < 2) return; live(c); moveTo(c, pick(z), {}); await apause(c, rnd(160, 340)); await moveTo(c, pick(z), {}); live(c); }],
    glance: [5, async c => { const a = c.anchor, el = a && a.el, ox = a ? a.ox : 0, oy = a ? a.oy : 0; live(c); await go(c, $('.statusbar', ov), '進捗確認'); await apause(c, rnd(500, 1100)); if (el && el.isConnected && vis(el)) await moveTo(c, el, { ox, oy }); }],
    twitch: [8, async c => { const dx = pick([-1, 1]) * rnd(10, 22), dy = rnd(-10, 10); await anud(c, dx, dy, 90); await apause(c, rnd(100, 300)); await anud(c, -dx * .6, -dy * .6, rnd(180, 300)); }]
  };
  const life = async c => {
    await sleep(rnd(200, 900)); let last = '';
    while (!done) {
      if (c.busy || c.status !== 'online') { await sleep(350); continue; }
      const ks = Object.keys(B).filter(k => k !== last); let w = ks.reduce((t, k) => t + B[k][0], 0) * Math.random(), k = ks[0]; for (const x of ks) { w -= B[x][0]; if (w <= 0) { k = x; break; } }
      last = k; try { await B[k][1](c); } catch (e) { if (e !== ABORT) console.warn(e); }
      if (c.busy) continue; await sleep(rnd(250, 1100) * c.idle);
    }
  };
  const leave = async (c, bye) => { c.busy = true; if (bye) say(c, bye, 1500); setAct(c, '退室中'); await sleep(rnd(0, 350)); await moveTo(c, { x: Math.random() < .5 ? -30 : innerWidth + 20, y: clamp(c.y + rnd(-80, 80), 60, innerHeight - 60) }, { dur: rnd(700, 1300) }); c.status = 'offline'; c.el.style.opacity = 0; $('#ed-users').textContent = cursors.filter(x => x.status === 'online').length + ' / 26 collaborators'; };
  const popIn = el => { if (!el) return; el.classList.remove('pending'); el.classList.add('pop'); setTimeout(() => el.classList.remove('pop'), 520); };

  const addBlock = async (b, i) => { const d = by('Developer')[i % 4]; d.busy = true; const li = $$('.lib-item', ov)[i % 8]; await go(d, li, 'ブロック追加'); await click(d); li.classList.add('hot'); canvas.insertAdjacentHTML('beforeend', SDE.blockHTML(b, true)); const el = canvas.lastElementChild; el.classList.add('fresh'); $('#ed-count').textContent = $$('[data-b]', canvas).length + ' blocks'; follow(el, 90); if (i % 3 === 0) say(d, pick(SAY.Developer)); setTimeout(() => { li.classList.remove('hot'); el.classList.remove('fresh'); }, 700); d.busy = false; return el; };
  const fillBlock = async (el, b, i) => {
    const e = by('Editor')[i % 4]; e.busy = true;
    for (const f of ['kicker', 'title', 'sub', 'text', 'en']) { const t = el.querySelector(`[data-f="${f}"]`); if (t && b[f] && !finalizing) { await go(e, t, '選択中'); await click(e); t.classList.add('sel'); await sleep(rnd(120, 360)); t.classList.remove('sel'); await type(e, t, b[f], Math.min(1100, b[f].length * 26)); if (Math.random() < .25) { await sleep(rnd(250, 600)); say(e, pick(SAY.Editor)); } } }
    for (const it of $$('[data-item]', el)) { if (finalizing) break; if (it.matches('.fig,.hero-art')) continue; await go(e, it, '項目追加', { noHes: true }); await sleep(rnd(80, 260)); popIn(it); }
    e.busy = false;
  };
  const completeAll = () => {
    finalizing = true;
    blocks.forEach(b => { const el = canvas.querySelector(`[data-b="${b.id}"]`); if (!el) { canvas.insertAdjacentHTML('beforeend', SDE.blockHTML(b, false)); return; } ['kicker', 'title', 'sub', 'text', 'en'].forEach(f => { const t = el.querySelector(`[data-f="${f}"]`); if (t && b[f] != null) t.textContent = b[f]; }); $$('.pending', el).forEach(x => x.classList.remove('pending')); $$('.typing,.sel', el).forEach(x => x.classList.remove('typing', 'sel')); });
    canvas.style.setProperty('--hs', 1); canvas.style.setProperty('--pad', 1); canvas.style.setProperty('--accent', '#A9C8E8'); canvas.classList.add('styled'); $('#ed-count').textContent = $$('[data-b]', canvas).length + ' blocks';
  };

  /* ── タイムライン（約30秒） ── */
  at(1200, () => setSave('Loading workspace…'));
  at(2600, () => setSave('Draft'));
  /* PHASE 2: 3–6s 26カーソルが順に参加 */
  at(3000, () => { phase('PHASE 2 ── TEAM CONNECTING'); const order = cursors.map((c, k) => k).sort(() => Math.random() - .5); order.forEach((k, j) => setTimeout(() => { if (done) return; const c = cursors[k], left = k % 2 === 0; c.x = left ? -20 : innerWidth + 10; c.y = rnd(60, innerHeight - 80); c.status = 'online'; setAct(c, ACTIONS[c.role][0]); $('#ed-users').textContent = cursors.filter(x => x.status === 'online').length + ' / 26 collaborators'; const z = $$(c.zone, ov).filter(vis); go(c, z.length ? pick(z) : { x: innerWidth / 2, y: innerHeight / 2 }, null, { noHes: true }).then(() => life(c)); }, j * rnd(70, 135) + rnd(0, 40))); });
  /* PHASE 3: 6–12s 文章入力・ブロック追加 */
  at(6000, () => { phase('PHASE 3 ── CONTENT EDITING'); setSave('Editing…'); const per = 5400 / blocks.length; blocks.forEach((b, i) => setTimeout(async () => { if (done || finalizing) return; const el = await addBlock(b, i); await fillBlock(el, b, i); }, i * per + rnd(0, 250))); });
  /* PHASE 4: 12–20s 画像・配色・フォント・レイアウト */
  at(12000, () => { phase('PHASE 4 ── VISUAL DESIGN'); setSave('Editing…'); if (idleUser()) wrap.scrollTo({ top: 0, behavior: 'smooth' }); });
  at(12300, async () => { const ph = by('Photographer'); ph.forEach(c => c.busy = true); const art = $('.hero-art', canvas); for (const c of ph) await go(c, art, '写真トリミング'); await click(ph[0]); say(ph[0], pick(SAY.Photographer)); popIn(art); await sleep(900); ph.forEach(c => { c.busy = false; setAct(c, '画像確認'); }); });
  at(13200, async () => { const il = by('Illustrator'), g = $('.mini-gal', canvas); if (!g) return; il.forEach(c => c.busy = true); follow(g, 120); await sleep(700); const figs = $$('.fig', canvas); await Promise.all(il.map(async (c, k) => { for (let j = k; j < figs.length && !finalizing; j += il.length) { await go(c, figs[j], '画像配置'); await click(c); popIn(figs[j]); if (j === k) say(c, pick(SAY.Illustrator)); await sleep(rnd(200, 500)); } })); il.forEach(c => c.busy = false); });
  const dsg = by('Designer');
  at(14000, async () => { const c = dsg[0]; c.busy = true; const set = col => { $$('.sw', ov).forEach(s => s.classList.toggle('on', s.dataset.c === col)); canvas.style.setProperty('--accent', col); }; await go(c, $('.sw[data-c="#245DB5"]', ov), '配色調整'); await click(c); set('#245DB5'); await sleep(rnd(500, 900)); say(c, 'うーん、少し暗いかも'); await go(c, $('.sw[data-c="#A9C8E8"]', ov), '配色調整'); await click(c); set('#A9C8E8'); c.busy = false; });
  at(15200, async () => { const c = dsg[1]; c.busy = true; await go(c, $('#ssel', ov), 'サイズ変更'); await click(c); $('#ssel').textContent = '92%'; canvas.style.setProperty('--hs', .92); await sleep(rnd(450, 800)); say(c, pick(SAY.Designer)); await click(c); $('#ssel').textContent = '100%'; canvas.style.setProperty('--hs', 1); c.busy = false; });
  at(16400, async () => { const c = dsg[2]; c.busy = true; await go(c, $('#psel', ov), '余白調整'); await click(c); $('#psel').textContent = 'Wide'; canvas.style.setProperty('--pad', 1); c.busy = false; });
  at(17000, async () => { const t = by('Typographer'); t[0].busy = true; await go(t[0], $('#fsel', ov), '書体選定'); await click(t[0]); for (const f of ['Noto Serif JP', 'Inter', 'Cormorant Garamond']) { $('#fsel').textContent = f; await sleep(rnd(300, 560)); } say(t[0], pick(SAY.Typographer)); canvas.classList.add('styled'); t[0].busy = false; });
  at(18000, async () => { const t = by('Typographer')[1]; t.busy = true; await go(t, $('h1', canvas), '字詰め'); t.busy = false; });
  at(18500, async () => { const m = by('Manager')[0]; m.busy = true; await go(m, $('.tb', ov), '進行確認'); say(m, pick(SAY.Manager)); m.busy = false; });
  /* PHASE 5: 20–25s 校正・余白・画像配置確認 */
  at(20000, () => { phase('PHASE 5 ── REVIEW'); setSave('Reviewing…'); const rv = by('Reviewer'), bl = $$('[data-b]', canvas); rv.forEach((c, k) => { c.busy = true; (async () => { for (let j = k; j < bl.length && !finalizing; j += rv.length) { if (k === 0 && j % 3 === 0) follow(bl[j], 80); await go(c, bl[j], '確認中', { ox: rnd(16, 120), oy: rnd(10, 30) }); await sleep(rnd(350, 900)); bl[j].classList.add('checked'); if (j === k) say(c, pick(SAY.Reviewer)); } c.busy = false; })(); }); });
  at(21500, async () => { const e = by('Editor')[0]; e.busy = true; const h = $('h1', canvas); if (idleUser()) wrap.scrollTo({ top: 0, behavior: 'smooth' }); await go(e, h, '校正中'); h.classList.add('sel'); await sleep(rnd(500, 800)); h.classList.remove('sel'); e.busy = false; });
  at(22500, async () => { const t = by('Typographer')[2], d = dsg[3]; t.busy = d.busy = true; await Promise.all([go(t, $('.lead', canvas), '字詰め'), go(d, $('.mini-gal', canvas) || $('h2', canvas), '余白調整')]); t.busy = d.busy = false; });
  at(23800, async () => { const m = by('Manager')[1]; m.busy = true; await go(m, $('.statusbar', ov), '承認待ち'); say(m, 'OK、公開しましょう'); m.busy = false; });
  /* PHASE 6: 25–30s 保存 → 他のメンバーは退室 → 担当者がためらいつつ公開 → 完成ページへ */
  at(25000, () => { completeAll(); phase('PHASE 6 ── PUBLISHING'); setSave('Saving…'); if (idleUser()) wrap.scrollTo({ top: 0, behavior: 'smooth' }); });
  at(25300, async () => { const m = by('Manager')[0]; m.busy = true; await go(m, $('.tbb', ov), '保存'); await click(m, false); setSave('Saved ✓'); say(m, '保存しました'); m.busy = false; });
  at(25900, () => { const stay = new Set([...by('Manager'), by('Reviewer')[0]]); cursors.filter(c => !stay.has(c)).sort(() => Math.random() - .5).forEach((c, i) => setTimeout(() => { if (!done) leave(c, i % 6 === 0 ? pick(['お疲れさまでした', 'お先に失礼します', 'また明日！']) : null); }, i * 100 + rnd(0, 120))); });
  at(26300, async () => { const m = by('Manager')[1], pub = $('.pub', ov); m.busy = true; await go(m, pub, '公開確認'); await sleep(rnd(400, 600)); say(m, '本当に公開して大丈夫？', 1500); await nudge(m, rnd(30, 50), rnd(30, 40), 180); await sleep(rnd(450, 650)); say(by('Manager')[0], 'OK、お願いします', 1300); await go(m, pub, '公開', { noHes: true }); await sleep(rnd(200, 350)); await click(m, false); pub.classList.add('hot'); setSave('Published ✓'); phase('PUBLISHED'); });
  at(30200, () => finish(false));
};
})();
