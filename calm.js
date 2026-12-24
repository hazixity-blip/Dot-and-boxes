(function(){
const c=document.createElement('style');
c.textContent=`
:root:root{--bg:#263447;--fg:#f4f1ea;--muted:#bcc6d3;--line:#61748e;--card:#31425a;--p1:#6fafd6;--p2:#e59a62;--R:#cc6b63;--G:#66a47a;--B:#5b86bd;--Y:#c99f45}
html,body,body{background:#263447!important}
h1{color:var(--fg)!important;text-shadow:none!important}
button,.roll,.fab{background:#4a6288!important;color:var(--fg)!important;box-shadow:0 2px 0 #1a2433!important}
button.sel,#again,.roll{background:#8fd0bd!important;color:#173029!important}
.pill,.opp{background:#31425a!important;box-shadow:none!important}
.opp.on{box-shadow:0 0 0 2px #8fd0bd!important}
body #stage{box-shadow:none!important}
#stage>svg{filter:none!important;border-color:#61748e!important;box-shadow:none!important;background:#31425a!important}
.cd.R{background:var(--R)!important}.cd.G{background:var(--G)!important}.cd.B{background:var(--B)!important}.cd.Y{background:var(--Y)!important}
.grid a.card{background:#31425a!important;box-shadow:none!important;border:1px solid #61748e!important;text-shadow:none}
.grid a.card:nth-child(6n+1){background:#b9615e!important}
.grid a.card:nth-child(6n+2){background:#4f7cae!important}
.grid a.card:nth-child(6n+3){background:#4f8f6b!important}
.grid a.card:nth-child(6n+4){background:#b98545!important}
.grid a.card:nth-child(6n+5){background:#85699f!important}
.grid a.card:nth-child(6n+0){background:#418c94!important}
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
