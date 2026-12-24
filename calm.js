(function(){
const c=document.createElement('style');
c.textContent=`
:root:root{--bg:#1e2128;--fg:#e8e6e1;--muted:#a3a6ad;--line:#4b505c;--card:#2a2e37;--p1:#8fb3c9;--p2:#d6b07c;--R:#b9736c;--G:#7f9e7a;--B:#7189a8;--Y:#c2a45f}
html,body,body{background:#1e2128!important}
h1{color:var(--fg)!important;text-shadow:none!important}
button,.roll,.fab{background:#353a45!important;color:var(--fg)!important;box-shadow:0 2px 0 #14161b!important}
button.sel,#again,.roll{background:#d8d2c4!important;color:#22252c!important}
.pill,.opp{background:#2a2e37!important;box-shadow:none!important}
.opp.on{box-shadow:0 0 0 2px #d8d2c4!important}
body #stage{box-shadow:none!important}
#stage>svg{filter:saturate(.45) brightness(.9)!important;border-color:#4b505c!important;box-shadow:none!important;background:#2a2e37!important}
.cd.R{background:var(--R)!important}.cd.G{background:var(--G)!important}.cd.B{background:var(--B)!important}.cd.Y{background:var(--Y)!important}
.grid a.card{background:#2a2e37!important;box-shadow:none!important;border:1px solid #4b505c!important;text-shadow:none}
.mute{position:fixed;top:8px;left:${location.pathname.includes('uno')?'70px':'10px'};width:42px;padding:0;z-index:25}`;
document.head.appendChild(c);
// sound and vibration stay off until switched on
let on=false;try{on=localStorage.getItem('sound')==='1'}catch(e){}
const real=window.sfx;window.sfx=n=>{if(on&&n!=='tap'&&real)real(n)};
const b=document.createElement('button');b.className='mute';
const show=()=>{b.textContent=on?'🔊':'🔇';b.setAttribute('aria-label',on?'Turn sound off':'Turn sound on')};show();
b.onclick=()=>{on=!on;try{localStorage.setItem('sound',on?'1':'0')}catch(e){}show()};
document.body.appendChild(b);
})();
