(function () {
'use strict';
const D = document, ROOT = D.documentElement.dataset.root || '';
const $ = (s, r = D) => r.querySelector(s), $$ = (s, r = D) => Array.from(r.querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ok = u => /^https?:\/\//i.test(u || '');
const A = (u, t) => ok(u) ? `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(t)}</a>` : esc(t);
const getJSON = async f => { try { const r = await fetch(ROOT + 'data/' + f); if (!r.ok) throw 0; return await r.json(); } catch (e) { return null; } };
const ls = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} }, del: k => { try { localStorage.removeItem(k); } catch (e) {} } };
const NAV = [['index.html', 'Home'], ['about.html', 'About'], ['gallery.html', 'Gallery'], ['creators.html', 'Creators'], ['projects.html', 'Projects'], ['contents.html', 'Contents'], ['works.html', 'Works'], ['archive.html', 'Archive'], ['contact.html', 'Contact']];
const page = D.body.dataset.page;
const SDE = window.SDE = { esc, A, ls, getJSON, ROOT };
const introOn = () => !matchMedia('(prefers-reduced-motion: reduce)').matches && ls.get('sde_intro') !== 'off' && !/intro=off/.test(location.search);
const unlocked = () => ls.get('sde_secret') === '1';
SDE.unlocked = unlocked;

/* ── 共通ヘッダー／フッター ── */
function chrome() {
  const h = $('#hdr');
  if (h) h.outerHTML = `<header class="site-header"><div class="wrap"><a class="brand" href="${ROOT}index.html">AOKI CICLO</a><button class="menu-btn" aria-expanded="false" aria-controls="nav">MENU</button><nav class="nav" id="nav" aria-label="メインナビゲーション"><ul>${NAV.map(([h, t]) => `<li><a href="${ROOT}${h}"${page === t.toLowerCase() ? ' aria-current="page"' : ''}>${t}</a></li>`).join('')}</ul></nav></div></header>`;
  const f = $('#ftr');
  if (f) f.outerHTML = `<footer class="site-footer"><div class="wrap"><button id="crest" class="crest" title="碧の紋に、七つの礼を" aria-label="碧の紋章">碧</button><p id="copy">© 2026 Aoki Ciclo ── SAPPHIRE DIGITAL ESTATE</p><ul><li><button class="linkbtn" id="introToggle"></button></li></ul></div></footer>`;
  const btn = $('.menu-btn'), nav = $('#nav');
  if (btn) btn.addEventListener('click', () => { const o = nav.classList.toggle('open'); btn.setAttribute('aria-expanded', o); });
  getJSON('site.json').then(s => { if (!s) return; const n = s.profile.nameEn; $$('.brand').forEach(b => b.textContent = n.toUpperCase()); const c = $('#copy'); if (c) c.textContent = `© 2026 ${n} ── SAPPHIRE DIGITAL ESTATE`; D.title = D.title.replace('AOKI CICLO', n.toUpperCase()).replace('碧樹シクロ', s.profile.nameJa); });
  const t = $('#introToggle');
  if (t) { const up = () => t.textContent = 'オープニング演出：' + (ls.get('sde_intro') === 'off' ? 'オフ（クリックでオン）' : 'オン（クリックでオフ）'); up(); t.onclick = () => { ls.get('sde_intro') === 'off' ? ls.del('sde_intro') : ls.set('sde_intro', 'off'); up(); }; }
}

