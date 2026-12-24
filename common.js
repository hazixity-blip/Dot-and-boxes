(function(){
const FB={apiKey:"AIzaSyDdRiN0tQz0jEI3Z4imipK1M7bi55gEsug",authDomain:"dot-and-bo.firebaseapp.com",databaseURL:"https://dot-and-bo-default-rtdb.asia-southeast1.firebasedatabase.app",projectId:"dot-and-bo",storageBucket:"dot-and-bo.firebasestorage.app",messagingSenderId:"1027619556108",appId:"1:1027619556108:web:97735d397beb929eeb5729"};
const css=`:root{--bg:#faf8f4;--fg:#26231f;--muted:#7a746b;--line:#d9d3c8;--p1:#2f6fed;--p2:#f0782c;--card:#fff}
@media (prefers-color-scheme:dark){:root{--bg:#1c1b19;--fg:#f1ede6;--muted:#a29b8f;--line:#4a463f;--p1:#6e9bff;--p2:#ff9a58;--card:#262421}}
[hidden]{display:none!important}
body{margin:0;background:var(--bg);color:var(--fg);font-family:system-ui,-apple-system,"Segoe UI",sans-serif;display:flex;flex-direction:column;align-items:center;padding:8px 12px;box-sizing:border-box;height:100dvh;overflow:hidden}
#app{display:contents}
a{color:var(--muted)}
h1{font-size:18px;margin:0 0 2px}
.sub{color:var(--muted);font-size:12px;margin:0 0 6px;text-align:center}
.score{display:flex;gap:10px;margin-bottom:4px}
.pill{background:var(--card);border:2px solid var(--line);border-radius:12px;padding:4px 14px;font-weight:600;min-width:96px;text-align:center;font-size:14px}
.pill.on{border-color:currentColor}
.p1{color:var(--p1)}.p2{color:var(--p2)}
.pill b{display:block;font-size:20px}
#status{min-height:20px;font-weight:600;margin:2px 0 4px;font-size:15px;text-align:center}
#stage{flex:1 1 0;min-height:0;width:100%;max-width:440px;display:flex;align-items:center;justify-content:center}
.row{display:flex;gap:6px;margin-top:6px;flex-wrap:wrap;justify-content:center;align-items:center}
.lbl{color:var(--muted);font-size:13px}
button,input{font:inherit;background:var(--card);color:var(--fg);border:2px solid var(--line);border-radius:10px;padding:6px 12px}
button{cursor:pointer}
button.sel{border-color:var(--fg)}
#toast{position:fixed;top:calc(env(safe-area-inset-top,0px) + 10px);left:50%;transform:translateX(-50%);background:var(--fg);color:var(--bg);padding:8px 16px;border-radius:20px;font-weight:600;font-size:14px;z-index:20;max-width:90vw;text-align:center}
#chat{position:fixed;left:0;right:0;bottom:0;height:50dvh;max-width:440px;margin:0 auto;background:var(--card);border:2px solid var(--line);border-radius:14px 14px 0 0;display:flex;flex-direction:column;padding:8px;box-sizing:border-box;z-index:10}
#msgs{flex:1;overflow-y:auto;font-size:14px;display:flex;flex-direction:column;gap:4px}
.crow{display:flex;gap:6px;margin-top:6px}
#cin{flex:1;width:auto}
.pulse{animation:pulse 1s ease-in-out infinite}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}`;
const sty=document.createElement('style');sty.textContent=css;document.head.appendChild(sty);
const $=id=>document.getElementById(id);
const rnd=()=>Math.random().toString(36).slice(2,8);
let uid='';
try{uid=localStorage.getItem('dab-uid')||'';if(!uid){uid=rnd()+rnd();localStorage.setItem('dab-uid',uid)}}catch(e){}
if(!uid)uid=rnd()+rnd();
let G=null;
const COL=['#4fc3ff','#ffa33a','#7bd389','#ff7b9c','#c59bff','#ffe066','#4ee0d0','#ff6b5e','#b8d94a','#f2f2f2'],FACES=['🦊','🐼','🐶','🐱','🐸','🐵','🐯','🐰','🐨','🦁'];
const seats=d=>Math.max(2,[1,2,3,4,5,6,7,8,9,10].filter(k=>uidAt(d,k)).length);
const size=()=>E.mode==='on'?Math.max(seats(E.info),(E.state&&E.state.n)||2):(E.state&&E.state.n)||2;
let count=2;
const E={mode:'ai',state:null,ref:null,me:0,room:null,info:{},prevP2:null,presMe:0,chatRef:null,connRef:null,unread:0,w:[0,0,0],first:1,waiting:false,toastT:null,aiT:null};
const myName=()=>$('nick').value.trim().slice(0,12);
function toast(t){const el=$('toast');el.textContent=t;el.hidden=false;clearTimeout(E.toastT);E.toastT=setTimeout(()=>{el.hidden=true},3500)}
const uidAt=(d,k)=>d[(k<3?'p':'x')+k];
const teamOf=(d,t)=>[1,2,3,4,5,6,7,8,9,10].filter(k=>(k%2?1:2)===t&&uidAt(d,k));
const upNext=(d,t)=>{const m=teamOf(d,t);return m[(d['tc'+t]||0)%(m.length||1)]};
const seatName=k=>E.info[(k<3?'p':'x')+k+'n']||'Player '+k;
function pname(t){
  if(G.multi){
    if(E.mode==='ai')return t===1?'You':'Computer';
    if(E.mode==='on')return E.me===t?'You':seatName(t);
    return 'Player '+t;
  }
  if(E.mode==='on'&&teamOf(E.info,t).length>1)return (E.me===t?'Your team':'Team '+t)+' ('+teamOf(E.info,t).length+')';
  if(E.mode==='ai')return t===1?'You':'Computer';
  if(E.mode==='on'){
    if(E.me===t)return 'You';
    const n=E.info['p'+t+'n'];
    if(!n)return t===2&&!E.info.p2?'Waiting…':'Player '+t;
    return n+(E.info['p'+t+'on']===false&&E.info['p'+t]?' (away)':'');
  }
  return 'Player '+t;
}
function canPlay(){
  const s=E.state;
  if(!s||s.over)return false;
  if(E.mode==='ai')return s.turn===1;
  if(E.mode==='on')return !!E.ref&&E.me>0&&E.me===s.turn&&!E.waiting&&(G.multi||upNext(E.info,s.turn)===E.seat);
  return true;
}
function statusText(){
  const s=E.state,on=E.mode==='on';
  if(s.over){
    let t;
    if(!s.winner)t='It’s a draw!';
    else if(E.mode==='ai')t=s.winner===1?'You win! 🎉':'Computer wins this one.';
    else if(on&&E.me)t=s.winner===E.me?'You win! 🎉':pname(s.winner)+' wins this one.';
    else t=(on?pname(s.winner):'Player '+s.winner)+' wins! 🎉';
    return t+(on&&E.me?' Tap New game for a rematch.':' Tap New game.');
  }
  if(on){
    if(!E.ref)return 'Tap “Invite a friend” to start';
    if(E.waiting)return 'Waiting for a friend to join…';
    if(!E.me)return 'Watching the game';
    const k=G.multi?s.turn:upNext(E.info,s.turn);return k===E.seat?'Your turn':seatName(k)+'’s turn'+(!G.multi&&s.turn===E.me?' (your team)':'');
  }
  if(E.mode==='ai')return s.turn===1?'Your turn':'Computer is thinking…';
  return 'Player '+s.turn+'’s turn';
}
function render(){
  const s=E.state;
  if(!s)return;
  const N=G.multi?size():2;
  $('score').innerHTML=Array.from({length:N},(_,k)=>{const t=k+1,w=E.mode==='on'?E.info['w'+t]||0:E.w[t];
    return '<div class="pill'+(!s.over&&s.turn===t?' on':'')+'" data-f="'+FACES[k]+'" style="color:'+COL[k]+'"><span></span><b>'+w+'</b></div>'}).join('');
  [...$('score').children].forEach((el,k)=>el.firstChild.textContent=pname(k+1));
  if($('count'))$('count').hidden=E.mode!=='2p';
  $('status').textContent=statusText();
  $('status').style.color=s.over?'var(--fg)':(E.mode==='on'&&(!E.ref||E.waiting||!E.me)?'var(--muted)':COL[s.turn-1]);
  G.render(s,canPlay(),$('stage'));
  ['mAI','m2','mOn'].forEach(id=>{const m=id==='mAI'?'ai':id==='m2'?'2p':'on';$(id).classList.toggle('sel',E.mode===m)});
  $('onl').hidden=E.mode!=='on';
}
function setLocal(ns){
  const was=E.state&&E.state.over;
  E.state=ns;
  if(ns.over&&!was&&ns.winner>0)E.w[ns.winner]++;
  render();
  if(E.mode==='ai'&&!ns.over&&ns.turn!==1){clearTimeout(E.aiT);E.aiT=setTimeout(aiMove,550)}
}
function aiMove(){
  const s=E.state;
  if(E.mode!=='ai'||!s||s.over||s.turn===1)return;
  const mv=G.ai(s,s.turn);
  const ns=G.apply(s,mv,s.turn);
  if(ns)setLocal(ns);
}
E.play=function(move){
  const s=E.state;
  if(!canPlay())return;
  if(E.mode==='on'){
    E.ref.transaction(cur=>{
      if(!cur||!cur.st)return cur;
      let x;try{x=JSON.parse(cur.st)}catch(e){return}
      if(x.over||x.turn!==E.me||(!G.multi&&upNext(cur,x.turn)!==E.seat))return;
      if(G.multi&&!G.fixed)x.n=Math.max(x.n||2,seats(cur));
      const ns=G.apply(x,move,E.me);
      if(ns&&ns.turn!==x.turn)cur["tc"+x.turn]=(cur["tc"+x.turn]||0)+1;
      if(!ns)return;
      cur.st=JSON.stringify(ns);cur.seq=(cur.seq||0)+1;
      if(ns.over&&ns.winner>0)cur['w'+ns.winner]=(cur['w'+ns.winner]||0)+1;
      return cur;
    });
  }else{
    const ns=G.apply(s,move,s.turn);
    if(ns)setLocal(ns);
  }
};
function newGame(){
  if(E.mode==='on'){
    if(!E.ref||!E.me)return;
    E.ref.transaction(cur=>{
      if(!cur)return cur;
      const N=G.multi?seats(cur):2;
      cur.first=(cur.first||N)%N+1;
      cur.st=JSON.stringify(G.newState(cur.first,N));cur.seq=(cur.seq||0)+1;
      return cur;
    });
  }else{
    const N=G.multi&&E.mode==='2p'?count:2;
    E.first=E.first%N+1;
    clearTimeout(E.aiT);
    E.state=null;
    setLocal(G.newState(E.first,N));
  }
}
function setPresence(){
  if(!E.ref||E.me<1||E.seat>2)return;
  const f=E.ref.child('p'+E.me+'on');
  f.set(true);f.onDisconnect().set(false);
}
function chatStart(){
  E.chatRef=firebase.database().ref('dab-rooms/'+G.key+E.room+'_chat');
  E.chatRef.limitToLast(40).on('child_added',snap=>{
    const m=snap.val()||{};
    const el=document.createElement('div'),b=document.createElement('b');
    b.textContent=String(m.n||'?').slice(0,12)+': ';
    el.appendChild(b);el.appendChild(document.createTextNode(String(m.m||'').slice(0,200)));
    $('msgs').appendChild(el);$('msgs').scrollTop=1e9;
    if($('chat').hidden&&m.u!==uid){E.unread++;updChat()}
  });
}
function updChat(){$('chatBtn').textContent='💬'+(E.unread?' '+E.unread:'')}
function sendChat(){
  const t=$('cin').value.trim().slice(0,200);
  if(!t||!E.chatRef)return;
  E.chatRef.push({u:uid,n:myName()||(E.me===1?'Player 1':'Friend'),m:t,t:firebase.database.ServerValue.TIMESTAMP});
  $('cin').value='';
}
function leave(){
  clearTimeout(E.aiT);
  if(E.ref){try{E.ref.off()}catch(e){}}
  if(E.connRef){try{E.connRef.off()}catch(e){}}
  if(E.chatRef){try{E.chatRef.off()}catch(e){}}
  E.ref=null;E.connRef=null;E.chatRef=null;E.me=0;E.room=null;E.info={};E.prevP2=null;E.presMe=0;E.unread=0;E.waiting=false;
  $('chatBtn').hidden=true;$('chat').hidden=true;$('msgs').innerHTML='';updChat();
}
function join(code){
  if(!window.firebase){$('oinfo').textContent='Could not load Firebase.';return}
  leave();
  E.room=(code||'').toLowerCase().replace(/[^a-z0-9]/g,'')||rnd().slice(0,4);
  try{
    if(!firebase.apps.length)firebase.initializeApp(FB);
    E.ref=firebase.database().ref('dab-rooms/'+G.key+E.room);
  }catch(e){$('oinfo').textContent='Could not connect.';return}
  $('oinfo').textContent='Connected.';
  $('chatBtn').hidden=false;
  const nmx=myName();
  E.ref.transaction(cur=>{
    if(!cur)return {p1:uid,p1n:nmx||'Player 1',p2:'',p2n:'',first:1,seq:0,st:JSON.stringify(G.newState(1))};
    if(cur.p1===uid){if(nmx)cur.p1n=nmx;return cur}
    if(cur.p2===uid){if(nmx)cur.p2n=nmx;return cur}
    for(let k=3;k<=10;k++)if(cur['x'+k]===uid){if(nmx)cur['x'+k+'n']=nmx;return cur}
    if(!cur.p2){cur.p2=uid;cur.p2n=nmx||'Friend';return cur}
    for(let k=3;k<=10;k++)if(!cur['x'+k]){cur['x'+k]=uid;cur['x'+k+'n']=nmx||'Player '+k;return cur}
    return cur;
  });
  E.ref.on('value',snap=>{
    const d=snap.val();
    if(!d)return;
    E.info=d;
    E.seat=[1,2,3,4,5,6,7,8,9,10].find(k=>uidAt(d,k)===uid)||0;
    E.me=!E.seat?0:G.multi?E.seat:(E.seat%2?1:2);
    E.waiting=!d.p2;
    if(E.me>0&&E.presMe!==E.me){E.presMe=E.me;setPresence()}
    if(E.prevP2===null){if(E.me===2)toast('Connected to '+(d.p1n||'your friend')+'’s game')}
    else if(!E.prevP2&&d.p2&&E.me===1)toast((d.p2n||'Your friend')+' joined! Game on 🎉');
    E.prevP2=!!d.p2;
    const nz=t=>d['p'+t+'n']||(t===1?'Player 1':'Friend');
    $('oinfo').textContent=(d.w1||d.w2)?'Wins: '+nz(1)+' '+(d.w1||0)+' – '+(d.w2||0)+' '+nz(2):'Connected.';
    let s=null;try{s=JSON.parse(d.st)}catch(e){}
    if(s&&(!G.valid||G.valid(s)))E.state=s;
    render();
  });
  E.connRef=firebase.database().ref('.info/connected');
  E.connRef.on('value',x=>{if(x.val())setPresence()});
  setTimeout(()=>window.hub&&hub(E.room));
  chatStart();
  render();
}
function invite(){
  const url=location.origin+location.pathname+'?room='+E.room;
  if(navigator.share){navigator.share({title:G.title,text:'Play '+G.title+' with me!',url:url}).catch(()=>{});$('oinfo').textContent='Send the link to your friend.'}
  else if(navigator.clipboard){navigator.clipboard.writeText(url).then(()=>{$('oinfo').textContent='Link copied! Send it to your friend.'},()=>{$('oinfo').textContent=url})}
  else $('oinfo').textContent=url;
}
function setMode(m){
  leave();E.mode=m;E.w=Array(11).fill(0);E.first=1;
  E.state=null;
  setLocal(G.newState(1,G.multi&&m==='2p'?count:2));
}
E.start=function(g){
  G=g;
  document.title=G.title;
  $('app').innerHTML='<a href="index.html" style="font-size:13px;text-decoration:none">← All games</a>'+
  '<h1>'+G.title+'</h1><p class="sub">'+G.help+'</p>'+
  '<div class="score" id="score" style="flex-wrap:wrap;justify-content:center"></div>'+
  (G.multi?'<select id="count" aria-label="Number of players">'+[2,3,4,5,6,7,8,9,10].map(n=>'<option value="'+n+'"'+(n===count?' selected':'')+'>'+n+' players</option>').join('')+'</select>':'')+
  '<style>.pill[data-f]::before{content:attr(data-f)!important}</style>'+
  '<div id="status"></div><div id="stage"></div>'+
  '<div class="row" id="onl" hidden><input id="nick" maxlength="12" placeholder="Your name" aria-label="Your name" style="width:100px"><button id="join">Invite friends</button><button id="chatBtn" hidden>💬</button><span class="lbl" id="oinfo"></span></div>'+
  '<div class="row">'+(G.ai?'<button id="mAI">vs Computer</button>':'<button id="mAI" hidden></button>')+'<button id="m2">2–10 Players</button><button id="mOn">Online (2–10)</button><button id="again">New game</button></div>'+
  '<div id="toast" hidden></div>'+
  '<div id="chat" hidden><div class="crow" style="margin:0 0 6px;justify-content:space-between"><b>Chat</b><button id="chatClose" style="padding:2px 10px">✕</button></div><div id="msgs"></div><div class="crow"><input id="cin" maxlength="200" placeholder="Type a message"><button id="csend">Send</button></div></div>';
  try{$('nick').value=localStorage.getItem('dab-name')||''}catch(e){}
  if(G.multi)$('count').onchange=e=>{count=+e.target.value;setMode('2p')};
  $('mAI').onclick=()=>setMode('ai');
  $('m2').onclick=()=>setMode('2p');
  $('mOn').onclick=()=>setMode('on');
  $('again').onclick=newGame;
  $('join').onclick=()=>{if(!E.ref)join(rnd().slice(0,4));if(E.ref)invite()};
  $('nick').addEventListener('change',()=>{
    const n=myName();
    try{localStorage.setItem('dab-name',n)}catch(e){}
    if(E.ref&&E.seat>0)E.ref.child((E.seat<3?'p':'x')+E.seat+'n').set(n||(E.me===1?'Player 1':'Friend'));
  });
  $('chatBtn').onclick=()=>{$('chat').hidden=!$('chat').hidden;if(!$('chat').hidden){E.unread=0;updChat();$('msgs').scrollTop=1e9}};
  $('chatClose').onclick=()=>{$('chat').hidden=true};
  $('csend').onclick=sendChat;
  $('cin').addEventListener('keydown',e=>{if(e.key==='Enter')sendChat()});
  const rq=new URLSearchParams(location.search).get('room');
  if(rq){setMode('on');join(rq)}
  else setMode(G.ai?'ai':'2p');
};
window.Online=E;
})();
