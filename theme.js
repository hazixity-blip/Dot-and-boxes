(function(){
const s=document.createElement('style');
s.textContent=`
@import url('https://fonts.googleapis.com/css2?family=Fredoka:wght@500;700&display=swap');
:root:root{--bg:#1d1540;--fg:#fff;--muted:#c9bfe8;--line:#6a58b0;--card:#33265f;--p1:#4fc3ff;--p2:#ffa33a;color-scheme:dark}
html{background:#160f2e}
body{font-family:Fredoka,system-ui,sans-serif;background:radial-gradient(circle at 20% 0,#6a3fc0 0,transparent 45%),radial-gradient(circle at 90% 100%,#b8336a 0,transparent 45%),#160f2e;color:#fff}
h1{font-size:28px;line-height:1.15;color:#ffd54a;text-shadow:0 3px 0 #a3541b,0 8px 14px #0008}
button{border:0;border-radius:14px;font-weight:700;color:#fff;background:linear-gradient(#6b52b5,#48348a);box-shadow:0 4px 0 #261a52,0 7px 10px #0006,inset 0 1px 0 #fff5}
button:active{transform:translateY(3px);box-shadow:0 1px 0 #261a52}
button.sel,#again{background:linear-gradient(#ffe27a,#f0a81c);color:#3b2200;box-shadow:0 4px 0 #9a5f08,0 7px 10px #0006}
input{border-radius:12px;box-shadow:inset 0 2px 5px #0008}
.pill{border:2px solid #fff2;border-radius:18px;background:linear-gradient(#4c3a8a,#2a1d57);box-shadow:0 5px 10px #0008,inset 0 1px 0 #fff4}
.pill.on{border-color:currentColor;box-shadow:0 0 16px currentColor;transform:scale(1.06)}
#status{background:#0006;border-radius:20px;padding:3px 16px}
#stage svg,body>svg{filter:drop-shadow(0 14px 14px #000a)}
#stage>svg{box-sizing:border-box;border:7px solid #8a5230;border-radius:24px;background:#33265f;box-shadow:0 0 0 3px #d39a5b}
#stage circle[fill^="var(--p"]{filter:drop-shadow(0 4px 2px #0009);stroke:#fff}
.grid{gap:16px}
.grid a.card{border:0;border-radius:22px;color:#fff;background:var(--t);box-shadow:0 6px 0 #0006,0 12px 18px #0007,inset 0 2px 0 #fff6;text-shadow:0 2px 0 #0005;transition:transform .15s}
.grid a.card:active{transform:translateY(4px)}
.card span{font-size:52px;filter:drop-shadow(0 6px 4px #0007)}
.card small{color:#fffd}
.card:nth-child(6n+1){--t:linear-gradient(150deg,#ff6b6b,#b5243f)}
.card:nth-child(6n+2){--t:linear-gradient(150deg,#4d8dff,#2442a8)}
.card:nth-child(6n+3){--t:linear-gradient(150deg,#3cc47c,#11704f)}
.card:nth-child(6n+4){--t:linear-gradient(150deg,#ffb238,#c96a08)}
.card:nth-child(6n+5){--t:linear-gradient(150deg,#b46cff,#6228b0)}
.card:nth-child(6n){--t:linear-gradient(150deg,#22c1d6,#0b6f8f)}`;
document.head.appendChild(s);
})();
window.hub=function(code){
  const here=location.pathname.split('/').pop(),r=firebase.database().ref('dab-rooms/hub'+code);
  try{sessionStorage.setItem('room',code)}catch(e){}
  r.set(here);
  r.on('value',x=>{const v=x.val();if(v&&v!==here&&/^[a-z0-9]+\.html$/.test(v))location.href=v+'?room='+code});
};
(function(){
  const add=(t,a)=>{const e=document.createElement(t);Object.assign(e,a);document.head.appendChild(e)};
  add('link',{rel:'manifest',href:'manifest.json'});add('link',{rel:'apple-touch-icon',href:'icon.png'});
  let room;try{room=sessionStorage.getItem('room')}catch(e){}
  if(room)document.querySelectorAll('.grid a.card').forEach(a=>{if(!/dots/.test(a.href))a.href+='?room='+room});
  const send=document.getElementById('csend'),msgs=document.getElementById('msgs'),btn=document.getElementById('chatBtn');
  if(!send)return;
  const E=['👏','😂','😮','😭','🔥'],bar=document.createElement('div');bar.className='row';
  E.forEach(x=>{const b=document.createElement('button');b.textContent=x;b.onclick=()=>{if(btn.hidden)return;const i=document.getElementById('cin'),old=i.value;i.value=x;send.click();i.value=old};bar.appendChild(b)});
  const show=()=>{bar.hidden=btn.hidden};show();new MutationObserver(show).observe(btn,{attributes:true});
  btn.parentNode.after(bar);
  const start=Date.now();
  new MutationObserver(l=>{if(Date.now()-start<2500)return;l.forEach(m=>m.addedNodes.forEach(n=>{const x=E.find(e=>n.textContent.endsWith(e));if(!x)return;
    const f=add2(x);f.animate([{transform:'translateY(0) scale(1)',opacity:1},{transform:'translateY(-50vh) scale(2)',opacity:0}],1600).onfinish=()=>f.remove()}))}).observe(msgs,{childList:true});
  function add2(x){const f=document.createElement('div');f.textContent=x;f.style.cssText='position:fixed;left:45%;bottom:20%;font-size:48px;z-index:30;pointer-events:none';document.body.appendChild(f);return f}
})();
(function(){
  let ac;
  const S={tap:[500,.05],hop:[700,.06],roll:[180,.3],drop:[140,.15],win:[880,.5]};
  window.sfx=n=>{try{
    ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume();
    const [f,d]=S[n],o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;
    o.type=n==='roll'?'sawtooth':'triangle';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(n==='win'?f*2:f/2,t+d);
    g.gain.setValueAtTime(.15,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d);
    if(navigator.vibrate)navigator.vibrate(n==='win'?[80,50,150]:n==='roll'?60:10);
  }catch(e){}};
  addEventListener('pointerdown',e=>{if(e.target.closest('button,svg,.cd,.card'))sfx('tap')});
  const st=document.getElementById('status');
  if(!st)return;
  let won=false;
  new MutationObserver(()=>{const w=/win/i.test(st.textContent)&&!/Computer/.test(st.textContent);
    if(w&&!won){sfx('win');for(let i=0;i<70;i++){const c=document.createElement('i');
      c.style.cssText=`position:fixed;top:-12px;left:${Math.random()*100}%;width:9px;height:14px;z-index:50;pointer-events:none;background:hsl(${Math.random()*360} 90% 60%)`;
      document.body.appendChild(c);c.animate([{transform:'none'},{transform:`translate(${Math.random()*160-80}px,105vh) rotate(${Math.random()*900}deg)`}],{duration:1500+Math.random()*1500,fill:'forwards'}).onfinish=()=>c.remove()}}
    won=w}).observe(st,{childList:true,characterData:true,subtree:true});
})();
(function(){
const H={
dots:'Take turns drawing one line. Close a box to score it and play again. Most boxes wins.',
tictactoe:'Take turns. First to get three in a row wins.',
connect4:'Drop discs into a column. First to line up four wins.',
uno:'Play a card matching the colour, number or symbol of the top card, or a wild card. Can’t play? Draw. First to empty their hand wins.',
snakes:'Tap Roll. Ladders take you up and snakes take you down. A 6 rolls again. Reach 100 exactly.',
ludo:'Roll a 6 to bring a pawn out, then tap a pawn to move it. Land on a rival to send them home (stars are safe). Get all four pawns home.',
checkers:'Move diagonally. Jump rivals to capture; jumps are compulsory. Reach the far side to become a king.',
morris:'Place 9 pieces, then slide them. Three in a row removes a rival piece. Win by leaving them 2 pieces or no moves.',
solitaire:'Tap a peg, then an empty hole two steps away. The jumped peg is removed. Try to leave only one.',
cricket:'Both pick 1 to 6. Different numbers: the batter scores their number. Same number: out. The second batter chases.',
travel:'Roll and follow the route. Picture spaces move you forward, back or make you miss a turn. First to the end wins.',
drive:'Roll and drive the road. Picture spaces speed you up or slow you down. First to the finish wins.',
money:'Roll and collect or pay money on picture spaces. Finishing gives ₹200. The richest player wins.',
party:'Create a room and invite friends. The first player starts Bingo (2–10) or King, Minister, Thief, Soldier (4).'};
const page=location.pathname.split('/').pop().replace('.html','');
const css=document.createElement('style');
css.textContent=`
body{height:auto!important;min-height:100dvh;overflow:auto!important;padding-bottom:24px!important}
#stage{flex:none!important;min-height:min(105vw,500px)!important;flex-direction:column!important;width:100%!important;max-width:460px!important}
#stage>svg{height:auto!important;aspect-ratio:1;width:100%!important}
body #stage{${page==='uno'?'background:radial-gradient(ellipse at 50% 40%,#5a3fa8,#241752 75%)!important;border:4px solid #d39a5b!important;border-radius:28px!important;min-height:440px!important;box-shadow:0 12px 24px #0009!important':''}}
.roll{font-size:22px;padding:10px 44px;margin-top:12px;background:linear-gradient(#ffe27a,#f0a81c)!important;color:#3b2200!important}
.roll:disabled{opacity:.4}
button{min-height:42px}
.pill::before{content:'🦊';font-size:24px;margin-right:6px}.pill+.pill::before{content:'🐼'}
.info{position:fixed;top:8px;right:10px;width:42px;border-radius:50%;z-index:25;font-size:20px}
.sheet{position:fixed;inset:auto 0 0;background:#33265f;border-radius:24px 24px 0 0;padding:20px;z-index:60;box-shadow:0 -10px 30px #000a;font-size:17px;line-height:1.5;text-align:center}`;
document.head.appendChild(css);
// mode buttons sit under the title so they are never off screen
const mode=document.getElementById('mAI'),st=document.getElementById('stage');
if(mode&&st){st.before(mode.parentNode);const o=document.getElementById('onl');if(o)st.before(o)}
if(!H[page])return;
const i=document.createElement('button');i.textContent='ℹ️';i.className='info';i.setAttribute('aria-label','How to play');document.body.appendChild(i);
i.onclick=()=>{if(document.querySelector('.sheet'))return;const s=document.createElement('div');s.className='sheet';s.innerHTML='<b>How to play</b><p>'+H[page]+'</p><button>Got it</button>';s.querySelector('button').onclick=()=>s.remove();document.body.appendChild(s)};
})();
