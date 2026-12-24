(function(){
const s=document.createElement('style');
s.textContent=`
@import url('https://fonts.googleapis.com/css2?family=Fredoka:wght@500;700&display=swap');
:root:root{--bg:#f5f0e8;--fg:#2e2a26;--muted:#7d7468;--line:#ddd2c2;--card:#fffdf9;--p1:#3d8b83;--p2:#c46f4e;--R:#c0584c;--Y:#d9b04a;--G:#5a9a6b;--B:#5278ae;--t1:#dfe9e0;--t2:#efe3cf;--t3:#f0dcd5;--t4:#dbe5ea;--t5:#e4dfee;--t6:#f1ead0;color-scheme:light}
@media (prefers-color-scheme:dark){:root:root{--bg:#1f1d1a;--fg:#eee8de;--muted:#a39a8d;--line:#463f37;--card:#2a2723;--p1:#6fb8ae;--p2:#e0926f;--t1:#2d3a32;--t2:#3a3329;--t3:#3d2f2b;--t4:#2b3640;--t5:#342f40;--t6:#3b3826;color-scheme:dark}}
html{background:var(--bg)}
body{font-family:Fredoka,system-ui,sans-serif;background:var(--bg);color:var(--fg)}
h1{font-size:24px;line-height:1.15;color:var(--fg);text-shadow:none}
a{color:var(--muted)}
button{border:1.5px solid var(--line);border-radius:12px;font-weight:600;color:var(--fg);background:var(--card);box-shadow:none}
button:active{transform:scale(.97);box-shadow:none}
button.sel,[data-act=start]{background:var(--fg);color:var(--bg);border-color:var(--fg);box-shadow:none}
#again{background:var(--p1);color:#fff;border-color:var(--p1);box-shadow:none}
input{border-radius:12px;box-shadow:none;border:1.5px solid var(--line);background:var(--card);color:var(--fg)}
.pill{border:1.5px solid var(--line);border-radius:16px;background:var(--card);box-shadow:none}
.pill.on{border:2.5px solid currentColor;box-shadow:none;transform:none}
#status{background:none;padding:3px 8px}
#stage svg,body>svg{filter:none}
#stage>svg,body>svg{box-sizing:border-box;border:2px solid var(--line);border-radius:18px;background:var(--card);box-shadow:none}
body>svg{flex:none!important;height:auto!important;aspect-ratio:1;width:100%;max-width:440px}
#stage circle[fill^="var(--p"]{filter:none;stroke:none}
.grid{gap:12px}
.grid a.card{border:0;border-radius:20px;color:var(--fg);background:var(--t);box-shadow:none;text-shadow:none;transition:transform .15s}
.grid a.card:active{transform:scale(.97)}
.card span{font-size:46px;filter:none}
.card small{color:var(--muted)}
.card:nth-child(6n+1){--t:var(--t1)}
.card:nth-child(6n+2){--t:var(--t2)}
.card:nth-child(6n+3){--t:var(--t3)}
.card:nth-child(6n+4){--t:var(--t4)}
.card:nth-child(6n+5){--t:var(--t5)}
.card:nth-child(6n){--t:var(--t6)}`;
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
body #stage{${page==='uno'?'background:none!important;border:0!important;box-shadow:none!important':''}}
.roll{font-size:22px;padding:10px 44px;margin-top:12px;background:var(--p1)!important;color:#fff!important}
.roll:disabled{opacity:.4}
button{min-height:42px}
${page==='connect4'?'#stage>svg>rect:first-child{display:none}':''}
.pill::before{content:'🦊';font-size:24px;margin-right:6px}.pill+.pill::before{content:'🐼'}
.info{position:fixed;top:8px;right:10px;width:36px;height:36px;padding:0;border-radius:50%;z-index:25;font-size:17px}
.sheet{position:fixed;inset:auto 0 0;background:var(--card);border:1.5px solid var(--line);border-radius:24px 24px 0 0;padding:20px;z-index:60;font-size:17px;line-height:1.5;text-align:center}`;
document.head.appendChild(css);
// mode buttons sit under the title so they are never off screen
const mode=document.getElementById('mAI'),st=document.getElementById('stage');
if(mode&&st){st.before(mode.parentNode);const o=document.getElementById('onl');if(o)st.before(o)}
if(!H[page])return;
const i=document.createElement('button');i.textContent='ℹ️';i.className='info';i.setAttribute('aria-label','How to play');document.body.appendChild(i);
i.onclick=()=>{if(document.querySelector('.sheet'))return;const s=document.createElement('div');s.className='sheet';s.innerHTML='<b>How to play</b><p>'+H[page]+'</p><button>Got it</button>';s.querySelector('button').onclick=()=>s.remove();document.body.appendChild(s)};
})();
