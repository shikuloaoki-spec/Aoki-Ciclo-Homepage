(function () {
'use strict';
const D = document, SDE = window.SDE, $ = (s, r = D) => r.querySelector(s), $$ = (s, r = D) => Array.from(r.querySelectorAll(s));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const lowPerf = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 2;

const ROLES = [
  ['Editor', 4, '#A9C8E8', '[data-f]'], ['Designer', 5, '#E8A0BF', '.sw,[data-b]'], ['Illustrator', 3, '#F2C879', '.mini-gal,.hero-art'],
  ['Developer', 4, '#7FD1AE', '.lib-item'], ['Photographer', 2, '#B79CF0', '.hero-art'], ['Typographer', 3, '#F0A07A', '.fontsel,.blk h1,.blk h2'],
  ['Reviewer', 3, '#FF8A8A', '[data-b]'], ['Manager', 2, '#FFFFFF', '.tb,.statusbar']
];
const ACTIONS = { Editor: ['選択中', '入力中', '校正中'], Designer: ['配色調整', '余白調整', 'サイズ変更'], Illustrator: ['画像配置', 'スケッチ確認'], Developer: ['ブロック追加', '構造整理'], Photographer: ['写真トリミング', '画像確認'], Typographer: ['書体選定', '字詰め'], Reviewer: ['確認中', 'コメント'], Manager: ['進行確認', '承認待ち'] };

window.SDE.intro = function (blocks) {
  const html = D.documentElement; let done = false, timers = [];
  const at = (ms, fn) => timers.push(setTimeout(() => { if (!done) try { fn(); } catch (e) { console.warn(e); finish(true); } }, ms));
  const finish = (fast) => { if (done) return; done = true; timers.forEach(clearTimeout); clearInterval(amb); const o = $('#sde'); html.classList.remove('intro'); if (o) { if (fast) o.remove(); else { o.classList.add('out'); setTimeout(() => o.remove(), 900); } } };
  D.addEventListener('keydown', e => { if (e.key === 'Escape') finish(true); });
  setTimeout(() => finish(true), 45000); /* 安全弁 */

  const lib = ['Hero', 'Section', 'Paragraph', 'List', 'Gallery', 'Image', 'Links', 'Columns'];
  const ov = D.createElement('div'); ov.id = 'sde';
  ov.innerHTML = `<div class="ed" aria-hidden="true"><div class="tb"><b>SDE Studio</b><span class="muted">Home ── 下書き</span><span class="grow"></span><span id="ed-users">0 / 26 collaborators</span><span class="tbb">Save</span><span class="tbb pub">Publish</span></div>
  <div class="main"><aside class="lib"><h4>Blocks</h4>${lib.map(l => `<div class="lib-item">${l}</div>`).join('')}</aside><div class="canvas"><div id="sde-canvas" class="page" style="--hs:.82;--pad:.6"></div></div>
  <aside class="set"><h4>Settings</h4><label>Font</label><div class="fontsel" id="fsel">Georgia</div><label>Size</label><div class="fontsel" id="ssel">82%</div><label>Spacing</label><div class="fontsel" id="psel">Tight</div><label>Accent</label><div class="sws">${['#AAB7C8', '#A9C8E8', '#245DB5', '#F0F2F5', '#702B48'].map(c => `<i class="sw" style="background:${c}" data-c="${c}"></i>`).join('')}</div></aside></div>
  <div class="statusbar"><span id="ed-phase">PHASE 1 ── INITIALIZING</span><span id="ed-save">Draft</span><span id="ed-count">0 blocks</span></div></div><div id="sde-cur" aria-hidden="true"></div>${SDE.cfg && SDE.cfg.showSkip ? '<button type="button" class="skipintro">演出をスキップ（Esc）</button>' : ''}`;
  D.body.appendChild(ov); const sk = $('.skipintro', ov); if (sk) sk.onclick = () => finish(true);
  const canvas = $('#sde-canvas'), cl = $('#sde-cur'), phase = t => $('#ed-phase').textContent = t, setSave = t => $('#ed-save').textContent = t;

  /* カーソル生成（合計26） */
  const cursors = []; let n = 0;
  ROLES.forEach(([role, cnt, color, zone]) => { for (let i = 1; i <= cnt; i++) { const c = { id: 'c' + (++n), name: role + ' ' + String(i).padStart(2, '0'), role, color, zone, x: -40, y: -40, action: ACTIONS[role][0], status: 'offline', busy: false, speed: 0.75 + Math.random() * 0.9, i };
    const el = D.createElement('div'); el.className = 'cur'; el.style.setProperty('--cc', color); el.style.transitionDuration = '0s';
    el.innerHTML = `<svg width="16" height="16" viewBox="0 0 16 16"><path d="M1 1l12 5-5 2-2 5z" fill="${color}" stroke="#071326" stroke-width="1"/></svg><span class="tag"><b>${role[0]}${i}</b><em></em></span>`;
    el.style.transform = 'translate(-40px,-40px)'; cl.appendChild(el); c.el = el; c.tag = $('em', el); cursors.push(c); } });
  const by = r => cursors.filter(c => c.role === r);
  const setAct = (c, a) => { c.action = a; c.tag.textContent = ' ' + a; };
  const pos = (c, x, y, dur) => { c.x = x; c.y = y; c.el.style.transitionDuration = (lowPerf ? Math.min(dur, 500) : dur) / 1000 + 's'; c.el.style.transform = `translate(${x}px,${y}px)`; };
  const toEl = async (c, el, act, rnd = 16) => { if (!el) return; const r = el.getBoundingClientRect(); const x = Math.max(4, Math.min(innerWidth - 24, r.left + Math.min(r.width * .6, 40 + Math.random() * 120) + (Math.random() - .5) * rnd)), y = Math.max(4, Math.min(innerHeight - 24, r.top + Math.min(r.height * .5, 20) + (Math.random() - .5) * rnd)); if (act) setAct(c, act); const d = (350 + Math.random() * 450) * c.speed; pos(c, x, y, d); await sleep(d); };
  const type = async (c, el, text, ms) => { if (!el) return; setAct(c, '入力中'); const step = Math.max(8, ms / Math.max(1, text.length)); for (let i = 1; i <= text.length && !done; i++) { el.textContent = text.slice(0, i); await sleep(step); } };

  /* 環境アイドル行動：担当エリア内だけを動く */
  const amb = setInterval(() => { if (done) return; cursors.forEach(c => { if (c.busy || c.status !== 'online' || Math.random() < (lowPerf ? .75 : .45)) return; const zs = $$(c.zone, ov); if (zs.length) toEl(c, zs[(Math.random() * zs.length) | 0], ACTIONS[c.role][(Math.random() * ACTIONS[c.role].length) | 0], 30); }); }, lowPerf ? 1600 : 1000);

  const pre = (n) => $$('[data-b]', canvas)[n];
  const addBlock = async (b, i) => { const d = by('Developer')[i % 4]; d.busy = true; const li = $$('.lib-item', ov)[i % 8]; await toEl(d, li, 'ブロック追加'); li.classList.add('hot'); canvas.insertAdjacentHTML('beforeend', SDE.blockHTML(b, true)); const el = canvas.lastElementChild; el.classList.add('fresh'); $('#ed-count').textContent = $$('[data-b]', canvas).length + ' blocks'; el.scrollIntoView({ block: 'nearest' }); canvas.parentElement.scrollTop = canvas.parentElement.scrollHeight; setTimeout(() => { li.classList.remove('hot'); el.classList.remove('fresh'); }, 700); d.busy = false; return el; };
  const fillBlock = async (el, b, i) => { const e = by('Editor')[i % 4]; e.busy = true; for (const f of ['kicker', 'title', 'sub', 'text', 'en']) { const t = el.querySelector(`[data-f="${f}"]`); if (t && b[f]) { await toEl(e, t, '選択中'); t.classList.add('sel'); await type(e, t, b[f], Math.min(900, b[f].length * 22)); t.classList.remove('sel'); } } for (const it of $$('[data-item]', el)) { if (it.matches('.fig,.hero-art')) continue; await toEl(e, it, '項目追加', 10); it.classList.remove('pending'); await sleep(80); } e.busy = false; };

  /* ── タイムライン（約30秒） ── */
  /* PHASE 1: 0–3s */
  at(1200, () => setSave('Loading workspace…'));
  at(2600, () => setSave('Draft'));
  /* PHASE 2: 3–6s 26カーソル登場 */
  at(3000, () => { phase('PHASE 2 ── TEAM CONNECTING'); cursors.forEach((c, k) => setTimeout(() => { if (done) return; const edge = k % 2 ? innerWidth - 30 : 10; pos(c, edge, 40 + (k * 29) % (innerHeight - 100), 0); c.el.style.opacity = 1; requestAnimationFrame(() => { c.status = 'online'; setAct(c, ACTIONS[c.role][0]); const z = $$(c.zone, ov); toEl(c, z[(Math.random() * z.length) | 0] || ov, null, 30); $('#ed-users').textContent = cursors.filter(x => x.status === 'online').length + ' / 26 collaborators'; }); }, k * (2600 / 26))); });
  /* PHASE 3: 6–12s 文章入力・ブロック追加 */
  at(6000, () => { phase('PHASE 3 ── CONTENT EDITING'); setSave('Editing…'); const per = 5600 / blocks.length; blocks.forEach((b, i) => setTimeout(async () => { if (done) return; const el = await addBlock(b, i); await fillBlock(el, b, i); }, i * per)); });
  /* PHASE 4: 12–20s 画像・配色・フォント・レイアウト */
  at(12000, () => { phase('PHASE 4 ── VISUAL DESIGN'); setSave('Editing…'); canvas.parentElement.scrollTo({ top: 0, behavior: 'smooth' }); });
  at(12300, async () => { const ph = by('Photographer'); ph.forEach(c => c.busy = true); const art = $('.hero-art', canvas); for (const c of ph) await toEl(c, art, '写真トリミング'); art.classList.remove('pending'); await sleep(700); ph.forEach(c => { c.busy = false; setAct(c, '画像確認'); }); });
  at(13000, async () => { const il = by('Illustrator'); il.forEach(c => c.busy = true); const figs = $$('.fig', canvas); await Promise.all(il.map(async (c, k) => { for (let j = k; j < figs.length; j += il.length) { await toEl(c, figs[j], '画像配置'); figs[j].classList.remove('pending'); await sleep(250); } })); il.forEach(c => c.busy = false); });
  const dsg = by('Designer');
  at(14000, async () => { const c = dsg[0]; c.busy = true; await toEl(c, $('.sw[data-c="#A9C8E8"]', ov), '配色調整'); $$('.sw', ov).forEach(s => s.classList.toggle('on', s.dataset.c === '#A9C8E8')); canvas.style.setProperty('--accent', '#A9C8E8'); c.busy = false; });
  at(15200, async () => { const c = dsg[1]; c.busy = true; await toEl(c, $('#ssel', ov), 'サイズ変更'); $('#ssel').textContent = '100%'; canvas.style.setProperty('--hs', 1); c.busy = false; });
  at(16400, async () => { const c = dsg[2]; c.busy = true; await toEl(c, $('#psel', ov), '余白調整'); $('#psel').textContent = 'Wide'; canvas.style.setProperty('--pad', 1); c.busy = false; });
  at(17000, async () => { const t = by('Typographer'); t[0].busy = true; await toEl(t[0], $('#fsel', ov), '書体選定'); for (const f of ['Noto Serif JP', 'Inter', 'Cormorant Garamond']) { $('#fsel').textContent = f; await sleep(380); } canvas.style.setProperty('--ff', 'var(--serif)'); canvas.classList.add('styled'); t[0].busy = false; });
  at(18000, async () => { const t = by('Typographer')[1]; t.busy = true; await toEl(t, $('h1', canvas), '字詰め'); t.busy = false; });
  at(18500, async () => { const m = by('Manager')[0]; m.busy = true; await toEl(m, $('.tb', ov), '進行確認'); m.busy = false; });
  /* PHASE 5: 20–25s 校正・余白・画像配置確認 */
  at(20000, () => { phase('PHASE 5 ── REVIEW'); setSave('Reviewing…'); const rv = by('Reviewer'); const bl = $$('[data-b]', canvas); rv.forEach((c, k) => { c.busy = true; (async () => { for (let j = k; j < bl.length; j += rv.length) { await toEl(c, bl[j], '確認中', 10); bl[j].classList.add('checked'); await sleep(300); } c.busy = false; })(); }); });
  at(21500, async () => { const e = by('Editor')[0]; e.busy = true; const h = $('h1', canvas); await toEl(e, h, '校正中'); h.classList.add('sel'); await sleep(500); h.classList.remove('sel'); e.busy = false; });
  at(22500, async () => { const t = by('Typographer')[2], d = dsg[3]; t.busy = d.busy = true; await Promise.all([toEl(t, $('.lead', canvas), '字詰め'), toEl(d, $('.mini-gal', canvas), '余白調整')]); t.busy = d.busy = false; });
  at(23800, async () => { const m = by('Manager')[1]; m.busy = true; await toEl(m, $('.statusbar', ov), '承認待ち'); m.busy = false; });
  /* PHASE 6: 25–30s 保存・公開 → 完成ページへ */
  at(25000, () => { phase('PHASE 6 ── PUBLISHING'); setSave('Saving…'); cursors.forEach(c => { c.busy = true; toEl(c, $('.pub', ov), '公開準備', 40); }); });
  at(27200, () => { setSave('Saved ✓'); $('.pub', ov).classList.add('hot'); });
  at(28400, () => { setSave('Published ✓'); phase('PUBLISHED'); });
  at(29200, () => finish(false));
};
})();
