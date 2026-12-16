# Tapisseria B&H · Dirección: "capitoné de coche". Piel granate, hilo crema, negro y cromo.
# Oswald + Manrope. Movimiento: asiento de coche dibujado cuyas costuras se cosen fila a fila,
# piel capitoné con botones, bloque de gomaespuma que se aplasta al pulsar y recupera la forma.
from common import e, form, notice, footer_note

ART = "Capitoné de coche: piel granate, hilo crema y cromo, Oswald. Asiento cuyas costuras se cosen fila a fila, fondo capitoné con botones y un bloque de gomaespuma que se aplasta al pulsarlo."


def seat():
    rows = []
    for i, y in enumerate([96, 128, 160, 192, 224, 256]):
        rows.append(f'<path style="--i:{i}" d="M128 {y} H192"/>')
    for i, y in enumerate([312, 340, 366]):
        rows.append(f'<path style="--i:{i+6}" d="M96 {y} H224"/>')
    btn = "".join(f'<circle cx="160" cy="{y}" r="4" class="btn-d"/>' for y in (112, 144, 176, 208, 240)) + "".join(f'<circle cx="{x}" cy="{y}" r="4" class="btn-d"/>' for x in (128, 160, 192) for y in (326, 354))
    return f'''<svg class="seat" viewBox="0 0 320 420" role="img" aria-label="Asiento de coche en piel capitoné; sus costuras se cosen fila a fila">
  <rect x="14" y="6" width="292" height="404" rx="150" class="halo"/>
  <path d="M142 62v16M178 62v16" class="chrome"/>
  <rect x="116" y="14" width="88" height="50" rx="22" class="hr"/>
  <path d="M82 76 Q78 66 92 66 H228 Q242 66 238 76 L224 282 H96 Z" class="back"/>
  <path d="M122 72 L120 276 M198 72 L200 276" class="bol"/>
  <path d="M122 72 H198 L200 276 H120 Z" class="panel"/>
  <path d="M40 304 Q44 288 68 286 H252 Q276 288 280 304 L286 372 Q286 392 264 392 H56 Q34 392 34 372 Z" class="cush"/>
  <path d="M92 292 L88 382 M228 292 L232 382" class="bol"/>
  <path d="M92 292 H228 L232 382 H88 Z" class="panel"/>
  <g class="stitch">{"".join(rows)}</g>
  <g>{btn}</g>
  <path d="M64 398 L46 414 M256 398 L274 414" class="chrome"/>
</svg>'''


