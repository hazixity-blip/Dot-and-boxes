(function(){
const rand=n=>Math.floor(Math.random()*n),pick=a=>a[rand(a.length)];
const svg=(w,h)=>'<svg viewBox="0 0 '+w+' '+w+'" style="width:100%;height:100%;max-width:440px"><rect width="'+w+'" height="'+w+'" rx="8" fill="var(--card)"/>'+h+'</svg>';
const R=(x,y,w,f,a='')=>`<rect x="${x}" y="${y}" width="${w}" height="${w}" fill="${f}" ${a}/>`;
const C=(x,y,r,f,a='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${a}/>`;
const T=(x,y,t,s=10,f='var(--fg)')=>`<text x="${x}" y="${y}" font-size="${s}" fill="${f}" text-anchor="middle" pointer-events="none">${t}</text>`;
let sel=null;
const last={},rolls={};
const fx=n=>window.sfx&&window.sfx(n);
function dice(key,k,v){ // tumbling die, returns how long tokens should wait
  if(!k||rolls[key]===k){rolls[key]=k;return 0}rolls[key]=k;
  const wrap=document.createElement('div'),cube=document.createElement('div');
  wrap.style.cssText='position:fixed;left:50%;top:45%;width:96px;height:96px;margin:-48px;perspective:600px;z-index:40;pointer-events:none';
  cube.style.cssText='width:100%;height:100%;position:relative;transform-style:preserve-3d';
  const pips=['4','0 8','0 4 8','0 2 6 8','0 2 4 6 8','0 2 3 5 6 8'];
  const side=['','rotateY(180deg)','rotateY(90deg)','rotateY(-90deg)','rotateX(90deg)','rotateX(-90deg)'],order=[1,6,3,4,2,5];
  order.forEach((n,i)=>{const f=document.createElement('div');
    f.style.cssText=`position:absolute;inset:0;display:grid;grid-template:repeat(3,1fr)/repeat(3,1fr);padding:11px;box-sizing:border-box;border-radius:16px;background:linear-gradient(135deg,#fff,#d8d3ea);backface-visibility:hidden;transform:${side[i]} translateZ(48px)`;
    for(let c=0;c<9;c++){const p=document.createElement('i');if(pips[n-1].split(' ').includes(''+c))p.style.cssText='width:16px;height:16px;margin:auto;border-radius:50%;background:'+(n===1?'#d6263a':'#241a4d');f.appendChild(p)}
    cube.appendChild(f)});
  const show={1:[0,0],6:[0,180],3:[0,-90],4:[0,90],2:[-90,0],5:[90,0]}[v],end=`rotateX(${show[0]}deg) rotateY(${show[1]}deg)`;
  cube.style.transform=end;wrap.appendChild(cube);document.body.appendChild(wrap);fx('roll');
  cube.animate([{transform:`rotateX(${show[0]-720}deg) rotateY(${show[1]-540}deg)`},{transform:end}],{duration:900,easing:'cubic-bezier(.2,.7,.3,1)'});
  wrap.animate([{transform:'translateY(-180px) scale(.6)'},{transform:'translateY(30px)',offset:.6},{transform:'translateY(-20px)',offset:.8},{transform:'none'}],900);
  setTimeout(()=>wrap.remove(),1500);return 1300;
}
const FACE=['🦊','🐼','🐶','🐱','🐸','🐵','🐯','🐰','🐨','🦁'],COL=['#4fc3ff','#ffa33a','#7bd389','#ff7b9c','#c59bff','#ffe066','#4ee0d0','#ff6b5e','#b8d94a','#f2f2f2'],rollBtn=(st,on)=>{if(st.insertAdjacentHTML)st.insertAdjacentHTML('beforeend','<button class="roll" '+(on?'':'disabled')+'>🎲 Roll</button>')};
const pawn=(x,y,p,face,k=1)=>`<g transform="translate(${x},${y}) scale(${k})" pointer-events="none"><ellipse cy="13" rx="11" ry="3" fill="#0006"/><circle cy="-2" r="15" fill="#fff" stroke="${COL[p-1]}" stroke-width="4"/><text y="5" font-size="20" text-anchor="middle">${face}</text></g>`;
// a fresh snakes & ladders layout from the game's seed, so every phone draws the same board
function board(seed){
  let x=seed;const r=n=>(x=(x*48271)%2147483647)%n,used={1:1,100:1},j={};
  for(let made=0;made<15;){const a=2+r(98),b=2+r(98),lo=Math.min(a,b),hi=Math.max(a,b),d=Math.floor((hi-1)/10)-Math.floor((lo-1)/10);
    if(used[a]||used[b]||d<1||d>4)continue;used[a]=used[b]=1;
    if(made<7)j[lo]=hi;else j[hi]=lo;made++}
  return j;
}
function walk(e,pts,delay){ // hop through every square, ending where the token is drawn
  if(!e||pts.length<2)return;
  const [X,Y]=pts[pts.length-1],f=[],T=(p,up=0)=>({transform:`translate(${p[0]-X}px,${p[1]-Y-up}px)`});
  pts.forEach((p,i)=>{if(i){const q=pts[i-1];f.push(T([(p[0]+q[0])/2,(p[1]+q[1])/2],14))}f.push(T(p))});
  const each=Math.min(220,1800/(pts.length-1));
  e.animate(f,{duration:each*(pts.length-1),delay,fill:'backwards'});
  for(let i=1;i<pts.length;i++)setTimeout(()=>fx('hop'),delay+each*i);
}
const hands={key:'hc',title:'Hand Cricket',help:'Pick 1–6. Same number means out. Second batter chases the total.',
  multi:true,
  newState:(f,N=2)=>({n:N,bat:f,turn:f,done:0,pick:0,runs:Array(10).fill(0),msg:'Batter picks first',over:false,winner:0}),
  valid:s=>Array.isArray(s.runs)&&!!s.n,
  apply(s,m,p){
    if(s.over||!(m>=1&&m<=6))return null;
    const n=JSON.parse(JSON.stringify(s)),b=s.bat;
    if(!s.pick){n.pick=m;n.turn=b%n.n+1;n.msg='Now player '+n.turn+' bowls';return n}
    const out=s.pick===m;n.pick=0;
    if(!out)n.runs[b-1]+=s.pick;
    n.msg=out?'OUT! Both picked '+m:s.pick+' run'+(s.pick>1?'s':'');
    const last=n.done===n.n-1,best=Math.max(...n.runs.slice(0,n.n).filter((_,i)=>i!==b-1));
    if(out)n.done++;
    if(n.done===n.n||(last&&n.runs[b-1]>best)){const r=n.runs.slice(0,n.n),top=Math.max(...r);n.over=true;n.winner=r.filter(v=>v===top).length>1?0:r.indexOf(top)+1}
    else if(out)n.bat=b%n.n+1;
    n.turn=n.bat;return n;
  },
  ai:()=>1+rand(6),
  render(s,can,stage){
    stage.innerHTML='<div style="text-align:center"><h1>'+s.runs.slice(0,s.n).map((r,i)=>FACE[i]+' '+r).join('  ')+'</h1><p>Player '+s.bat+' is batting<br><b>'+s.msg+'</b></p><div class="row">'+[1,2,3,4,5,6].map(i=>'<button data-n="'+i+'" style="font-size:24px;width:72px" '+(can?'':'disabled')+'>'+i+'</button>').join('')+'</div></div>';
    stage.onclick=e=>{const n=e.target.dataset.n;if(n)Online.play(+n)};
  }};

/* Race games: snakes & ladders, travel, drive, money */
function race(key,title,help,N,cols,jump,o={}){
  const rows=Math.ceil(N/cols),S=400/cols;
  const at=n=>{if(N<100){const i=Math.max(n,1)-1,w=N/5,r=Math.floor(i/w),j=i%w,c=r%2?w-1-j:j;return [30+c*340/(w-1),350-r*76+Math.sin(j/(w-1)*6.28)*(r%2?-18:18)]}const i=Math.max(n,1)-1,r=Math.floor(i/cols),c=r%2?cols-1-i%cols:i%cols;return [c*S+S/2,(rows-1-r)*S+S/2+(400-rows*S)/2]};
  return {key,title,help,multi:true,
    newState:(f,N=2)=>({n:N,seed:1+rand(1e9),p:Array(10).fill(0),m:Array(10).fill(0),sk:[],turn:f,die:0,msg:'Tap the board to roll',over:false,winner:0}),
    valid:s=>Array.isArray(s.p)&&!!s.seed,
    apply(s,mv,me){
      if(s.over)return null;
      const n=JSON.parse(JSON.stringify(s)),i=me-1,d=1+rand(6);
      if(key==='sl')jump=board(s.seed);
      let to=n.p[i]+d,again=d===6,msg='Rolled '+d;
      if(to>N)to=o.money?N:n.p[i];
      if(jump[to]){msg+=jump[to]>to?' — climbed ahead!':' — slid back!';to=jump[to]}
      const e=(o.events||{})[to];
      if(e){msg+=' — '+e[0];if(e[1]==='skip')again=false,n.sk[i]=1;else if(o.money)n.m[i]+=e[1];else to=Math.max(1,Math.min(N,to+e[1]))}
      n.p[i]=to;n.die=d;n.k=(n.k||0)+1;n.msg=msg;
      if(to===N){
        n.over=true;
        if(o.money){n.m[i]+=200;const m=n.m.slice(0,n.n),top=Math.max(...m);n.winner=m.filter(v=>v===top).length>1?0:m.indexOf(top)+1}else n.winner=me;
      }
      let next=me;
      if(!again){next=me%n.n+1;while(n.sk[next-1]){n.sk[next-1]=0;next=next%n.n+1}}
      n.turn=next;return n;
    },
    ai:()=>1,
    render(s,can,stage){
      const th={tr:['#1c7ec2','#f4d58d','✈️','🌴 🏝️ ⛵ 🐬 🏔️ 🗼'],dr:['#4c9a45','#3d4148','🚗','🌳 🏠 🌲 ⛽ 🌻 🏁'],mo:['#0f5c46','#c9971f','🧑','💰 🏦 💎 🪙 📈 🏆']}[key];
      let h='';
      if(key==='sl')jump=board(s.seed);
      if(th){
        let d='M'+at(1);for(let k=2;k<=N;k++){const [u,v]=at(k-1),[x,y]=at(k);d+=(k-1)%(N/5)?' L'+[x,y]:` Q${u>200?412:-12},${(v+y)/2} ${x},${y}`}
        const L=(w,c,a='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${a}/>`;
        h+=`<rect x="-10" width="420" height="420" fill="${th[0]}"/>`+L(36,'#0004','transform="translate(0,5)"')+L(34,th[1])+L(2,'#fff','stroke-dasharray="6 8"');
        th[3].split(' ').forEach((e,i)=>h+=T(40+i*64,i%2?312-76*(i%4):388-76*(i%4),e,22));
        for(let k=1;k<=N;k++){const [x,y]=at(k),e=(o.events||{})[k];h+=C(x,y,e?15:11,e?'#fff':'#fffc',e?'stroke="#ffd54a" stroke-width="3"':'')+T(x,y+(e?6:4),e?e[2]:k,e?17:10,'#222')}
      }else{
        const P=[['#ffd166','#ef7b7b','#7bd389','#6fb7ee','#f6f1e1'],['#bde0fe','#a2d2ff','#ffc8dd','#ffafcc','#cdb4db'],['#d8f3dc','#b7e4c7','#95d5b2','#ffe8a1','#fefae0'],['#ffcdb2','#ffb4a2','#e5989b','#f6e7cb','#d9c6f0']][s.seed%4];
        for(let k=1;k<=N;k++){const [x,y]=at(k);h+=R(x-20,y-20,40,P[k%5])+T(x-9,y-8,k,11,'#333')}
        for(const a in jump){const [x,y]=at(+a),[u,v]=at(jump[a]),dx=u-x,dy=v-y,l=Math.hypot(dx,dy),px=-dy/l,py=dx/l;
          const line=(x1,y1,x2,y2)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#8a4f1d" stroke-width="5" stroke-linecap="round"/>`;
          if(jump[a]>a){h+=line(x+px*9,y+py*9,u+px*9,v+py*9)+line(x-px*9,y-py*9,u-px*9,v-py*9);for(let t=14;t<l;t+=16){const X=x+dx*t/l,Y=y+dy*t/l;h+=line(X+px*9,Y+py*9,X-px*9,Y-py*9)}}
          else{const col=['#2f9e44','#7b3fc4','#d9480f','#0b7285'][a%4],d=`M${x},${y} C${x+dx*.3+px*40},${y+dy*.3+py*40} ${x+dx*.7-px*40},${y+dy*.7-py*40} ${u},${v}`;
            h+=`<path d="${d}" fill="none" stroke="${col}" stroke-width="12" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#ffe066" stroke-width="4" stroke-dasharray="3 10"/>`+C(x,y,11,col)+C(x-4,y-3,3,'#fff')+C(x+4,y-3,3,'#fff')+C(x-4,y-3,1.5,'#000')+C(x+4,y-3,1.5,'#000')}}
      }
      const P2=s.p.slice(0,s.n),off=i=>{const g=P2.map((q,k)=>k).filter(k=>P2[k]===P2[i]),m=g.indexOf(i),row=m/5|0,len=Math.min(g.length-row*5,5);return [(m%5-(len-1)/2)*Math.min(18,60/len),-row*14]};
      const spot=(n,i)=>{const [x,y]=at(n),[dx,dy]=off(i);return [x+dx,y+dy+2]};
      P2.forEach((p,i)=>{const [x,y]=spot(p,i);h+=`<g data-k="${key}${i}">`+pawn(x,y,i+1,FACE[i],P2.length>5?.85:1.1)+'</g>'});
      h+=R(-10,401,420,'#160f2e').replace('height="420"','height="19"')+T(200,415,s.msg+(o.money?' | '+P2.map((_,i)=>FACE[i]+'₹'+s.m[i]).join(' '):''),o.money&&s.n>4?8:13,'#fff');
      stage.innerHTML=svg(420,`<g transform="translate(10,0)">${h}</g>`);
      const wait=dice(key,s.k,s.die);
      P2.forEach((p,i)=>{const o=last[key+i];last[key+i]=p;if(o===undefined||p<=0||o===p||(!p&&o))return;
        const q=[o];if(wait){for(let j=o+1;j<=Math.min(o+s.die,N);j++)q.push(j)}if(q[q.length-1]!==p)q.push(p);
        walk(stage.querySelector(`[data-k="${key}${i}"]`),q.map(n=>spot(n,i)),wait)});
      rollBtn(stage,can);stage.onclick=()=>Online.play(1);
    }};
}

/* Ludo */
const path=[];
[[6,1,6,5],[5,6,0,6],[0,7,0,7],[0,8,5,8],[6,9,6,14],[7,14,7,14],[8,14,8,9],[9,8,14,8],[14,7,14,7],[14,6,9,6],[8,5,8,0],[7,0,7,0],[6,0,6,0]].forEach(([a,b,c,d])=>{
  const n=Math.max(Math.abs(c-a),Math.abs(d-b));for(let i=0;i<=n;i++)path.push([a+Math.sign(c-a)*i,b+Math.sign(d-b)*i])});
const SAFE=[0,8,13,21,26,34,39,47];
// up to 4 players use the classic board, 5-10 use a round one
const len=n=>n>4?n*8:52,quad=(n,p)=>n===2?p*2:p,abs=(n,p,k)=>(k+(n>4?p*8:quad(n,p)*13))%len(n);
const safe=(n,a)=>n>4?a%4===0:SAFE.includes(a);
const polar=(r,a)=>[112.5+r*Math.cos(a),112.5+r*Math.sin(a)];
function spot(n,p,i,k){
  const L=len(n);
  if(n>4){const step=2*Math.PI/L,a=p*8*step;
    if(k<0){const [x,y]=polar(66,a+4*step);return [x+(i%2?6:-6),y+(i>1?6:-6)]}
    if(k===L+4){const [x,y]=polar(27,a);return [x+i-1.5,y]}
    return k>L-2?polar(100-(k-L+2)*11,a):polar(103,abs(n,p,k)*step)}
  const q=quad(n,p),h=k-L+2;let r,c;
  if(k<0){r=(q>1?11:2)+(i>>1)*1.5;c=(q===1||q===2?11:2)+i%2*1.5}
  else if(k===L+4){[r,c]=[[7,6],[6,7],[7,8],[8,7]][q];return [c*15+4+i*2.5,r*15+7.5]}
  else if(k>L-2)[r,c]=[[7,h],[h,7],[7,14-h],[14-h,7]][q];
  else [r,c]=path[abs(n,p,k)];
  return [c*15+7.5+(k<0?0:i-1.5),r*15+7.5];
}
const movable=(s,p,d)=>[0,1,2,3].filter(i=>{const k=s.t[p-1][i];return k<0?d===6:k+d<=len(s.n)+4});
const ludo={key:'lu',title:'Ludo',multi:true,fixed:true,help:'Tap to roll, then tap a token. A 6 brings a token out.',
  newState:(f,N=2)=>({n:N,t:Array.from({length:N},()=>[-1,-1,-1,-1]),turn:f,die:0,last:0,over:false,winner:0}),
  valid:s=>Array.isArray(s.t)&&!!s.n,
  apply(s,m,p){
    if(s.over||p>s.n)return null;
    const n=JSON.parse(JSON.stringify(s)),N=s.n,L=len(N),next=p%N+1;
    if(!n.die){const d=1+rand(6);n.last=d;n.k=(n.k||0)+1;if(movable(n,p,d).length)n.die=d;else n.turn=next;return n}
    if(!movable(n,p,n.die).includes(m))return null;
    const t=n.t[p-1],k=t[m]<0?0:t[m]+n.die;t[m]=k;
    let bonus=n.die===6||k===L+4;
    if(k<=L-2){const a=abs(N,p-1,k);if(!safe(N,a))n.t.forEach((o,r)=>{if(r!==p-1)o.forEach((q,i)=>{if(q>=0&&q<=L-2&&abs(N,r,q)===a){o[i]=-1;bonus=true}})})}
    if(t.every(q=>q===L+4)){n.over=true;n.winner=p}
    n.die=0;n.turn=bonus?p:next;return n;
  },
  ai(s,p){
    if(!s.die)return 0;
    const home=x=>x.t.flat().filter(q=>q<0).length;
    const score=i=>{const k=s.t[p-1][i],x=this.apply(s,i,p);return (home(x)>home(s)?200:0)+(k<0?100:k)+Math.random()};
    return movable(s,p,s.die).sort((a,b)=>score(b)-score(a))[0];
  },
  render(s,can,stage){
    const N=s.n,L=len(N);let h='';
    const sq=(x,y,w,f,o='')=>R(x-w/2,y-w/2,w,f,'stroke="var(--line)" '+o);
    if(N>4){const w=Math.min(11,600/L);
      for(let a=0;a<L;a++){const [x,y]=polar(103,a*2*Math.PI/L);h+=sq(x,y,w,a%8?'var(--bg)':COL[a/8])+(a%8===4?T(x,y+3,'★',8):'')}
      for(let p=0;p<N;p++){for(let k=L-1;k<L+4;k++){const [x,y]=spot(N,p,0,k);h+=sq(x,y,10,COL[p],'opacity=".7"')}const [x,y]=polar(66,(p*8+4)*2*Math.PI/L);h+=C(x,y,14,COL[p],'opacity=".35"')}
    }else{
      for(let p=0;p<N;p++){const q=quad(N,p);h+=R(q===1||q===2?135:0,q>1?135:0,90,COL[p],'opacity=".25"')}
      path.forEach(([r,c],i)=>{h+=R(c*15,r*15,15,'var(--bg)','stroke="var(--line)"')+(SAFE.includes(i)?T(c*15+7.5,r*15+11,'★'):'')});
      for(let p=0;p<N;p++){const [x,y]=spot(N,p,1.5,0);h+=sq(x,y,15,COL[p]);for(let k=L-1;k<L+4;k++){const [u,v]=spot(N,p,1.5,k);h+=sq(u,v,15,COL[p],'opacity=".7"')}}
    }
    s.t.forEach((t,p)=>t.forEach((k,i)=>{
      const on=can&&s.die&&s.turn===p+1&&movable(s,p+1,s.die).includes(i),[X,Y]=spot(N,p,i,k);
      h+=`<g data-k="l${p}${i}">`+(on?C(X,Y,10,'#fff6','class="pulse"'):'')+pawn(X,Y,p+1,FACE[p],N>4?.42:.55)+C(X,Y,N>4?7:9,'transparent',`data-m="${i}" data-p="${p+1}"`)+'</g>';
    }));
    h+=T(112,117,s.die||s.last||'',20);
    stage.innerHTML=svg(225,h);dice('lu',s.k,s.last);
    s.t.forEach((t,p)=>t.forEach((k,i)=>{const id='l'+p+i,o=last[id];last[id]=k;if(o===undefined||o===k)return;
      const q=[];if(o>=0&&k>o)for(let j=o;j<=k;j++)q.push(j);else q.push(o,k);
      walk(stage.querySelector(`[data-k="${id}"]`),q.map(j=>spot(N,p,i,j)),k<0?900:0)}));
    rollBtn(stage,can&&!s.die);stage.onclick=e=>{const d=e.target.dataset;if(!s.die)Online.play(0);else if(+d.p===s.turn)Online.play(+d.m)};
  }};

/* Shared tap-piece-then-destination input */
function tapMove(stage,moves,redraw){
  stage.onclick=e=>{const i=e.target.dataset.i;if(i===undefined)return;
    const m=moves.find(x=>x.f===sel&&x.t===+i);
    if(m){sel=null;Online.play(m)}else{sel=moves.some(x=>x.f===+i)?+i:null;redraw()}};
}

/* Checkers */
const owner=ch=>'1A'.includes(ch)?1:'2B'.includes(ch)?2:0;
function cmoves(s,p){
  const out=[];
  for(let f=0;f<64;f++){const ch=s.b[f];if(owner(ch)!==p||(s.chain!==null&&f!==s.chain))continue;
    for(const dr of 'AB'.includes(ch)?[-1,1]:[p===1?-1:1])for(const dc of[-1,1]){
      const r=(f>>3)+dr,c=f%8+dc;if(r<0||r>7||c<0||c>7)continue;
      const q=s.b[r*8+c],rr=r+dr,cc=c+dc;
      if(q==='0')out.push({f,t:r*8+c});
      else if(owner(q)===3-p&&rr>=0&&rr<8&&cc>=0&&cc<8&&s.b[rr*8+cc]==='0')out.push({f,t:rr*8+cc,x:r*8+c});
    }}
  const j=out.filter(m=>m.x!==undefined);return j.length||s.chain!==null?j:out;
}
const checkers={key:'ck',title:'Checkers',help:'Move diagonally. Jumps are compulsory.',
  newState:f=>({b:Array.from({length:64},(_,i)=>((i>>3)+i)%2&&(i<24||i>=40)?(i<24?'2':'1'):'0').join(''),turn:f,chain:null,quiet:0,over:false,winner:0}),
  valid:s=>typeof s.b==='string'&&s.b.length===64,
  apply(s,m,p){
    const v=!s.over&&cmoves(s,p).find(x=>x.f===m.f&&x.t===m.t);if(!v)return null;
    const b=s.b.split('');let ch=b[v.f];b[v.f]='0';
    const king=(ch==='1'&&v.t<8)||(ch==='2'&&v.t>55);if(king)ch=p===1?'A':'B';
    b[v.t]=ch;if(v.x!==undefined)b[v.x]='0';
    const n={b:b.join(''),turn:p,chain:v.t,quiet:v.x!==undefined?0:s.quiet+1,over:false,winner:0};
    if(v.x!==undefined&&!king&&cmoves(n,p).length)return n;
    n.chain=null;n.turn=3-p;
    if(!cmoves(n,3-p).length){n.over=true;n.winner=p}else if(n.quiet>=80)n.over=true;
    return n;
  },
  ai(s,p){
    const all=cmoves(s,p),safe=all.filter(m=>{const n=this.apply(s,m,p);return n.turn===p||!cmoves(n,3-p).some(x=>x.x!==undefined)});
    return pick(safe.length?safe:all);
  },
  render(s,can,stage){
    const ms=can?cmoves(s,s.turn):[];let h='';
    for(let i=0;i<64;i++){const x=i%8*50,y=(i>>3)*50,ch=s.b[i];
      h+=R(x,y,50,((i>>3)+i)%2?'var(--line)':'var(--bg)',`data-i="${i}"`);
      if(ch!=='0')h+=C(x+25,y+25,19,`var(--p${owner(ch)})`,`data-i="${i}" stroke="var(--fg)" stroke-width="${sel===i?4:0}"`)+('AB'.includes(ch)?T(x+25,y+33,'♛',22,'#fff'):'');
      if(ms.some(m=>m.f===sel&&m.t===i))h+=C(x+25,y+25,8,'var(--fg)',`data-i="${i}"`);}
    stage.innerHTML=svg(400,h);tapMove(stage,ms,()=>this.render(s,can,stage));
  }};

/* Nine Men's Morris */
const PT=[],MILLS=[];
for(let k=0;k<3;k++){const a=k,b=6-k;PT.push([a,a],[3,a],[b,a],[b,3],[b,b],[3,b],[a,b],[a,3]);
  for(let j=0;j<8;j+=2)MILLS.push([k*8+j,k*8+j+1,k*8+(j+2)%8])}
for(let j=1;j<8;j+=2)MILLS.push([j,8+j,16+j]);
const near=(a,b)=>(a>>3===b>>3&&[1,7].includes(Math.abs(a-b)))||(Math.abs(a-b)===8&&a%2===1);
const count=(b,p)=>[...b].filter(c=>c==p).length;
const inMill=(b,i)=>MILLS.some(m=>m.includes(i)&&m.every(j=>b[j]===b[i]));
function mmoves(s,p){
  const all=[...Array(24).keys()],b=s.b;
  if(s.rm){const o=all.filter(i=>b[i]==3-p),free=o.filter(i=>!inMill(b,i));return (free.length?free:o).map(t=>({t}))}
  if(s.n[p-1]<9)return all.filter(i=>b[i]==='0').map(t=>({t}));
  return all.filter(f=>b[f]==p).flatMap(f=>all.filter(t=>b[t]==='0'&&(count(b,p)===3||near(f,t))).map(t=>({f,t})));
}
const morris={key:'mm',title:'Nine Men’s Morris',help:'Make three in a row to remove an opponent’s piece.',
  newState:f=>({b:'0'.repeat(24),n:[0,0],rm:false,turn:f,over:false,winner:0}),
  valid:s=>typeof s.b==='string'&&s.b.length===24,
  apply(s,m,p){
    if(s.over||!mmoves(s,p).some(x=>x.t===m.t&&x.f===m.f))return null;
    const b=s.b.split(''),n={n:s.n.slice(),rm:false,turn:3-p,over:false,winner:0};
    if(s.rm)b[m.t]='0';else{if(m.f===undefined)n.n[p-1]++;else b[m.f]='0';b[m.t]=String(p)}
    n.b=b.join('');
    if(!s.rm&&inMill(n.b,m.t)&&count(n.b,3-p)){n.rm=true;n.turn=p;return n}
    const o=3-p;
    if(n.n[o-1]===9&&(count(n.b,o)<3||!mmoves(n,o).length)){n.over=true;n.winner=p}
    return n;
  },
  ai(s,p){
    const ms=mmoves(s,p),mill=(m,q)=>{const b=s.b.split('');if(m.f!==undefined)b[m.f]='0';b[m.t]=String(q);return inMill(b,m.t)};
    if(s.rm)return pick(ms);
    return ms.find(m=>mill(m,p))||ms.find(m=>mill(m,3-p))||pick(ms);
  },
  render(s,can,stage){
    const ms=can?mmoves(s,s.turn):[],P=i=>[PT[i][0]*60+20,PT[i][1]*60+20];
    let h=MILLS.map(m=>{const [a,b]=P(m[0]),[c,d]=P(m[2]);return `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="var(--muted)" stroke-width="3"/>`}).join('');
    for(let i=0;i<24;i++){const [x,y]=P(i),v=s.b[i];
      h+=C(x,y,v==='0'?7:17,v==='0'?'var(--muted)':`var(--p${v})`,`stroke="var(--fg)" stroke-width="${sel===i?4:0}"`)+C(x,y,25,'transparent',`data-i="${i}"`)}
    h+=T(200,206,s.rm?'Remove a piece':'Left to place: '+(9-s.n[0])+' / '+(9-s.n[1]),13);
    stage.innerHTML=svg(400,h);
    if(ms.length&&ms[0].f===undefined)stage.onclick=e=>{const i=e.target.dataset.i;if(i!==undefined)Online.play({t:+i})};
    else tapMove(stage,ms,()=>this.render(s,can,stage));
  }};

/* Peg solitaire */
function pmoves(b){
  const out=[];
  for(let f=0;f<49;f++)if(b[f]==='1')for(const [dr,dc] of[[1,0],[-1,0],[0,1],[0,-1]]){
    const r=Math.floor(f/7)+2*dr,c=f%7+2*dc,t=r*7+c;
    if(r>=0&&r<7&&c>=0&&c<7&&b[t]==='0'&&b[f+dr*7+dc]==='1')out.push({f,t,x:f+dr*7+dc});
  }
  return out;
}
const solitaire={key:'so',title:'Solitaire',help:'Jump pegs to remove them. Try to finish with one.',
  multi:true,
  newState(f,N=2){return {n:N,b:Array.from({length:49},(_,i)=>{const r=Math.floor(i/7),c=i%7;return (r<2||r>4)&&(c<2||c>4)?'x':i===24?'0':'1'}).join(''),turn:f,sc:Array(10).fill(0),done:0,over:false,winner:0}},
  valid:s=>typeof s.b==='string'&&!!s.n,
  apply(s,m,p){
    const v=!s.over&&pmoves(s.b).find(x=>x.f===m.f&&x.t===m.t);if(!v)return null;
    const b=s.b.split('');b[v.f]=b[v.x]='0';b[v.t]='1';
    const n=JSON.parse(JSON.stringify(s));n.b=b.join('');
    if(pmoves(n.b).length)return n;
    n.sc[p-1]=count(n.b,1);n.done++;
    if(n.done>=n.n){const r=n.sc.slice(0,n.n),low=Math.min(...r);n.over=true;n.winner=r.filter(x=>x===low).length>1?0:r.indexOf(low)+1}
    else{n.turn=p%n.n+1;n.b=this.newState(1).b}
    return n;
  },
  ai(s){return pick(pmoves(s.b))},
  render(s,can,stage){
    const ms=can?pmoves(s.b):[];let h='';
    for(let i=0;i<49;i++)if(s.b[i]!=='x')h+=C(i%7*56+32,Math.floor(i/7)*56+32,s.b[i]==='1'?20:9,s.b[i]==='1'?'var(--p1)':'var(--line)',`data-i="${i}" stroke="var(--fg)" stroke-width="${sel===i?4:0}"`);
    h+=T(60,40,'Pegs: '+count(s.b,1),15);
    stage.innerHTML=svg(400,h);tapMove(stage,ms,()=>this.render(s,can,stage));
  }};

window.Games={hands,ludo,checkers,morris,solitaire,
  snakes:race('sl','Snakes & Ladders','Tap to roll. Reach 100 exactly.',100,10,{4:14,9:31,20:38,28:84,40:59,63:81,71:91,17:7,54:34,62:19,64:60,87:24,93:73,95:75,99:78}),
  travel:race('tr','Travel Game','Tap to roll. Race to the destination.',50,7,{},{events:{6:['train ride',4,'🚆'],13:['flat tyre','skip','🛞'],19:['flight',5,'✈️'],27:['lost bags',-4,'🧳'],34:['ferry',3,'⛴️'],42:['traffic jam','skip','🚧'],47:['wrong turn',-6,'↩️']}}),
  drive:race('dr','Drive Your Car','Tap to roll. First car to the finish wins.',50,7,{},{events:{5:['green light',3,'🟢'],11:['red light','skip','🔴'],17:['highway',6,'🛣️'],24:['out of fuel','skip','⛽'],31:['puncture',-5,'🔧'],39:['turbo boost',4,'⚡'],46:['speeding fine',-7,'👮']}}),
  money:race('mo','Money Game','Richest player when someone finishes wins.',40,7,{},{money:true,events:{3:['salary +₹300',300,'💼'],7:['rent −₹150',-150,'🏠'],12:['lottery +₹500',500,'🎟️'],16:['repairs −₹200',-200,'🔧'],21:['bonus +₹250',250,'🎁'],26:['tax −₹300',-300,'🧾'],30:['sold goods +₹400',400,'📦'],35:['shopping −₹250',-250,'🛍️']}})
};
})();
