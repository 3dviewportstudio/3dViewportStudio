# Marco Antonio · Dirección: "cuadro eléctrico". Carbón, ámbar de filamento y los colores reales de los
# cables (marrón, azul, amarillo-verde). Archivo Black + JetBrains Mono. Microinteracción: un interruptor
# de verdad enciende la portada; cables con pulsos; magnetotérmicos que suben al aparecer; polímetro.
from common import e, form, notice, footer_note

ART = "Cuadro eléctrico: carbón, ámbar y los colores reales de los cables, Archivo Black. Un interruptor enciende la portada, pulsos por los cables, magnetotérmicos que suben y un polímetro con la nota."


def build(b):
    brk = "".join(f'''<li class="br rv" style="--d:{i*.15}s">
  <button type="button" class="brk" aria-pressed="true" aria-label="Interruptor de {e(s[1])}"><span class="lever"></span></button>
  <span class="led" aria-hidden="true"></span>
  <h3>{e(s[1])}</h3><p>{e(s[2])}</p></li>''' for i, s in enumerate(b["services"]))
    wires = '<svg class="wires" viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true"><path class="w1" d="M0 14 H1200"/><path class="w2" d="M0 30 H1200"/><path class="w3" d="M0 46 H1200"/><path class="w3s" d="M0 46 H1200"/><path class="pulse p1" d="M0 14 H1200"/><path class="pulse p2" d="M0 30 H1200"/></svg>'
    body = f'''
{notice(b)}
<header class="top"><span class="logo">MARCO ANTONIO<small>Electricista y fontanero</small></span><a class="top-cta" href="#presupuesto">Presupuesto</a></header>
<main id="main">
<section class="hero" id="hero">
  <div class="glow" aria-hidden="true"></div>
  <div class="hero-t">
    <p class="mono">Po. Pujada, 21 · Barcelona</p>
    <h1><span>Luz,</span> <span>enchufes</span> <span>y lo que</span> <span class="am">no funciona.</span></h1>
    <p class="lead">Averías eléctricas, puntos de luz y también fontanería. Cuéntalo por WhatsApp y te dicen qué hace falta.</p>
    <div class="ctas"><a class="btn" href="#presupuesto">Pedir presupuesto</a><a class="btn ghost" href="tel:{b["tel"]}">{e(b["phone"])}</a></div>
  </div>
  <div class="hero-i">
    <svg class="bulb" viewBox="0 0 160 240" aria-hidden="true">
      <path class="cable" d="M80 0 V40"/>
      <rect x="62" y="40" width="36" height="34" rx="4" class="cap"/>
      <path class="glass" d="M80 210c-42 0-64-34-64-68 0-30 18-46 30-58 8-8 10-10 10-14h48c0 4 2 6 10 14 12 12 30 28 30 58 0 34-22 68-64 68z"/>
      <path class="fil" d="M68 80 v40 l6 -10 l6 10 l6 -10 l6 10 v-40"/>
    </svg>
    <button type="button" class="switch" aria-pressed="false" id="sw"><span class="sr">Encender la luz</span><span class="rocker" aria-hidden="true"></span></button>
    <p class="mono hint" aria-hidden="true">Pulsa el interruptor</p>
  </div>
</section>
{wires}
<section class="panel-s">
  <div class="p-h rv"><p class="mono">Cuadro de servicios</p><h2>Qué le puedes pedir.</h2><p>{e(b["services_text"])}</p></div>
  <ul class="panel">{brk}</ul>
</section>
<section class="meter-s">
  <div class="meter rv" aria-hidden="true"><div class="lcd"><span data-count="{e(b["rating"])}">{e(b["rating"])}</span></div><div class="dial"><i></i></div><div class="jacks"><span></span><span></span><span></span></div></div>
  <div class="rv"><h2>{e(b["rating"])} sobre 5 en Google</h2><p>Con {e(b["reviews"])} reseñas de clientes. <a href="{e(b["maps"])}" target="_blank" rel="noopener">Leerlas en Google Maps</a></p></div>
</section>
{wires}
<section class="quote" id="presupuesto"><div class="q rv">{form(b)}</div></section>
<section class="where"><div class="rv"><h2>{e(b["where_title"])}</h2><p>{e(b["address"])} · <a href="tel:{b["tel"]}">{e(b["phone"])}</a></p><a class="btn" href="{e(b["maps"])}" target="_blank" rel="noopener">Cómo llegar</a></div></section>
</main>
<footer class="foot"><p>{footer_note(b)}</p></footer>
'''
    css = r"""
:root{--bg:#121212;--bg2:#1b1b1b;--cream:#f5f1e6;--amb:#ffb400;--brn:#7a4a2a;--blu:#2f6fd6;--yg:#d8c81e;--gr:#2e9e4f;--mut:#a59f92;--focus:#ffb400}
body{background:var(--bg);color:var(--cream);font:400 17px/1.6 'JetBrains Mono',monospace}
.notice{background:var(--amb);color:#111;text-align:center;padding:9px 20px;font-size:13px}
.top{display:flex;justify-content:space-between;align-items:center;padding:16px clamp(16px,4vw,56px);border-bottom:1px solid #2a2a2a}
.logo{font:400 22px/1 'Archivo Black',sans-serif;display:grid;gap:4px}.logo small{font:400 12px 'JetBrains Mono',monospace;color:var(--mut)}
.top-cta{color:var(--amb);text-decoration:none;border:2px solid var(--amb);padding:9px 14px;border-radius:6px;font-weight:700;font-size:14px}
.mono{font-size:13px;color:var(--mut);letter-spacing:.04em;margin:0 0 18px}
.hero{position:relative;display:grid;grid-template-columns:1.3fr .7fr;gap:30px;align-items:center;padding:clamp(30px,5vw,70px) clamp(16px,4vw,56px);overflow:hidden;transition:background .5s,color .5s}
.glow{position:absolute;right:12%;top:50%;width:900px;height:900px;margin:-450px -450px 0 0;border-radius:50%;background:radial-gradient(circle,rgba(255,196,64,.55),rgba(255,180,0,.12) 40%,transparent 65%);opacity:0;transition:opacity .25s;pointer-events:none}
.hero.on{background:#fff3d0;color:#16130c}
.hero.on .glow{opacity:1;animation:flick .5s steps(2)}
.hero.on .mono{color:#6e6650}
@keyframes flick{0%{opacity:.2}30%{opacity:1}45%{opacity:.4}60%,100%{opacity:1}}
.hero-t{position:relative}
h1{font:400 clamp(48px,7.2vw,112px)/.96 'Archivo Black',sans-serif;margin:0;letter-spacing:-.02em;text-transform:uppercase}
h1 span{display:inline-block}
h1 .am{color:var(--amb);display:block}
.hero.on h1 .am{color:#c96f00}
.lead{max-width:40ch;margin:24px 0 28px;font-size:15.5px;color:inherit;opacity:.85}
.ctas{display:flex;flex-wrap:wrap;gap:12px}
.btn{text-decoration:none;background:var(--amb);color:#111;font-weight:700;padding:16px 22px;border-radius:6px;transition:transform .15s,box-shadow .15s;font-size:15px}
.btn:hover{transform:translateY(-2px);box-shadow:0 0 0 4px rgba(255,180,0,.3)}
.btn.ghost{background:transparent;color:inherit;box-shadow:inset 0 0 0 2px currentColor}
.hero-i{position:relative;display:grid;justify-items:center;gap:16px}
.bulb{width:min(200px,50vw);overflow:visible}
.bulb .cable{stroke:#444;stroke-width:6}.bulb .cap{fill:#777}
.bulb .glass{fill:rgba(255,255,255,.06);stroke:#555;stroke-width:3;transition:fill .3s,stroke .3s}
.bulb .fil{fill:none;stroke:#555;stroke-width:3;stroke-linejoin:round;transition:stroke .2s}
.hero.on .bulb .glass{fill:rgba(255,214,102,.75);stroke:#e0a400}
.hero.on .bulb .fil{stroke:#fff;filter:drop-shadow(0 0 6px #fff)}
.switch{width:86px;height:128px;border-radius:14px;background:#f3f1ea;border:0;box-shadow:0 10px 30px -10px rgba(0,0,0,.7),inset 0 0 0 2px #d8d4c8;cursor:pointer;display:grid;place-items:center}
.rocker{width:46px;height:84px;border-radius:8px;background:linear-gradient(#fff 0 50%,#e4e0d5 50%);box-shadow:inset 0 -3px 0 #cfcab9,0 2px 0 #bdb8a8;transition:background .15s,box-shadow .15s}
.switch[aria-pressed="true"] .rocker{background:linear-gradient(#e4e0d5 0 50%,#fff 50%);box-shadow:inset 0 3px 0 #cfcab9,0 -2px 0 #bdb8a8}
.hint{margin:0}
.hero.on .hint{visibility:hidden}
.wires{display:block;width:100%;height:60px;background:var(--bg)}
.wires path{fill:none;stroke-width:9}
.w1{stroke:var(--brn)}.w2{stroke:var(--blu)}.w3{stroke:#2e9e4f}.w3s{stroke:var(--yg);stroke-dasharray:22 22}
.pulse{stroke:#fff;stroke-width:3!important;stroke-dasharray:40 1160;stroke-linecap:round;animation:zap 2.2s linear infinite;opacity:.9}
.p2{animation-delay:1.1s;animation-duration:2.6s}
@keyframes zap{from{stroke-dashoffset:1200}to{stroke-dashoffset:0}}
.panel-s{padding:clamp(56px,8vw,100px) clamp(16px,4vw,56px)}
.p-h{max-width:640px}
h2{font:400 clamp(36px,5vw,64px)/1 'Archivo Black',sans-serif;text-transform:uppercase;margin:0 0 12px;letter-spacing:-.01em}
.p-h p:last-child{color:var(--mut)}
.panel{list-style:none;margin:44px 0 0;padding:clamp(18px,3vw,34px);display:grid;grid-template-columns:repeat(3,1fr);gap:20px;background:#d9d6cd;border-radius:10px;color:#16130c;box-shadow:inset 0 0 0 10px #c7c3b8}
.br{background:#efede6;border-radius:6px;padding:22px 20px;display:grid;grid-template-columns:auto 1fr;gap:6px 16px;align-items:start;border-top:14px solid #bfbab0}
.brk{grid-row:1/4;width:56px;height:110px;border-radius:6px;background:#f8f7f2;border:2px solid #b9b4a8;position:relative;cursor:pointer}
.lever{position:absolute;left:10px;right:10px;height:40px;border-radius:4px;background:var(--bg);top:58px;transition:top .35s cubic-bezier(.3,1.6,.5,1)}
.br.in .brk[aria-pressed="true"] .lever{top:8px}
.led{width:10px;height:10px;border-radius:50%;background:#7b2a22;margin-top:4px}
.br.in .brk[aria-pressed="true"]~.led{background:#3ddc6e;box-shadow:0 0 10px #3ddc6e}
.br h3{font:400 22px/1.1 'Archivo Black',sans-serif;margin:0;grid-column:2}.br p{margin:0;font-size:14px;color:#4c473c;grid-column:2}
.meter-s{display:flex;flex-wrap:wrap;align-items:center;gap:clamp(30px,6vw,80px);padding:clamp(40px,6vw,80px) clamp(16px,4vw,56px)}
.meter{width:220px;background:var(--amb);border-radius:26px;padding:20px;box-shadow:inset 0 0 0 6px #e09c00}
.lcd{background:#a9b79a;border-radius:8px;padding:12px 14px;text-align:right;font:700 64px/1 'JetBrains Mono',monospace;color:#1e2618;box-shadow:inset 0 3px 8px rgba(0,0,0,.35)}
.dial{width:96px;height:96px;margin:20px auto 14px;border-radius:50%;background:#222;position:relative;box-shadow:0 0 0 6px #333}
.dial i{position:absolute;left:44px;top:8px;width:8px;height:40px;background:#eee;border-radius:4px;transform-origin:4px 40px;transform:rotate(-60deg);transition:transform 1.2s cubic-bezier(.3,1.5,.5,1) .4s}
.meter.in .dial i{transform:rotate(40deg)}
.jacks{display:flex;justify-content:space-around}.jacks span{width:18px;height:18px;border-radius:50%;background:#111;box-shadow:0 0 0 3px #333}.jacks span:nth-child(3){box-shadow:0 0 0 3px #c22}
.meter-s a{color:var(--amb)}
.meter-s p{color:var(--mut)}
.quote{padding:clamp(56px,8vw,100px) clamp(16px,4vw,56px)}
.q{max-width:880px;margin:0 auto;background:var(--bg2);border:1px solid #2e2e2e;border-radius:14px;padding:clamp(22px,4vw,46px)}
.f-title{font:400 clamp(32px,4.4vw,52px)/1 'Archivo Black',sans-serif;text-transform:uppercase;margin:0 0 10px}
.f-text{color:var(--mut);margin:0 0 24px;font-size:15px}
.f form{display:grid;gap:20px}
.f legend,.f-field>span{font-size:13px;color:var(--amb);margin-bottom:10px;display:block;letter-spacing:.06em;text-transform:uppercase}
.chip{background:transparent;border:2px solid #3a3a3a;border-radius:6px;padding:10px 14px;font:500 14px 'JetBrains Mono',monospace;transition:border-color .15s,background .15s,color .15s}
.chip:hover{border-color:var(--amb)}
.chip[aria-pressed="true"]{background:var(--amb);border-color:var(--amb);color:#111;box-shadow:0 0 18px rgba(255,180,0,.45)}
.f-field input,.f-field textarea{background:#101010;border:2px solid #333;border-radius:6px;padding:13px 14px;font:400 15px 'JetBrains Mono',monospace;color:var(--cream)}
.f-field input:focus,.f-field textarea:focus{outline:none;border-color:var(--amb)}
::placeholder{color:#8b867b}
.f-err{color:#ff8a7a;margin:0;font-weight:700}
.f-send{justify-self:start;border:0;background:var(--amb);color:#111;font:700 15px 'JetBrains Mono',monospace;padding:17px 24px;border-radius:6px;cursor:pointer;transition:box-shadow .2s}
.f-send:hover{box-shadow:0 0 0 4px rgba(255,180,0,.3),0 0 30px rgba(255,180,0,.4)}
.f-small{font-size:13px;color:var(--mut);margin:0}
.f-ok h3{font:400 34px 'Archivo Black',sans-serif;text-transform:uppercase;margin:0}
.f-act{border:2px solid var(--cream);border-radius:6px;padding:12px 16px;font:700 14px 'JetBrains Mono',monospace;background:transparent}
.f-main{background:#1f9d55;border-color:#1f9d55;color:#fff}
.shake{animation:shake .35s}@keyframes shake{25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}
.where{padding:0 clamp(16px,4vw,56px) clamp(60px,8vw,100px)}
.where p{color:var(--mut)}.where a:not(.btn){color:var(--amb)}
.foot{border-top:1px solid #2a2a2a;padding:24px clamp(16px,4vw,56px);font-size:13px;color:var(--mut)}.foot a{color:var(--cream)}
@media (max-width:860px){
  .hero{grid-template-columns:1fr}.hero-i{grid-template-columns:auto auto;align-items:center;justify-content:center;order:-1}.bulb{width:120px}.hint{grid-column:1/-1}
  .switch{width:66px;height:98px}.rocker{width:36px;height:64px}
  .panel{grid-template-columns:1fr}
}
"""
    js = r"""
(()=>{const h=document.getElementById('hero'),sw=document.getElementById('sw');
const set=v=>{h.classList.toggle('on',v);sw.setAttribute('aria-pressed',String(v));sw.querySelector('.sr').textContent=v?'Apagar la luz':'Encender la luz';};
sw.addEventListener('click',()=>set(sw.getAttribute('aria-pressed')!=='true'));
setTimeout(()=>set(true),window.RM?0:1300);
document.querySelectorAll('.brk').forEach(b=>b.addEventListener('click',()=>b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'))));
})();
"""
    fonts = "family=Archivo+Black&family=JetBrains+Mono:wght@400;500;700"
    return dict(fonts=fonts, css=css, body=body, js=js, theme="#121212")
