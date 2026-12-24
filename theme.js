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