/* ── 隠しコンテンツの解放条件 ── */
function toast(msg, href) { const d = D.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.innerHTML = `<span>${esc(msg)}</span>` + (href ? `<a href="${href}">秘密の部屋に入る</a>` : '') + '<button type="button" aria-label="通知を閉じる">閉じる</button>'; $('button', d).onclick = () => d.remove(); D.body.appendChild(d); }
function unlock() { if (unlocked()) return; ls.set('sde_secret', '1'); toast('秘密の部屋が開きました。', ROOT + 'secret/index.html'); }
(function secretWatch() {
  const seq = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight']; let i = 0, typed = '';
  D.addEventListener('keydown', e => {
    i = e.key === seq[i] ? i + 1 : (e.key === seq[0] ? 1 : 0); if (i === seq.length) { i = 0; unlock(); }
    if (e.key.length === 1 && !/INPUT|TEXTAREA/.test((e.target.tagName || ''))) { typed = (typed + e.key.toLowerCase()).slice(-8); if (typed === 'sapphire') unlock(); }
  });
  D.addEventListener('click', e => { if (e.target.id === 'crest') { const n = (SDE.taps = (SDE.taps || 0) + 1); clearTimeout(SDE.tt); SDE.tt = setTimeout(() => SDE.taps = 0, 2500); if (n >= 7) { SDE.taps = 0; unlock(); } } });
})();

/* ── ブロック描画（演出用エディタと実ページで共通） ── */
const blockHTML = SDE.blockHTML = (b, live) => {
  const L = v => live ? '' : esc(v), P = live ? ' pending' : '';
  if (b.type === 'hero') return `<section class="blk hero" data-b="${b.id}">${live ? '' : VERT(b)}<div class="wrap hero-grid"><div class="hero-copy"><p class="kicker mono" data-f="kicker">${L(b.kicker)}</p><h1 data-f="title">${live ? '' : wordmark(b.title)}</h1><p class="sub jp" data-f="sub">${L(b.sub)}</p><p class="lead" data-f="text">${L(b.text)}</p><div class="chips hero-links${P}" data-item>${b.links.map((l, i) => `<a class="btn${i === 0 ? ' solid' : ''}" href="${esc(/^https?:/.test(l[1]) ? l[1] : ROOT + l[1])}"${ok(l[1]) ? ' target="_blank" rel="noopener noreferrer"' : ''}>${esc(l[0])}</a>`).join('')}</div></div><div class="hero-art${P}" data-item>${heroArt(b)}</div></div>${live ? '' : MARQ(b)}</section>`;
  const items = (b.items || []).map(it => b.kind === 'gallery' ? `<figure class="fig${P}" data-item><img src="${esc(ROOT + it.img)}" alt="${esc(it.t)}" loading="lazy" width="400" height="300"><figcaption>${esc(it.t)}<span class="muted"> ${esc(it.m || '')}</span></figcaption></figure>` : `<li class="${P.trim()}" data-item>${it.href ? A(it.href, it.t) : esc(it.t)}${it.m ? ` <span class="status">${esc(it.m)}</span>` : ''}</li>`).join('');
  const body = b.kind === 'gallery' ? `<div class="mini-gal">${items}</div>` : (items ? `<ul class="plain">${items}</ul>` : '');
  return `<section class="blk block${b.light ? ' light' : ''}" data-b="${b.id}"><div class="wrap"><div class="head"><h2 data-f="title">${L(b.title)}</h2><p class="mono" data-f="en">${L(b.en)}</p></div><p class="lead" data-f="text">${L(b.text)}</p>${body}${b.more ? `<p class="more${P}" data-item><a class="btn" href="${esc(ROOT + b.more[1])}">${esc(b.more[0])}</a></p>` : ''}</div></section>`;
};
const wordmark = t => String(t).split(' ').map((w, i, a) => `<span class="w${i === a.length - 1 && a.length > 1 ? ' o' : ''}">${esc(w)}</span>`).join(' ');
const VERT = b => `<p class="vert" aria-hidden="true">${esc(b.brand)} OFFICIAL ── SAPPHIRE DIGITAL ESTATE</p>`;
const MARQ = b => `<div class="marquee" aria-hidden="true"><div class="track">${`<span>SAPPHIRE DIGITAL ESTATE</span><i>✦</i><span>${esc(b.brand)}</span><i>✦</i><span>${esc(b.nameJa)}</span><i>✦</i>`.repeat(8)}</div></div>`;
const SIL = '<svg viewBox="0 0 320 420" role="img" aria-label="立ち絵準備中のシルエット" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#245DB5" stop-opacity=".55"/><stop offset="1" stop-color="#071326" stop-opacity="0"/></linearGradient></defs><path d="M1 419V160a159 159 0 0 1 318 0V419z" fill="none" stroke="#AAB7C8" stroke-opacity=".5"/><path d="M160 70a46 46 0 1 1-.1 0zM70 420c0-92 40-148 90-148s90 56 90 148z" fill="url(#sg)" stroke="#A9C8E8" stroke-opacity=".6"/><text x="160" y="392" text-anchor="middle" fill="#AAB7C8" font-size="13" font-family="monospace">PORTRAIT PENDING</text></svg>';
function heroArt(b) { return b.image ? `<img class="portrait" src="${esc(ROOT + b.image)}" alt="碧樹シクロ" width="320" height="420">` : SIL; }
SDE.SIL = SIL;

