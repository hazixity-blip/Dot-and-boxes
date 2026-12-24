(function(){
const rand=n=>Math.floor(Math.random()*n),pick=a=>a[rand(a.length)];
const svg=(w,h)=>'<svg viewBox="0 0 '+w+' '+w+'" style="width:100%;height:100%;max-width:440px"><rect width="'+w+'" height="'+w+'" rx="8" fill="var(--card)"/>'+h+'</svg>';
const R=(x,y,w,f,a='')=>`<rect x="${x}" y="${y}" width="${w}" height="${w}" fill="${f}" ${a}/>`;
const C=(x,y,r,f,a='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${a}/>`;
const T=(x,y,t,s=10,f='var(--fg)')=>`<text x="${x}" y="${y}" font-size="${s}" fill="${f}" text-anchor="middle" pointer-events="none">${t}</text>`;
let sel=null,view=null;

/* Race games: snakes & ladders, travel, drive, money */
function race(key,title,help,N,cols,jump,o={}){
  const rows=Math.ceil(N/cols),S=400/cols;
  const at=n=>{const i=Math.max(n,1)-1,r=Math.floor(i/cols),c=r%2?cols-1-i%cols:i%cols;return [c*S+S/2,(rows-1-r)*S+S/2+(400-rows*S)/2]};
  return {key,title,help,
    newState:f=>({p:[0,0],m:[0,0],skip:0,turn:f,die:0,msg:'Tap the board to roll',over:false,winner:0}),
    valid:s=>Array.isArray(s.p),
    apply(s,mv,me){
      if(s.over)return null;
      const n=JSON.parse(JSON.stringify(s)),i=me-1,d=1+rand(6);
      let to=n.p[i]+d,again=d===6,msg='Rolled '+d;
      if(to>N)to=o.money?N:n.p[i];
      if(jump[to]){msg+=jump[to]>to?' — climbed ahead!':' — slid back!';to=jump[to]}
      const e=(o.events||{})[to];
      if(e){msg+=' — '+e[0];if(e[1]==='skip')again=false,n.skip=me;else if(o.money)n.m[i]+=e[1];else to=Math.max(1,Math.min(N,to+e[1]))}
      n.p[i]=to;n.die=d;n.msg=msg;
      if(to===N){
        n.over=true;
        if(o.money){n.m[i]+=200;n.winner=n.m[0]===n.m[1]?0:n.m[0]>n.m[1]?1:2}else n.winner=me;
      }
      let next=again?me:3-me;
      if(n.skip===next&&next!==me){n.skip=0;next=me}
      n.turn=next;return n;
    },
    ai:()=>1,
    render(s,can,stage){
      let h='';
      for(let k=1;k<=N;k++){const [x,y]=at(k),e=(o.events||{})[k];
        h+=R(x-S/2+1,y-S/2+1,S-2,e?'var(--line)':'var(--bg)')+T(x,y-S/5,k,S/5)+(e?T(x,y+S/4,e[2],S/3):'')}
      for(const a in jump){const [x,y]=at(+a),[u,v]=at(jump[a]),up=jump[a]>a;
        h+=`<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${up?'#b7791f':'#2f9e44'}" stroke-width="${up?5:8}" stroke-linecap="round" opacity=".65" ${up?'stroke-dasharray="4 3"':''}/>`+(up?'':T(x,y+5,'🐍',S/2))}
      s.p.forEach((p,i)=>{const [x,y]=at(p);h+=C(x+(i?7:-7),y+5,S/6,`var(--p${i+1})`,'stroke="var(--card)" stroke-width="2"')});
      h+=T(200,412,s.msg+(o.money?`  |  ₹${s.m[0]} vs ₹${s.m[1]}`:''),13);
      stage.innerHTML=svg(420,`<g transform="translate(10,0)">${h}</g>`);
      stage.onclick=()=>Online.play(1);
    }};
}

/* Ludo */
const path=[];
[[6,1,6,5],[5,6,0,6],[0,7,0,7],[0,8,5,8],[6,9,6,14],[7,14,7,14],[8,14,8,9],[9,8,14,8],[14,7,14,7],[14,6,9,6],[8,5,8,0],[7,0,7,0],[6,0,6,0]].forEach(([a,b,c,d])=>{
  const n=Math.max(Math.abs(c-a),Math.abs(d-b));for(let i=0;i<=n;i++)path.push([a+Math.sign(c-a)*i,b+Math.sign(d-b)*i])});
const abs=(p,k)=>(k+p*26)%52,SAFE=[0,8,13,21,26,34,39,47];
const movable=(s,p,d)=>[0,1,2,3].filter(i=>{const k=s.t[p-1][i];return k<0?d===6:k+d<=56});
const ludo={key:'lu',title:'Ludo',help:'Tap to roll, then tap a token. A 6 brings a token out.',
  newState:f=>({t:[[-1,-1,-1,-1],[-1,-1,-1,-1]],turn:f,die:0,last:0,over:false,winner:0}),
  valid:s=>Array.isArray(s.t),
  apply(s,m,p){
    if(s.over)return null;
    const n=JSON.parse(JSON.stringify(s));
    if(!n.die){const d=1+rand(6);n.last=d;if(movable(n,p,d).length)n.die=d;else n.turn=3-p;return n}
    if(!movable(n,p,n.die).includes(m))return null;
    const t=n.t[p-1],k=t[m]<0?0:t[m]+n.die;t[m]=k;
    let bonus=n.die===6||k===56;
    if(k<=50){const a=abs(p-1,k),o=n.t[2-p];if(!SAFE.includes(a))o.forEach((q,i)=>{if(q>=0&&q<=50&&abs(2-p,q)===a){o[i]=-1;bonus=true}})}
    if(t.every(q=>q===56)){n.over=true;n.winner=p}
    n.die=0;n.turn=bonus?p:3-p;return n;
  },
  ai(s,p){
    if(!s.die)return 0;
    const score=i=>{const k=s.t[p-1][i],x=this.apply(s,i,p),hit=x.t[2-p].filter(q=>q<0).length>s.t[2-p].filter(q=>q<0).length;return (hit?200:0)+(k<0?100:k+s.die===56?150:k)+Math.random()};
    return movable(s,p,s.die).sort((a,b)=>score(b)-score(a))[0];
  },
  render(s,can,stage){
    let h=R(0,0,90,'var(--p1)','opacity=".25"')+R(135,135,90,'var(--p2)','opacity=".25"');
    path.forEach(([r,c],i)=>{h+=R(c*15,r*15,15,i===0?'var(--p1)':i===26?'var(--p2)':'var(--bg)','stroke="var(--line)"')+(SAFE.includes(i)?T(c*15+7.5,r*15+11,'★'):'')});
    for(let i=1;i<6;i++)h+=R(i*15,105,15,'var(--p1)','opacity=".6"')+R((14-i)*15,105,15,'var(--p2)','opacity=".6"');
    s.t.forEach((t,p)=>t.forEach((k,i)=>{
      let r,c;
      if(k<0){r=(p?11:2)+(i>>1)*1.5;c=(p?11:2)+i%2*1.5}
      else if(k>50){r=7;c=p?14-(k-50):k-50;if(k===56){r=6.4+i*.4;c=p?7.8:6.2}}
      else [r,c]=path[abs(p,k)];
      const on=can&&s.die&&s.turn===p+1&&movable(s,p+1,s.die).includes(i);
      h+=C(c*15+7.5+(k>=0?i-1.5:0),r*15+7.5,6,`var(--p${p+1})`,`data-m="${i}" data-p="${p+1}" stroke="${on?'var(--fg)':'var(--card)'}" stroke-width="2" ${on?'class="pulse"':''}`);
    }));
    h+=T(112,117,s.die||s.last||'🎲',22);
    stage.innerHTML=svg(225,h);
    stage.onclick=e=>{const d=e.target.dataset;if(!s.die)Online.play(0);else if(+d.p===s.turn)Online.play(+d.m)};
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
  newState:()=>({b:Array.from({length:49},(_,i)=>{const r=Math.floor(i/7),c=i%7;return (r<2||r>4)&&(c<2||c>4)?'x':i===24?'0':'1'}).join(''),turn:1,over:false,winner:0}),
  valid:s=>typeof s.b==='string'&&s.b.length===49,
  apply(s,m){
    const v=pmoves(s.b).find(x=>x.f===m.f&&x.t===m.t);if(!v)return null;
    const b=s.b.split('');b[v.f]=b[v.x]='0';b[v.t]='1';
    const n=b.join(''),over=!pmoves(n).length;
    return {b:n,turn:1,over,winner:over&&count(n,1)===1?1:0};
  },
  render(s,can,stage){
    const ms=can?pmoves(s.b):[];let h='';
    for(let i=0;i<49;i++)if(s.b[i]!=='x')h+=C(i%7*56+32,Math.floor(i/7)*56+32,s.b[i]==='1'?20:9,s.b[i]==='1'?'var(--p1)':'var(--line)',`data-i="${i}" stroke="var(--fg)" stroke-width="${sel===i?4:0}"`);
    h+=T(60,40,'Pegs: '+count(s.b,1),15);
    stage.innerHTML=svg(400,h);tapMove(stage,ms,()=>this.render(s,can,stage));
  }};

window.Games={ludo,checkers,morris,solitaire,
  snakes:race('sl','Snakes & Ladders','Tap to roll. Reach 100 exactly.',100,10,{4:14,9:31,20:38,28:84,40:59,63:81,71:91,17:7,54:34,62:19,64:60,87:24,93:73,95:75,99:78}),
  travel:race('tr','Travel Game','Tap to roll. Race to the destination.',50,7,{},{events:{6:['train ride',4,'🚆'],13:['flat tyre','skip','🛞'],19:['flight',5,'✈️'],27:['lost bags',-4,'🧳'],34:['ferry',3,'⛴️'],42:['traffic jam','skip','🚧'],47:['wrong turn',-6,'↩️']}}),
  drive:race('dr','Drive Your Car','Tap to roll. First car to the finish wins.',50,7,{},{events:{5:['green light',3,'🟢'],11:['red light','skip','🔴'],17:['highway',6,'🛣️'],24:['out of fuel','skip','⛽'],31:['puncture',-5,'🔧'],39:['turbo boost',4,'⚡'],46:['speeding fine',-7,'👮']}}),
  money:race('mo','Money Game','Richest player when someone finishes wins.',40,7,{},{money:true,events:{3:['salary +₹300',300,'💼'],7:['rent −₹150',-150,'🏠'],12:['lottery +₹500',500,'🎟️'],16:['repairs −₹200',-200,'🔧'],21:['bonus +₹250',250,'🎁'],26:['tax −₹300',-300,'🧾'],30:['sold goods +₹400',400,'📦'],35:['shopping −₹250',-250,'🛍️']}})
};
})();
