(function(){
'use strict';
const $=(s)=>document.querySelector(s), out=$('#t-out'), inp=$('#t-in'), SDE=window.SDE;
let site=null; SDE.getJSON('site.json').then(s=>site=s);
const hist=[];let hi=0;
const print=(t,cls)=>{const d=document.createElement('div');if(cls)d.className=cls;d.textContent=t;out.appendChild(d);out.scrollTop=out.scrollHeight;};
const C={
 HELP:()=>['HELP / ABOUT / PROFILE / GALLERY / SECRET / VAULT / CLEAR'].concat([]),
 ABOUT:()=>['SAPPHIRE DIGITAL ESTATE ── 碧樹シクロの活動・作品・世界観を集約したデジタルクリエイティブ拠点。'],
 PROFILE:()=>site?[`${site.profile.nameEn}（${site.profile.nameJa} / ${site.profile.reading}）`,site.profile.tagline,'ファンネーム：'+site.profile.fanName]:['データを読み込み中です。少し待ってから、もう一度入力してください。'],
 GALLERY:()=>{setTimeout(()=>location.href='../gallery.html',700);return ['ギャラリーへ移動します…'];},
 SECRET:()=>{setTimeout(()=>location.href='index.html',700);return ['秘密の部屋へ戻ります…'];},
 VAULT:()=>{setTimeout(()=>location.href='vault.html',700);return ['Sapphire Vault を開きます…'];},
 CLEAR:()=>{out.textContent='';return [];}
};
print('CICLO TERMINAL v1.0 ── 「HELP」と入力してください。','mono');
$('#t-form').addEventListener('submit',e=>{
 e.preventDefault();const v=inp.value.trim();inp.value='';if(!v)return;hist.push(v);hi=hist.length;print('> '+v,'cmd');
 const f=C[v.toUpperCase()];(f?f():['「'+v+'」は不明なコマンドです。HELP と入力すると一覧を表示します。']).forEach(l=>print(l));
});
inp.addEventListener('keydown',e=>{if(e.key==='ArrowUp'&&hi>0){inp.value=hist[--hi];e.preventDefault();}else if(e.key==='ArrowDown'){hi=Math.min(hist.length,hi+1);inp.value=hist[hi]||'';e.preventDefault();}});
inp.focus();
})();