function buildBlocks(site, gal, proj, arc, cre, con) {
  const vis = (gal || []).filter(g => ['self', 'granted', 'placeholder'].includes(g.permission)).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  const cur = (proj || []).filter(p => !['ARCHIVED', 'COMPLETED'].includes(p.status));
  const crs = (cre || []).filter(c => c.permission === 'granted');
  return [
    { id: 'b-hero', type: 'hero', ...site.hero, brand: site.profile.nameEn.toUpperCase(), nameJa: site.profile.nameJa, links: [['プロフィールを見る', 'about.html'], ['ギャラリーを見る', 'gallery.html'], ...site.sns.map(x => [x[0] + 'を開く', x[1]])] },
    { id: 'b-upd', kind: 'list', title: 'Latest Updates', en: 'NEWS', text: '最新の更新情報です。', items: (arc || []).slice(0, 3).map(a => ({ t: a.title, m: a.date })), more: ['活動履歴へ', 'archive.html'] },
    { id: 'b-about', kind: 'text', light: true, title: 'About Aoki Ciclo', en: 'PROFILE', text: site.profile.summary, more: ['プロフィールを見る', 'about.html'] },
    { id: 'b-gal', kind: 'gallery', title: 'Featured Gallery', en: 'GALLERY', text: '作品を展示しています。掲載許可が確認できたものだけを公開します。', items: vis.slice(0, 3).map(g => ({ img: g.image, t: g.title, m: g.author })), more: ['ギャラリーへ', 'gallery.html'] },
    { id: 'b-proj', kind: 'list', title: 'Current Projects', en: 'PROJECTS', text: '進行中・準備中の企画です。', items: cur.slice(0, 5).map(p => ({ t: p.name, m: p.status })), more: ['プロジェクト一覧', 'projects.html'] },
    { id: 'b-cre', kind: 'list', title: 'Featured Creators', en: 'CREATORS', text: crs.length ? '協力クリエイターの皆様です。' : '協力クリエイターは、ご本人の許可を得たうえで順次掲載します。', items: crs.slice(0, 4).map(c => ({ t: c.name, m: c.role })), more: ['クリエイター一覧', 'creators.html'] },
    { id: 'b-con', kind: 'list', title: 'Contents', en: 'CONTENTS', text: (con || []).length ? '動画・音楽コンテンツです。' : '動画・音楽は準備中です。公開までYouTubeでお待ちください。', items: (con || []).slice(0, 3).map(c => ({ t: c.title, m: c.category, href: c.url })), more: ['コンテンツ一覧', 'contents.html'] },
    { id: 'b-sns', kind: 'list', title: 'Social Links', en: 'LINKS', text: '最新の情報は各SNSでお知らせしています。', items: site.sns.map(s => ({ t: s[0], href: s[1] })) }
  ];
}

