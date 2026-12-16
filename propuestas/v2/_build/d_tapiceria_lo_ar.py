# Tapisseria Lo Ar · Dirección: "muestrario de telas". Verde azulado de terciopelo, mostaza, lino.
# Bodoni Moda + Work Sans. Movimiento textil: cortinas que se abren en la portada, aguja que cose una
# costura siguiendo un camino, muestras con borde de tijera de picos, banda de capitoné.
from common import e, form, notice, footer_note

ART = "Muestrario de telas: terciopelo verde azulado, mostaza y lino, Bodoni Moda. Cortinas que se abren en la portada, aguja que cose una costura y muestras con borde de tijera de picos. Solo botón de llamada (fijo)."

SW = ["sw-hound", "sw-stripe", "sw-velvet"]


def build(b):
    sw = "".join(f'''<li class="sw rv" style="--d:{i*.12}s"><div class="cloth {SW[i]}" aria-hidden="true"></div><div class="lbl"><span>Muestra {i+1}</span><h3>{e(s[1])}</h3><p>{e(s[2])}</p></div></li>''' for i, s in enumerate(b["services"]))
    body = f'''
{notice(b)}
<header class="top"><span class="logo">Lo Ar<small>Tapisseria y Decoración · Horta-Guinardó</small></span><a class="top-cta" href="tel:{b["tel"]}">{e(b["phone"])}</a></header>
<main id="main">
<section class="hero">
  <div class="stage">
    <p class="over">Carrer de Varsòvia, 77</p>
    <h1>Dar una <em>segunda vida</em> a lo que tienes.</h1>
    <p class="lead">Sillas, sillones, sofás y cortinas. Cuéntanos qué quieres renovar.</p>
    <a class="btn" href="tel:{b["tel"]}">Llamar al taller</a>
  </div>
  <div class="curtain l" aria-hidden="true"></div><div class="curtain r" aria-hidden="true"></div>
  <div class="valance" aria-hidden="true"></div>
</section>
<section class="seam" aria-hidden="true">
  <svg viewBox="0 0 1200 120" preserveAspectRatio="none"><path class="thread" d="M-10 70 C 200 20, 380 110, 600 60 S 1000 20, 1210 70"/></svg>
  <span class="needle"><svg viewBox="0 0 80 14"><path d="M2 7 L70 4 Q78 7 70 10 Z"/><ellipse cx="62" cy="7" rx="5" ry="1.6" fill="#f1ebe0"/></svg></span>
</section>
<section class="swatches">
  <div class="s-h rv"><p class="over">{e(b["services_kicker"])}</p><h2>Qué se puede renovar.</h2><p>{e(b["services_text"])}</p></div>
  <ul class="sws">{sw}</ul>
</section>
<section class="tuft" data-scroll><div class="rv"><p class="big"><span data-count="{e(b["rating"])}">{e(b["rating"])}</span></p><p>en Google, con {e(b["reviews"])} reseñas. <a href="{e(b["maps"])}" target="_blank" rel="noopener">Leerlas</a></p></div></section>
<section class="call" id="presupuesto"><div class="cc rv">{form(b, title="Llama y cuéntanos qué quieres tapizar.")}</div></section>
<section class="where"><div class="rv"><h2>{e(b["where_title"])}</h2><p>{e(b["address"])}</p><a class="btn" href="{e(b["maps"])}" target="_blank" rel="noopener">Cómo llegar</a></div></section>
</main>
<footer class="foot"><p>{footer_note(b)}</p></footer>
'''
    css = r"""
:root{--teal:#1d4a4a;--teal2:#2b6262;--must:#d9a326;--lin:#f1ebe0;--lin2:#e7dfcf;--ink:#1d2424;--mut:#5d6663;--rose:#d98b7a;--focus:#d9a326}
body{background:var(--lin);color:var(--ink);font:400 17px/1.6 'Work Sans',system-ui,sans-serif}
.notice{background:var(--must);color:#1d1a10;text-align:center;padding:9px 20px;font-size:14px}
.top{display:flex;justify-content:space-between;align-items:center;padding:18px clamp(16px,4vw,56px);background:var(--lin)}
.logo{font:700 italic 34px/1 'Bodoni Moda',serif;display:grid;gap:4px}.logo small{font:500 12px 'Work Sans',sans-serif;font-style:normal;color:var(--mut);letter-spacing:.06em}
.top-cta{text-decoration:none;font-weight:600;border-bottom:2px solid var(--must)}
.hero{position:relative;min-height:min(78vh,700px);display:grid;place-items:center;overflow:hidden;background:var(--lin2);text-align:center;padding:60px 16px}
.stage{max-width:920px;position:relative}
.over{font-size:13px;letter-spacing:.16em;text-transform:uppercase;color:var(--teal);margin:0 0 18px;font-weight:600}
h1{font:500 clamp(50px,7.6vw,118px)/.98 'Bodoni Moda',serif;font-variation-settings:'opsz' 28;margin:0;letter-spacing:-.02em}
h1 em{color:var(--teal);font-style:italic;font-weight:500}
.lead{color:var(--mut);margin:22px auto 28px;max-width:40ch;font-size:clamp(17px,1.4vw,20px)}
.btn{display:inline-block;text-decoration:none;background:var(--teal);color:var(--lin);padding:16px 30px;border-radius:2px;font-weight:600;letter-spacing:.02em;transition:background .3s;outline:2px dashed transparent;outline-offset:-7px}
.btn:hover{background:var(--teal2);outline-color:rgba(241,235,224,.6)}
.curtain{position:absolute;top:0;bottom:0;width:51%;background:repeating-linear-gradient(90deg,#173c3c 0,#2b6262 34px,#173c3c 68px);box-shadow:inset 0 -40px 60px rgba(0,0,0,.25);animation:open 2.2s cubic-bezier(.7,0,.2,1) .4s forwards}
.curtain.l{left:0;transform-origin:left;--x:-88%}.curtain.r{right:0;transform-origin:right;--x:88%}
@keyframes open{to{transform:translateX(var(--x)) scaleX(.9)}}
.valance{position:absolute;left:0;right:0;top:0;height:34px;background:radial-gradient(circle at 20px 0,#173c3c 22px,transparent 23px) 0 0/40px 34px;opacity:.95}
.seam{position:relative;height:120px;background:var(--lin);overflow:hidden}
.seam svg{width:100%;height:100%}
.thread{fill:none;stroke:var(--rose);stroke-width:3;stroke-dasharray:14 10;stroke-linecap:round;clip-path:inset(0 100% 0 0);animation:sew 5s linear infinite}
@keyframes sew{0%{clip-path:inset(0 100% 0 0)}80%,100%{clip-path:inset(0 0 0 0)}}
.needle{position:absolute;left:0;top:0;width:80px;offset-path:path("M-10 70 C 200 20, 380 110, 600 60 S 1000 20, 1210 70");offset-rotate:auto;animation:needle 5s linear infinite}
.needle svg{fill:#8b9496}
@keyframes needle{0%{offset-distance:0%}80%,100%{offset-distance:100%;opacity:0}}
.swatches{padding:clamp(40px,6vw,90px) clamp(16px,4vw,56px)}
.s-h{max-width:640px}
h2{font:400 clamp(40px,5.4vw,76px)/1 'Bodoni Moda',serif;margin:0 0 12px;letter-spacing:-.015em}
.s-h p:last-child{color:var(--mut)}
.sws{list-style:none;padding:0;margin:44px 0 0;display:grid;grid-template-columns:repeat(3,1fr);gap:26px}
.sw{background:#fff;box-shadow:0 20px 40px -30px rgba(29,36,36,.5);transition:transform .4s cubic-bezier(.3,1.4,.5,1)}
.sw:hover{transform:rotate(-1.5deg) translateY(-6px)}
.cloth{height:200px;--zz:polygon(0 0,100% 0,100% 100%,97.5% 96%,95% 100%,92.5% 96%,90% 100%,87.5% 96%,85% 100%,82.5% 96%,80% 100%,77.5% 96%,75% 100%,72.5% 96%,70% 100%,67.5% 96%,65% 100%,62.5% 96%,60% 100%,57.5% 96%,55% 100%,52.5% 96%,50% 100%,47.5% 96%,45% 100%,42.5% 96%,40% 100%,37.5% 96%,35% 100%,32.5% 96%,30% 100%,27.5% 96%,25% 100%,22.5% 96%,20% 100%,17.5% 96%,15% 100%,12.5% 96%,10% 100%,7.5% 96%,5% 100%,2.5% 96%,0 100%);clip-path:var(--zz);transition:filter .4s}
.sw-hound{background:conic-gradient(from 45deg,var(--ink) 25%,var(--lin) 0 50%,var(--ink) 0 75%,var(--lin) 0) 0 0/22px 22px}
.sw-stripe{background:repeating-linear-gradient(90deg,var(--must) 0 18px,var(--lin) 18px 24px,var(--teal) 24px 30px,var(--lin) 30px 36px)}
.sw-velvet{background:radial-gradient(120% 80% at 30% 20%,#e7a493,#b3604f 60%,#8a4335)}
.sw:hover .cloth{animation:ripple 1s ease-in-out}
@keyframes ripple{30%{transform:skewX(-3deg)}60%{transform:skewX(2deg)}}
.lbl{padding:20px 22px 24px}.lbl span{font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:var(--teal);font-weight:600}
.lbl h3{font:400 28px/1.1 'Bodoni Moda',serif;margin:6px 0}.lbl p{margin:0;color:var(--mut)}
.tuft{background:#5b2f2a radial-gradient(circle,#2e1512 3px,#7b453d 4px,transparent 7px) 0 0/56px 56px;background-color:#6a3832;color:#fff3e6;padding:clamp(60px,8vw,110px) clamp(16px,4vw,56px);text-align:center;
  background-image:radial-gradient(circle,#2e1512 3px,transparent 4px),linear-gradient(45deg,transparent 48%,rgba(0,0,0,.25) 49% 51%,transparent 52%),linear-gradient(-45deg,transparent 48%,rgba(0,0,0,.25) 49% 51%,transparent 52%);background-size:56px 56px;background-position:28px 28px,0 0,0 0}
.tuft .big{margin-bottom:.12em!important;font:400 clamp(110px,16vw,220px)/.85 'Bodoni Moda',serif;margin:0}
.tuft a{color:var(--must)}
.call{padding:clamp(56px,8vw,100px) clamp(16px,4vw,56px)}
.cc{max-width:760px;margin:0 auto;background:#fff;padding:clamp(26px,5vw,56px);text-align:center;outline:2px dashed var(--rose);outline-offset:-14px}
.f-title{font:400 clamp(36px,4.8vw,56px)/1.02 'Bodoni Moda',serif;margin:0 0 12px}
.f-text{color:var(--mut);margin:0 0 20px}
.f-tips{justify-content:center}
.f-tips li{background:var(--lin);padding:8px 14px;border-radius:99px;font-weight:500}
.f-call{background:var(--teal);color:var(--lin);padding:18px 30px;font:600 20px 'Work Sans',sans-serif;border-radius:2px;margin-bottom:14px;transition:background .3s}
.f-call:hover{background:var(--teal2)}
.f-small{color:var(--mut);font-size:14px;margin:0}
.where{padding:0 clamp(16px,4vw,56px) clamp(60px,8vw,100px);text-align:center}
.where p{color:var(--mut)}
.foot{background:var(--teal);color:#cfe0dc;padding:24px clamp(16px,4vw,56px);font-size:14px}.foot a{color:#fff}
@media (max-width:860px){.sws{grid-template-columns:1fr}.top-cta{font-size:14px}.logo small{display:none}}
@media (prefers-reduced-motion:reduce){.curtain{transform:translateX(var(--x)) scaleX(.9)}.thread{clip-path:none}.needle{display:none}}
"""
    fonts = "family=Bodoni+Moda:ital,opsz,wght@0,6..96,400;0,6..96,500;0,6..96,700;1,6..96,400;1,6..96,500;1,6..96,700&family=Work+Sans:wght@400;500;600"
    return dict(fonts=fonts, css=css, body=body, theme="#1d4a4a")
