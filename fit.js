(function(){
const c=document.createElement('style');
c.textContent=`
html,body{height:100dvh!important;min-height:0!important;overflow:hidden!important}
body{padding:6px!important;box-sizing:border-box;display:flex;flex-direction:column;align-items:center}
body>a,.sub{display:none!important}
h1{font-size:19px!important;margin:8px 0!important}
.score{flex:none;width:100%;flex-wrap:nowrap!important;overflow-x:auto;justify-content:safe center!important;gap:4px!important;margin:4px 0;padding:3px}
.score .pill{flex:none;width:56px!important}
#board{flex:1 1 0!important;min-height:0!important;width:100%!important;max-width:560px!important;aspect-ratio:auto!important;margin:0;filter:none!important;touch-action:manipulation}
#status{flex:none;margin:2px 0}
#panel{position:fixed;left:0;right:0;bottom:0;z-index:40;max-height:70dvh;overflow:auto;background:#2a2e37;border-radius:20px 20px 0 0;padding:10px;display:flex;flex-direction:column;align-items:center;gap:6px;box-shadow:0 -8px 24px #000a}
#panel[hidden]{display:none}
#onl{flex:none;margin:4px 0}
.bar{flex:none;display:flex;gap:8px;justify-content:center;margin-top:4px}`;
document.head.appendChild(c);
const againBtn=$('again');
const panel=document.createElement('div');panel.id='panel';panel.hidden=true;
[$('mAI').parentNode,$('count'),$('sizes').parentNode].forEach(e=>panel.appendChild(e));
const bar=document.createElement('div');bar.className='bar';
const open=document.createElement('button');open.textContent='☰ Players and grid';
open.onclick=()=>panel.hidden=!panel.hidden;
const home=document.createElement('button');home.textContent='← Games';home.onclick=()=>location.href='index.html';
bar.appendChild(home);bar.appendChild(open);bar.appendChild(againBtn);
const done=document.createElement('button');done.textContent='Done';done.onclick=()=>panel.hidden=true;panel.appendChild(done);
document.body.append(bar,panel);
new MutationObserver(()=>{const s=$('score'),p=s.querySelector('.on');if(p)s.scrollLeft=p.offsetLeft-s.clientWidth/2}).observe($('score'),{childList:true});
// a tap anywhere picks the nearest line, so small squares are still easy to hit
svg.onclick=e=>{
  if((mode==='ai'&&g.turn===2)||(mode==='on'&&(!ref||me!==g.turn||g.n<2)))return;
  const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse()),S=(W-2*P)/g.N,x=(pt.x-P)/S,y=(pt.y-P)/S;
  const lim=(v,m)=>Math.max(0,Math.min(m,v)),hr=lim(Math.round(y),g.N),vc=lim(Math.round(x),g.N);
  if(Math.abs(y-hr)<Math.abs(x-vc))play('h',hr,lim(Math.floor(x),g.N-1));else play('v',lim(Math.floor(y),g.N-1),vc);
};
})();