/* ── 各ページ ── */
const R = {};
R.home = async () => {
  const [site, gal, proj, arc, cre, con] = await Promise.all(['site', 'gallery', 'projects', 'archive', 'creators', 'contents'].map(n => getJSON(n + '.json')));
  const root = $('#home-root');
  if (!site) { root.innerHTML = '<div class="wrap"><p class="empty">データを読み込めませんでした。ページを再読み込みしてください。</p></div>'; D.documentElement.classList.remove('intro'); return; }
  SDE.cfg = site.intro || {};
  const blocks = SDE.blocks = buildBlocks(site, gal, proj, arc, cre, con);
  root.innerHTML = blocks.map(b => blockHTML(b, false)).join('');
  const hero = $('.hero', root);
  if (hero && matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) {
    let raf = 0; hero.addEventListener('pointermove', e => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { const r = hero.getBoundingClientRect(); hero.style.setProperty('--rx', ((e.clientX - r.left) / r.width - .5).toFixed(3)); hero.style.setProperty('--ry', ((e.clientY - r.top) / r.height - .5).toFixed(3)); }); });
    hero.addEventListener('pointerleave', () => { hero.style.setProperty('--rx', 0); hero.style.setProperty('--ry', 0); });
  }
  if (introOn() && SDE.intro) { try { SDE.intro(blocks); } catch (e) { console.warn(e); D.documentElement.classList.remove('intro'); } }
  else D.documentElement.classList.remove('intro');
};
const creditsHTML = cr => { if (!cr || !cr.length) return ''; let last = ''; const nm = t => String(t).replace(/^[^：]*：/, '').replace(/\s*様$/, '').trim(); const rows = cr.map((c, i) => { let u = c[2] || ''; if (u === '同上') { const m = cr.slice(0, i).find(x => nm(x[1]) === nm(c[1]) && ok(x[2])); u = m ? m[2] : last; } if (ok(u)) last = u; return `<li><span class="mono">${esc(c[0])}</span><span>${ok(u) ? A(u, c[1]) : esc(c[1])}</span></li>`; }).join(''); return `<section class="block"><div class="wrap"><div class="head"><h2>Credits</h2><p class="muted">制作を支えてくださった方々</p></div><ul class="plain">${rows}</ul></div></section>`; };
R.about = async () => {
  const s = await getJSON('site.json'); if (!s) return; const p = s.profile, r = $('#about-root');
  r.innerHTML = `<section class="block"><div class="wrap"><div class="head"><h1 class="pagetitle">${esc(p.nameEn)}</h1><p class="mono">${esc(p.nameJa)} / ${esc(p.reading)} / ${esc(p.type)}</p></div><p class="lead">${esc(p.tagline)} ── ${esc(p.greeting)}</p><h2>Profile</h2><p>${esc(p.summary)}</p>${p.bio.map(t => `<p>${esc(t)}</p>`).join('')}<dl class="facts">${p.facts.map(f => `<div><dt>${esc(f[0])}</dt><dd>${esc(f[1])}</dd></div>`).join('')}</dl></div></section>
  <section class="block light"><div class="wrap"><div class="head"><h2>Character</h2><p class="muted">キャラクター設定（活動者情報とは別枠）</p></div><ul class="plain"><li>${esc(p.lore.kingdom)}</li><li>${esc(p.lore.butlerChief)}</li><li>${esc(p.lore.capo)}</li></ul><p class="muted">立ち絵・表情差分・衣装差分・ミニキャラは、data/site.json の variants に登録すると表示されます。</p>${p.variants.length ? `<div class="mini-gal">${p.variants.map(v => `<figure class="fig"><img src="${esc(ROOT + v.img)}" alt="${esc(v.t)}" loading="lazy"><figcaption>${esc(v.t)}</figcaption></figure>`).join('')}</div>` : '<p class="empty">差分素材は未登録です。</p>'}</div></section>
  <section class="block"><div class="wrap"><div class="head"><h2>Fans &amp; Tags</h2></div><dl class="facts"><div><dt>ファンネーム</dt><dd>${esc(p.fanName)}</dd></div>${p.hashtags.map(h => `<div><dt>${esc(h[0])}</dt><dd>${esc(h[1])}</dd></div>`).join('')}</dl></div></section>
  <section class="block"><div class="wrap"><div class="head"><h2>Activities</h2><p class="muted">${esc(p.schedule)}</p></div><div class="grid">${p.activities.map(a => `<div class="card"><h3>${esc(a[0])}</h3><p class="muted">${esc(a[1])}</p></div>`).join('')}</div></div></section>
  ${creditsHTML(s.credits)}
  <section class="block"><div class="wrap"><div class="head"><h2>Links</h2></div><ul class="plain">${s.sns.map(x => `<li>${A(x[1], x[0])}</li>`).join('')}</ul></div></section>
  <section class="block"><div class="wrap"><div class="head"><h2>Guidelines</h2></div>${s.guidelines.map(g => `<h3>${esc(g[0])}</h3><p class="muted">${esc(g[1])}</p>`).join('')}</div></section>`;
};
function chipBar(el, cats, onSel) { el.innerHTML = cats.map((c, i) => `<button class="chip" aria-pressed="${i === 0}" data-c="${c}">${c}</button>`).join(''); el.onclick = e => { const b = e.target.closest('.chip'); if (!b) return; $$('.chip', el).forEach(x => x.setAttribute('aria-pressed', x === b)); onSel(b.dataset.c); }; }
R.gallery = async () => {
  const all = (await getJSON('gallery.json')) || [];
  const items = all.filter(g => ['self', 'granted', 'placeholder'].includes(g.permission)).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  const grid = $('#gal-grid'), cnt = $('#gal-count'); let cur = items, idx = 0, lastFocus = null;
  const draw = () => { grid.innerHTML = cur.length ? cur.map((g, i) => `<figure class="fig"><button class="fig-btn" data-i="${i}" aria-label="${esc(g.title)}を拡大して表示"><img src="${esc(ROOT + g.image)}" alt="${esc(g.title)}" loading="lazy" width="400" height="300"></button><figcaption>${esc(g.title)}<br><span class="muted">${esc(g.author)} ・ ${esc(g.category)}</span></figcaption></figure>`).join('') : '<p class="empty">このカテゴリーの作品はまだありません。「ALL」を選ぶと、すべての作品を表示します。</p>'; cnt.textContent = cur.length + ' 件の作品を表示しています'; };
  chipBar($('#gal-cats'), ['ALL', 'CHARACTER', 'ILLUSTRATION', 'FAN ART', 'VIDEO', 'MUSIC', 'DESIGN', 'OTHER'], c => { cur = c === 'ALL' ? items : items.filter(g => g.category === c); draw(); });
  draw();
  const lb = $('#lb'), show = i => { idx = (i + cur.length) % cur.length; const g = cur[idx]; $('#lb-img').src = ROOT + g.image; $('#lb-img').alt = g.title; $('#lb-meta').innerHTML = `<h2>${esc(g.title)}</h2><p>${esc(g.description)}</p><p class="muted">作者：${ok(g.authorUrl) ? A(g.authorUrl, g.author) : esc(g.author)}（${esc(g.authorType)}）${g.collaborators.length ? ' ／ 協力：' + esc(g.collaborators.join('、')) : ''}</p><p class="mono">制作 ${esc(g.createdAt)} ／ 公開 ${esc(g.publishedAt)} ／ 許可：${esc(g.permission)}${ok(g.externalUrl) ? ' ／ ' + A(g.externalUrl, g.title + 'の外部ページを開く') : ''}</p>`; };
  grid.onclick = e => { const b = e.target.closest('.fig-btn'); if (b) { lastFocus = b; show(+b.dataset.i); lb.showModal(); } };
  lb.addEventListener('close', () => { if (lastFocus && lastFocus.isConnected) lastFocus.focus(); });
  $('#lb-close').onclick = () => lb.close(); $('#lb-prev').onclick = () => show(idx - 1); $('#lb-next').onclick = () => show(idx + 1);
  lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });
  lb.addEventListener('keydown', e => { if (e.key === 'ArrowRight') show(idx + 1); else if (e.key === 'ArrowLeft') show(idx - 1); });
};
R.creators = async () => {
  const c = ((await getJSON('creators.json')) || []).filter(x => x.permission === 'granted');
  $('#cre-grid').innerHTML = c.length ? c.map(x => `<article class="card"><h3>${esc(x.name)}</h3><p class="mono">${esc(x.role)}</p><p>${esc(x.bio || '')}</p>${(x.links || []).map(l => `<p>${A(l[1], l[0])}</p>`).join('')}</article>`).join('') : '<p class="empty">協力クリエイターは、ご本人の許可を得たうえで順次掲載します。data/creators.json に permission:"granted" で登録すると表示されます。</p>';
};
R.projects = async () => {
  const p = (await getJSON('projects.json')) || [];
  $('#proj-grid').innerHTML = p.map(x => `<article class="card" id="${esc(x.id)}"><p><span class="status">${esc(x.status)}</span></p><h3>${esc(x.name)}</h3><p>${esc(x.description)}</p><p class="muted">目的：${esc(x.purpose)}</p>${(x.links || []).map(l => `<p>${A(l[1], l[0])}</p>`).join('')}${(x.history || []).length ? `<details><summary>更新履歴</summary><ul class="plain">${x.history.map(h => `<li>${esc(h.date)} ${esc(h.note)}</li>`).join('')}</ul></details>` : '<p class="mono">更新履歴：なし</p>'}</article>`).join('') || '<p class="empty">登録なし</p>';
};
R.contents = async () => {
  const c = (await getJSON('contents.json')) || [], site = await getJSON('site.json'), yt = site ? site.sns[0][1] : '', g = $('#con-grid'); let cur = c;
  const draw = () => g.innerHTML = cur.length ? cur.map(x => `<article class="card">${x.thumb ? `<img src="${esc(ROOT + x.thumb)}" alt="" loading="lazy">` : ''}<span class="status">${esc(x.category)}</span><h3>${esc(x.title)}</h3><p class="mono">${esc(x.date)}</p><p>${esc(x.description || '')}</p><p>${A(x.url, x.title + 'を外部サイトで見る')}</p></article>`).join('') : `<p class="empty">${c.length ? 'このカテゴリーのコンテンツはまだありません。「ALL」を選ぶと、すべて表示します。' : '公開できるコンテンツは準備中です。'} ${A(yt, 'YouTubeチャンネルを開く')}</p>`;
  chipBar($('#con-cats'), ['ALL', 'MUSIC', 'COVER', 'ORIGINAL', 'GAME', 'ENTERTAINMENT', 'SHORTS', 'OTHER'], k => { cur = k === 'ALL' ? c : c.filter(x => x.category === k); draw(); }); draw();
};
R.archive = async () => {
  const a = ((await getJSON('archive.json')) || []).sort((x, y) => y.date.localeCompare(x.date));
  $('#arc-list').innerHTML = a.map(x => `<li><time datetime="${esc(x.date)}">${esc(x.date)}</time><span class="status">${esc(x.type)}</span><span>${esc(x.title)}</span></li>`).join('') || '<li class="empty">履歴なし</li>';
};
R.contact = async () => {
  const s = await getJSON('site.json'), mail = s ? s.mail : '';
  $('#mail').innerHTML = mail ? `<a href="mailto:${esc(mail)}">${esc(mail)}</a>` : '（読み込めませんでした。時間をおいて再読み込みしてください）'; if (s) $('#addr').textContent = s.address;
  $('#cform').addEventListener('submit', e => { e.preventDefault(); const v = id => $('#' + id).value.trim(); const body = `お名前: ${v('c-name') || '（名無し）'}\nメール: ${v('c-mail')}\n\n${v('c-body')}`; location.href = `mailto:${mail}?subject=${encodeURIComponent('[お便り] ' + v('c-subj'))}&body=${encodeURIComponent(body)}`; });
};
R.secret = () => { if (!unlocked()) { $('#locked').hidden = false; $('#unlocked').hidden = true; } };
R.terminal = R.secret; R.vault = R.secret;

chrome();
if (R[page]) Promise.resolve().then(R[page]).catch(e => { console.error(e); D.documentElement.classList.remove('intro'); });
})();
