(function(){
const css=document.createElement('style');
css.textContent=`
body{height:100dvh!important;min-height:0!important;overflow:hidden!important;padding:6px!important;background:radial-gradient(ellipse at 50% 45%,#d8432f,#7d1220 60%,#3a0712)!important}
h1,body>a,#cpu+.row .lbl{display:none!important}
#status{margin:2px 50px;z-index:3;font-size:15px}
body #stage{flex:1 1 0!important;min-height:0!important;background:none!important;border:0!important;box-shadow:none!important;justify-content:space-between!important;padding:0!important;max-width:520px!important;overflow:visible!important}
body.playing:not(.menu) #mAI,body.playing:not(.menu) #again,body.playing:not(.menu) #mOn,body.playing:not(.menu) #cpu,body.playing:not(.menu) #onl{display:none!important}
.opps{width:100%;flex-wrap:wrap;justify-content:space-around;gap:6px!important;min-height:120px;align-items:flex-start}
.opp{font-size:12px;padding:4px 6px!important;border-radius:16px}
.opps.few .opp:not(:only-child){margin-top:44px}.opps.few .opp:nth-child(2):nth-last-child(2){margin-top:0}
.opp.on{box-shadow:0 0 0 3px #ffd54a,0 0 22px #ffd54a!important}
.mid{position:relative;display:flex;justify-content:center;align-items:center;gap:18px;padding:18px;border-radius:50%;background:radial-gradient(ellipse,#0005,transparent 70%)}
body .hand{overflow:visible!important;width:100%;background:none!important;justify-content:center!important;flex-wrap:nowrap;min-height:150px;align-items:flex-end;padding:0 0 14px!important}
body .hand .cd{flex:none;width:72px;height:108px;margin-left:var(--ov)!important;transform-origin:50% 160%;transform:rotate(var(--r)) translateY(var(--y,0px))!important}
body .hand .cd:first-child{margin-left:0!important}
body .hand .cd.ok{--y:-22px}
.pick{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);display:grid!important;grid-template-columns:1fr 1fr;gap:6px!important;z-index:30;padding:0}
.pick button{width:110px!important;height:110px!important;border-radius:8px!important}
.pick button:nth-child(1){border-top-left-radius:100%!important}.pick button:nth-child(2){border-top-right-radius:100%!important}
.pick button:nth-child(3){border-bottom-left-radius:100%!important}.pick button:nth-child(4){border-bottom-right-radius:100%!important}
.fab{position:fixed;z-index:35;width:52px;height:52px;border-radius:50%;font-size:22px;padding:0}
#chat{z-index:50!important;position:fixed!important;left:8px!important;right:8px!important;bottom:8px!important;top:auto!important;height:55dvh!important;width:auto!important}
#chat[hidden]{display:none!important}`;
document.head.appendChild(css);
const fab=(t,style,fn)=>{const b=document.createElement('button');b.className='fab';b.innerHTML=t;b.style.cssText=style;b.onclick=fn;document.body.appendChild(b);return b};
fab('☰','top:8px;left:10px',()=>document.body.classList.toggle('menu'));
const chat=fab('💬','right:10px;bottom:170px',()=>{
  if(E.mode==='on'&&E.chatRef)$('chatBtn').click();
  else{document.body.classList.add('menu');toast('Chat works online: tap Online, then Invite friends')}});
new MutationObserver(()=>chat.textContent=$('chatBtn').textContent||'💬').observe($('chatBtn'),{childList:true});
const shout=fab('UNO!','left:10px;bottom:170px;background:#ffd54a;color:#a10f1f;font-size:16px',()=>{
  window.sfx&&sfx('win');toast('UNO! 📣');if(E.mode==='on'&&E.chatRef)E.chatRef.push({u:uid,n:myName()||'Player '+E.me,m:'UNO! 📣',t:Date.now()})});
const bar=[...document.querySelectorAll('.row')].find(r=>r.textContent.includes('👏'));if(bar)$('chat').appendChild(bar);
const base=render;let prevTop=null,prevN=0,prevTurn=0;
const fly=(el,from,delay=0)=>{if(!el||!from)return;const a=el.getBoundingClientRect(),own=getComputedStyle(el).transform;
  el.animate([{transform:`translate(${from.left-a.left}px,${from.top-a.top}px) rotate(-180deg) scale(.6)`},{transform:own}],{duration:450,delay,easing:'ease-out',fill:'backwards'})};
window.render=function(){
  const st=$('stage'),oldHand=st.querySelectorAll('.hand .cd').length,oppsOld=[...st.querySelectorAll('.opp')].map(e=>e.getBoundingClientRect());
  base();
  const s=E.state;document.body.classList.toggle('playing',!!s&&!s.over);
  const opps=st.querySelector('.opps');if(opps)opps.classList.toggle('few',opps.children.length<4);
  const hand=[...st.querySelectorAll('.hand .cd')],n=hand.length,w=Math.min(st.clientWidth,520)-56;
  const ov=n>1?Math.min(-20,(w-78*n)/(n-1)):0;
  hand.forEach((c,i)=>{c.style.setProperty('--ov',ov+'px');c.style.setProperty('--r',(i-(n-1)/2)*Math.min(6,30/n)+'deg')});
  shout.hidden=!s||s.over||n>2||!n;
  if(!s){prevTop=null;prevN=0;return}
  const pile=st.querySelector('[data-act=draw]'),from=pile&&pile.getBoundingClientRect(),top=st.querySelector('.cd.big'),key=s.disc.length+s.disc[s.disc.length-1];
  if(prevTop===null){hand.forEach((c,i)=>fly(c,from,i*120));window.sfx&&sfx('roll')}
  else{
    if(key!==prevTop){const me=myIdx(),i=prevTurn-(me>=0&&prevTurn>me?1:0);
      fly(top,prevTurn===me?{left:innerWidth/2-36,top:innerHeight-140}:oppsOld[i]);window.sfx&&sfx('drop')}
    if(n>oldHand&&oldHand)hand.slice(oldHand).forEach((c,i)=>fly(c,from,i*150));
  }
  if(top)top.style.animation='none';
  prevTop=key;prevTurn=s.turn;prevN=n;
};
render();
})();
