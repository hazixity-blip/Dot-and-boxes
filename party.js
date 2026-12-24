const cfg=(()=>({apiKey:"AIzaSyDdRiN0tQz0jEI3Z4imipK1M7bi55gEsug",databaseURL:"https://dot-and-bo-default-rtdb.asia-southeast1.firebasedatabase.app",projectId:"dot-and-bo"}))();
const $=i=>document.getElementById(i),rnd=()=>Math.random().toString(36).slice(2,8);
const esc=t=>String(t).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
let uid,ref,room=new URLSearchParams(location.search).get('room'),D,marks=new Set(),round;
try{uid=localStorage.getItem('dab-uid');if(!uid)localStorage.setItem('dab-uid',uid=rnd()+rnd())}catch(e){uid=rnd()+rnd()}
const PRIZE=['Early five','Top line','Middle line','Bottom line','Full house'],ROLE=['👑 King','👸 Queen','Minister','Soldier','Police','Knight','Merchant','Farmer','Jester'],role=(r,n)=>r===n-1?'Thief':ROLE[r];
const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
function ticket(){ // 3 rows x 9 columns, 5 numbers per row
  const g=Array(27).fill(0),rows=[0,1,2].map(()=>shuf([0,1,2,3,4,5,6,7,8]).slice(0,5));
  for(let c=0;c<9;c++){const r=[0,1,2].filter(r=>rows[r].includes(c)),n=shuf([...Array(c===8?11:c?10:9).keys()].map(i=>i+(c?c*10:1))).slice(0,r.length).sort((a,b)=>a-b);r.forEach((r,i)=>g[r*9+c]=n[i])}
  return g;
}
const tx=f=>ref.transaction(d=>{if(!d)return d;f(d);return d});
function join(){
  if(ref)return;
  room=(room||rnd().slice(0,4)).replace(/[^a-z0-9]/g,'');
  firebase.initializeApp(cfg);ref=firebase.database().ref('dab-rooms/pt'+room);
  const n=$('nick').value.trim()||'Player';
  ref.transaction(d=>{d=d||{};d.pl=d.pl||{};if(d.pl[uid])d.pl[uid].n=n;else if(Object.keys(d.pl).length<10)d.pl[uid]={n,t:Date.now(),s:0};return d});
  ref.on('value',x=>{D=x.val();if(D)draw()});
  $('go').hidden=true;$('share').hidden=false;hub(room);
}
const ids=()=>Object.keys(D.pl).sort((a,b)=>D.pl[a].t-D.pl[b].t),name=i=>esc(D.pl[i].n);
function draw(){
  const P=ids(),host=P[0]===uid,g=D.g;
  let h='<p>Room '+room+': '+P.map(i=>name(i)+(D.pl[i].s?' ('+D.pl[i].s+')':'')).join(', ')+' ('+P.length+'/10)</p>';
  if(!D.pl[uid])h+='<p>This room is full.</p>';
  if(g&&g.type==='tb'){
    if(g.id!==round){round=g.id;marks=new Set()}
    const t=g.tk[uid],called=g.called||[],win=g.win||{};
    h+='<h2>'+(called[called.length-1]||'–')+'</h2><p>Called: '+[...called].sort((a,b)=>a-b).join(' ')+'</p>';
    if(t)h+='<div class="t">'+t.map(n=>n?'<button data-m="'+n+'" class="'+(marks.has(n)?'sel':'')+'">'+n+'</button>':'<span></span>').join('')+'</div>'+PRIZE.map((p,i)=>'<button data-c="'+i+'" '+(win[i]||win[4]?'disabled':'')+'>'+p+(win[i]?': '+name(win[i]):'')+'</button>').join('');
    else h+='<p>You will get a ticket next game.</p>';
    if(host&&!win[4])h+='<p><button data-a="call">Call next number</button></p>';
    h+='<p>Tap your numbers when called, then tap a prize to claim it. Early five is any 5 numbers. A wrong claim does nothing. Full house ends the game.</p>';
  }
  if(g&&g.type==='rm'){
    const me=g.role[uid],log=g.log||[],K=Object.keys(g.role),N=K.length,t=g.t;
    h+=me===undefined?'<h2>Watching</h2>':'<div style="border:2px dashed var(--line);border-radius:14px;padding:12px;margin:8px"><p>Your secret note</p><h2>'+role(me,N)+'</h2></div>';
    h+=log.map(l=>'<p>'+name(l[0])+' guessed '+name(l[1])+' as '+role(l[2],N)+'. '+(l[3]?'Correct!':'Wrong, their roles are swapped.')+'</p>').join('');
    if(g.done)h+='<p>'+[...K].sort((x,y)=>g.role[x]-g.role[y]).map(i=>role(g.role[i],N)+': '+name(i)+' +'+(N-1-g.role[i])*100).join('<br>')+'</p>';
    else if(me===t-1)h+='<p><b>Who is the '+role(t,N)+'?</b></p>'+K.filter(i=>g.role[i]>=t).map(i=>'<button data-g="'+i+'">'+name(i)+'</button>').join('');
    else h+='<p>The '+role(t-1,N)+' is looking for the '+role(t,N)+'…</p>';
    h+='<p>How to play: everyone gets a secret role. The King finds the Queen, the Queen finds the Minister, and so on down to the Thief. A wrong guess swaps the guesser’s role with that person’s role, and the new holder guesses again. Higher roles score more.</p>';
  }
  if(host)h+='<p><button data-a="tb" '+(P.length<2?'disabled':'')+'>New Bingo (2–10)</button><button data-a="rm" '+(P.length<3?'disabled':'')+'>King &amp; Queen round (3–10)</button></p>';
  else if(!g)h+='<p>Waiting for the first player to start a game.</p>';
  $('app').innerHTML=h;
}
$('app').onclick=e=>{
  const d=e.target.dataset;
  if(d.m){const n=+d.m;marks.has(n)?marks.delete(n):marks.add(n);draw()}
  if(d.a==='tb')tx(x=>{x.g={type:'tb',id:rnd(),tk:{}};ids().forEach(i=>x.g.tk[i]=ticket())});
  if(d.a==='rm')tx(x=>{const P=shuf(ids()),r=shuf([...P.keys()]);x.g={type:'rm',role:{},t:1};P.forEach((i,k)=>x.g.role[i]=r[k])});
  if(d.a==='call')tx(x=>{const c=x.g.called||[],left=[...Array(90).keys()].map(i=>i+1).filter(n=>!c.includes(n));if(left.length)x.g.called=c.concat(left[Math.random()*left.length|0])});
  if(d.c)tx(x=>{const g=x.g,t=g.tk[uid],i=+d.c,w=g.win||{},ok=n=>marks.has(n)&&(g.called||[]).includes(n);
    if(w[i]||w[4])return;
    const need=i===0||i===4?t.filter(n=>n):t.slice((i-1)*9,i*9).filter(n=>n);
    if(need.filter(ok).length>=(i===0?5:need.length)){w[i]=uid;g.win=w;x.pl[uid].s+=i===4?3:1}});
  if(d.g)tx(x=>{const g=x.g;if(g.type!=='rm'||g.done)return;const t=g.t,me=g.role[uid],r=g.role[d.g],N=Object.keys(g.role).length;
    if(me!==t-1||r===undefined||r<t)return;
    g.log=(g.log||[]).concat([[uid,d.g,t,r===t?1:0]]);
    if(r!==t){g.role[uid]=r;g.role[d.g]=me}
    else if(++g.t===N-1){g.done=1;for(const i in g.role)x.pl[i].s+=(N-1-g.role[i])*100}});
};
$('go').onclick=join;
$('share').onclick=()=>{const u=location.origin+location.pathname+'?room='+room;navigator.share?navigator.share({url:u}).catch(()=>{}):prompt('Copy this link',u)};
