(function(){
'use strict';
const $=(s)=>document.querySelector(s);
const STAGES=[
 {h:['2aa5nnu6el6'],q:'暗号文： VDSSKLUH',hint:'ヒント：各文字を三つ戻せ（カエサルの流儀）。'},
 {h:['te7abn3rwi'],q:'本文の中で、ひとつだけ強調された文字が各語の頭にある。拾い集めて繋げよ。',hint:'ヒント：下の一文を読め。答えは英字7文字。',extra:'<p class="vault-text">Always Open Keys In Silver Tea Archives.</p>'},
 {h:['1s54v4nh5f1','1opq63qmfwg','2a7zucy8ega'],q:'最後の問い： “Salve” は何語の挨拶か。',hint:'ヒント：ABOUT ページ冒頭の挨拶 “Salve Aokista!” を思い出せ。'}
];
let k=0;try{k=Math.min(2,+localStorage.getItem('sde_vault')||0)}catch(e){}
const draw=()=>{const s=STAGES[k];$('#v-stage').textContent=`STAGE ${k+1} / ${STAGES.length}`;$('#v-q').textContent=s.q;$('#v-extra').innerHTML=s.extra||'';$('#v-hint').textContent=s.hint;$('#v-in').value='';$('#v-msg').textContent='';$('#v-in').removeAttribute('aria-invalid');};
$('#v-form').addEventListener('submit',e=>{
 e.preventDefault();const v=sdeHash(sdeNorm($('#v-in').value));
 if(STAGES[k].h.includes(v)){k++;try{localStorage.setItem('sde_vault',String(k))}catch(_){}
  if(k>=STAGES.length){$('#v-game').hidden=true;$('#v-clear').hidden=false;$('#v-clear').focus();try{localStorage.removeItem('sde_vault')}catch(_){}return}
  $('#v-in').removeAttribute('aria-invalid');$('#v-msg').textContent='扉がひとつ開きました。';setTimeout(draw,700);
 }else{$('#v-msg').textContent='扉は動きません。ヒントを読み直して、もう一度入力してください。';$('#v-in').setAttribute('aria-invalid','true');$('#v-in').focus();}
});
$('#v-reset').addEventListener('click',()=>{k=0;try{localStorage.removeItem('sde_vault')}catch(e){}$('#v-game').hidden=false;$('#v-clear').hidden=true;draw();});
draw();
})();