def build(b):
    svcs = "".join(f'''<li class="sv rv" style="--d:{i*.1}s"><span class="n">0{i+1}</span><h3>{e(s[1])}</h3><p>{e(s[2])}</p></li>''' for i, s in enumerate(b["services"]))
    body = f'''
{notice(b)}
<header class="top"><span class="logo">B&amp;H<small>Tapisseria · Horta-Guinardó</small></span><a class="top-cta" href="#presupuesto">Presupuesto</a></header>
<main id="main">
<section class="hero">
  <div class="hero-t">
    <p class="k">Carrer de Garriga i Roca, 4-6</p>
    <h1><span>Asientos,</span><span>cortinas</span><span class="th">y gomaespuma.</span></h1>
    <p class="lead">Tapicería de coche, cortinas y relleno a medida. Cuéntanos qué quieres renovar y de qué material.</p>
    <div class="ctas"><a class="btn" href="#presupuesto">Presupuesto por WhatsApp</a><a class="btn ghost" href="tel:{b["tel"]}">{e(b["phone"])}</a></div>
  </div>
  <div class="hero-i">{seat()}</div>
</section>
<div class="stitchline" aria-hidden="true"></div>
<section class="svc">
  <div class="s-h rv"><h2>Qué se tapiza en el taller.</h2><p>{e(b["services_text"])}</p></div>
  <ul class="svs">{svcs}</ul>
</section>
<section class="foam-s">
  <button type="button" class="foam" aria-label="Bloque de gomaespuma: púlsalo para aplastarlo"><span>Púlsame</span></button>
  <div class="rv"><h2>Relleno a medida.</h2><p>Gomaespuma para asientos y cojines, cortada a la medida de cada uno.</p></div>
</section>
<section class="rate"><div class="rv"><p class="big"><span data-count="{e(b["rating"])}">{e(b["rating"])}</span></p><p>de media en Google, en {e(b["reviews"])} reseñas. <a href="{e(b["maps"])}" target="_blank" rel="noopener">Leerlas</a></p></div></section>
<section class="quote" id="presupuesto"><div class="q rv">{form(b)}</div></section>
<section class="where"><div class="rv"><h2>{e(b["where_title"])}</h2><p>{e(b["address"])} · <a href="tel:{b["tel"]}">{e(b["phone"])}</a></p><a class="btn" href="{e(b["maps"])}" target="_blank" rel="noopener">Cómo llegar</a></div></section>
</main>
<footer class="foot"><p>{footer_note(b)}</p></footer>
'''
    css = r"""
:root{--ox:#5b1a1e;--ox2:#7a2629;--thr:#efe3cf;--ink:#141111;--chr:#c9ccd0;--mut:#6a5f58;--cream:#f7f1e7;--focus:#e0b25a}
body{background:var(--cream);color:var(--ink);font:400 17px/1.6 'Manrope',system-ui,sans-serif}
.notice{background:var(--ink);color:var(--thr);text-align:center;padding:9px 20px;font-size:13.5px}
.top{display:flex;justify-content:space-between;align-items:center;padding:16px clamp(16px,4vw,56px);background:var(--ink);color:var(--thr)}
.logo{font:700 30px/1 'Oswald',sans-serif;letter-spacing:.02em;display:grid;gap:4px}.logo small{font:500 12px 'Manrope',sans-serif;color:#b9ada0;letter-spacing:.06em;text-transform:uppercase}
.top-cta{color:var(--thr);text-decoration:none;font-weight:700;border:1.5px dashed var(--thr);padding:9px 14px;border-radius:8px}
.hero{display:grid;grid-template-columns:1.2fr .8fr;gap:30px;align-items:center;padding:clamp(30px,5vw,70px) clamp(16px,4vw,56px);color:var(--thr);
  background-color:var(--ox);background-image:radial-gradient(circle,#2a0b0d 3px,rgba(0,0,0,.25) 4px,transparent 6px),radial-gradient(circle at 50% 50%,rgba(255,255,255,.08),transparent 60%),linear-gradient(45deg,transparent 48.5%,rgba(0,0,0,.35) 49.5% 50.5%,transparent 51.5%),linear-gradient(-45deg,transparent 48.5%,rgba(0,0,0,.35) 49.5% 50.5%,transparent 51.5%);
  background-size:70px 70px;background-position:35px 35px,0 0,0 0,0 0}
.k{font-weight:700;letter-spacing:.1em;text-transform:uppercase;font-size:13px;color:#e8b9a6;margin:0 0 16px}
h1{font:700 clamp(50px,6.6vw,108px)/1 'Oswald',sans-serif;text-transform:uppercase;margin:0;letter-spacing:-.01em}
h1 span{display:block;transform:scaleY(.2);transform-origin:bottom;opacity:0;animation:puff .9s cubic-bezier(.3,1.7,.5,1) forwards}
h1 span:nth-child(2){animation-delay:.15s}h1 span:nth-child(3){animation-delay:.3s}
@keyframes puff{to{transform:none;opacity:1}}
h1 .th{color:#f0c36a}
.lead{max-width:40ch;margin:24px 0 28px;color:#f0dcd2}
.ctas{display:flex;flex-wrap:wrap;gap:12px}
.btn{text-decoration:none;background:var(--thr);color:var(--ox);font-weight:800;padding:16px 24px;border-radius:12px;outline:2px dashed var(--ox);outline-offset:-6px;transition:transform .12s}
.btn:active{transform:scale(.94,.88)}
.btn:hover{background:#fff}
.btn.ghost{background:transparent;color:var(--thr);outline-color:var(--thr)}
.seat{width:min(400px,100%);justify-self:center;overflow:visible;filter:drop-shadow(0 30px 30px rgba(0,0,0,.4))}
.halo{fill:rgba(239,227,207,.1);stroke:rgba(239,227,207,.5);stroke-width:2;stroke-dasharray:3 9;stroke-linecap:round}
.hr,.back,.cush{fill:#9d4a1f;stroke:#25100a;stroke-width:3}
.panel{fill:#c9772f;stroke:#25100a;stroke-width:2.5}
.bol{fill:none;stroke:#25100a;stroke-width:3}
.btn-d{fill:#25100a}
.chrome{stroke:var(--chr);stroke-width:7;stroke-linecap:round;fill:none}
.stitch path{fill:none;stroke:var(--thr);stroke-width:2.4;stroke-dasharray:6 6;clip-path:inset(0 100% 0 0);animation:sew .7s linear forwards;animation-delay:calc(.6s + var(--i)*.35s)}
@keyframes sew{to{clip-path:inset(0 0 0 0)}}
.stitchline{height:20px;background:var(--ink);background-image:linear-gradient(90deg,var(--thr) 50%,transparent 50%);background-size:24px 3px;background-repeat:repeat-x;background-position:0 50%;animation:thread 1.5s linear infinite}
@keyframes thread{to{background-position:24px 50%}}
.svc{padding:clamp(56px,8vw,100px) clamp(16px,4vw,56px)}
h2{font:700 clamp(40px,5.4vw,78px)/.95 'Oswald',sans-serif;text-transform:uppercase;margin:0 0 12px}
.s-h p{color:var(--mut)}
.svs{list-style:none;padding:0;margin:40px 0 0;display:grid;grid-template-columns:repeat(3,1fr);gap:20px}
.sv{background:var(--ink);color:var(--thr);border-radius:20px;padding:28px;position:relative;
  background-image:radial-gradient(circle,rgba(255,255,255,.07) 1.5px,transparent 2px);background-size:12px 12px}
.sv::before{content:"";position:absolute;inset:10px;border:2px dashed rgba(239,227,207,.45);border-radius:14px;pointer-events:none;transition:border-color .3s}
.sv:hover::before{border-color:var(--thr)}
.n{font:700 46px/1 'Oswald',sans-serif;color:#c7524f}
.sv h3{font:700 26px/1.1 'Oswald',sans-serif;text-transform:uppercase;margin:14px 0 8px}.sv p{margin:0;color:#cbbfb0}
.foam-s{display:flex;flex-wrap:wrap;align-items:center;gap:clamp(30px,6vw,80px);padding:0 clamp(16px,4vw,56px) clamp(56px,8vw,90px)}
.foam{width:220px;height:150px;border:0;border-radius:20px;background:#f2d36b;background-image:radial-gradient(circle,rgba(0,0,0,.09) 2px,transparent 3px),radial-gradient(circle,rgba(0,0,0,.06) 1.5px,transparent 2.5px);background-size:14px 14px,9px 9px;background-position:0 0,4px 6px;
  box-shadow:inset 0 -12px 0 rgba(0,0,0,.08),0 20px 30px -20px rgba(0,0,0,.5);cursor:pointer;transform-origin:bottom;transition:transform .5s cubic-bezier(.3,1.9,.4,1);font:700 18px 'Oswald',sans-serif;text-transform:uppercase;color:#6b5414}
.foam:active,.foam.sq{transform:scale(1.12,.6);transition:transform .12s ease-out}
.foam-s p{color:var(--mut);max-width:40ch}
.rate{background:var(--ox);color:var(--thr);padding:clamp(56px,7vw,90px) clamp(16px,4vw,56px)}
.big{font:700 clamp(120px,18vw,250px)/.8 'Oswald',sans-serif;margin:0 0 .2em}
.rate a{color:var(--thr)}
.quote{padding:clamp(56px,8vw,100px) clamp(16px,4vw,56px)}
.q{max-width:880px;margin:0 auto;background:#fff;border-radius:24px;padding:clamp(24px,4vw,48px);position:relative;box-shadow:0 30px 60px -40px rgba(91,26,30,.6)}
.q::before{content:"";position:absolute;inset:12px;border:2px dashed #e3d6c4;border-radius:16px;pointer-events:none}
.f{position:relative}
.f-title{font:700 clamp(34px,4.6vw,56px)/1 'Oswald',sans-serif;text-transform:uppercase;margin:0 0 10px}
.f-text{color:var(--mut);margin:0 0 24px}
.f form{display:grid;gap:20px}
.f legend,.f-field>span{font-weight:800;margin-bottom:10px;display:block}
.chip{border:2px solid var(--ox);background:#fff;border-radius:12px;padding:10px 16px;font-weight:700;color:var(--ox);transition:transform .12s,background .2s,color .2s}
.chip:active{transform:scale(.92,.85)}
.chip[aria-pressed="true"]{background:var(--ox);color:var(--thr)}
.f-field input,.f-field textarea{border:2px solid #e3d6c4;border-radius:12px;padding:13px 14px;font-size:17px;background:var(--cream)}
.f-field input:focus,.f-field textarea:focus{outline:none;border-color:var(--ox);background:#fff}
.f-err{color:#a3261b;font-weight:800;margin:0}
.f-send{justify-self:start;border:0;background:var(--ox);color:var(--thr);font:700 20px 'Oswald',sans-serif;text-transform:uppercase;padding:16px 30px;border-radius:12px;cursor:pointer;outline:2px dashed rgba(239,227,207,.7);outline-offset:-6px;transition:transform .12s,background .2s}
.f-send:hover{background:var(--ox2)}.f-send:active{transform:scale(.95,.88)}
.f-small{font-size:14px;color:var(--mut);margin:0}
.f-ok h3{font:700 36px 'Oswald',sans-serif;text-transform:uppercase;margin:0}
.f-act{border:2px solid var(--ox);border-radius:12px;padding:12px 18px;font-weight:800;background:#fff;color:var(--ox)}
.f-main{background:#1f8a4c;border-color:#1f8a4c;color:#fff}
.shake{animation:shake .35s}@keyframes shake{25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}
.where{padding:0 clamp(16px,4vw,56px) clamp(60px,8vw,100px)}
.where p{color:var(--mut)}
.foot{background:var(--ink);color:#b9ada0;padding:24px clamp(16px,4vw,56px);font-size:14px}.foot a{color:var(--thr)}
@media (max-width:860px){.hero{grid-template-columns:1fr}.seat{width:220px}.svs{grid-template-columns:1fr}}
@media (prefers-reduced-motion:reduce){h1 span{transform:none;opacity:1}.stitch path{clip-path:none}}
"""
    js = r"""
(()=>{const f=document.querySelector('.foam');if(!f)return;f.addEventListener('click',()=>{f.classList.add('sq');setTimeout(()=>f.classList.remove('sq'),160);});})();
"""
    fonts = "family=Oswald:wght@500;700&family=Manrope:wght@400;500;700;800"
    return dict(fonts=fonts, css=css, body=body, js=js, theme="#5b1a1e")
