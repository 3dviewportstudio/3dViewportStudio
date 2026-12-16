# Carpintería El Madero · Dirección: "plano a lápiz". Papel de abedul, nogal, cotas en azul lápiz.
# Instrument Serif + Space Mono. Movimiento de taller: metro que se despliega, alzado de un armario
# que se dibuja solo con sus cotas y abre las puertas, veta de madera que fluye, piezas que se trazan.
import math
from common import e, form, notice, footer_note

ART = "Plano a lápiz: papel de abedul, nogal y cotas en azul, Instrument Serif. Metro que se despliega, alzado de armario que se dibuja con sus cotas y abre puertas, y veta de madera que fluye con el scroll."

PIECES = {
    "door": '<rect x="18" y="6" width="28" height="52"/><circle cx="41" cy="33" r="2"/><path d="M22 10h20v18H22zM22 32h20v22H22z"/>',
    "floor": '<path d="M6 14h52M6 26h52M6 38h52M6 50h52M20 14v12M44 26v12M14 38v12M36 14v12M50 38v12M28 26v12"/>',
    "kitchen": '<rect x="6" y="30" width="52" height="26"/><path d="M32 30v26M6 12h52v10H6zM26 42h4M34 42h4"/><circle cx="16" cy="17" r="2"/>',
    "wardrobe": '<rect x="10" y="4" width="44" height="56"/><path d="M32 4v56M27 30v6M37 30v6M10 50h44"/>',
}


def ruler(n=120):
    t = []
    for i in range(n + 1):
        x = 10 + i * 20
        h = 22 if i % 5 == 0 else 12
        t.append(f'<path d="M{x} 0v{h}"/>')
        if i % 5 == 0:
            t.append(f'<text x="{x+3}" y="34">{i*5}</text>')
    return f'<svg class="ruler" viewBox="0 0 {n*20+20} 44" preserveAspectRatio="xMinYMin slice" aria-hidden="true">{"".join(t)}</svg>'


def grain():
    paths = []
    for k in range(22):
        y0 = 8 + k * 9
        pts = []
        for i in range(0, 81):
            x = i * 20
            knot = 18 * math.exp(-((x - 760) ** 2) / 9000) * math.exp(-((y0 - 100) ** 2) / 1800)
            y = y0 + 3.5 * math.sin(i * .45 + k * .7) + 2 * math.sin(i * .13 + k) + (knot if y0 < 100 else -knot)
            pts.append(f"{x},{y:.1f}")
        paths.append(f'<polyline points="{" ".join(pts)}"/>')
    return f'<svg class="grain" viewBox="0 0 1600 210" preserveAspectRatio="none" aria-hidden="true"><g>{"".join(paths)}</g></svg>'


def build(b):
    pieces = "".join(f'''<li class="pc rv" style="--d:{i*.1}s">
  <svg viewBox="0 0 64 64" aria-hidden="true">{PIECES[s[0]]}</svg>
  <span class="pc-n">Pieza {chr(65+i)}</span><h3>{e(s[1])}</h3><p>{e(s[2])}</p></li>''' for i, s in enumerate(b["services"]))
    body = f'''
{notice(b)}
<header class="top">
  <span class="logo">El Madero<small>Carpintería · Dos de Maig, 315</small></span>
  <a href="#presupuesto" class="top-cta">Pedir presupuesto</a>
</header>
{ruler()}
<main id="main">
<section class="hero">
  <div class="hero-t">
    <p class="lbl">Puertas · parquet · cocinas · armarios</p>
    <h1><span>Hecho</span> <span>a medida,</span> <em>al milímetro.</em></h1>
    <p class="lead">Carpintería en el Eixample. Nos cuentas el hueco que tienes y lo que te imaginas; te decimos cómo hacerlo.</p>
    <div class="ctas"><a class="btn" href="#presupuesto">Cuéntanos tu proyecto</a><a class="btn ghost" href="tel:{b["tel"]}">{e(b["phone"])}</a></div>
  </div>
  <figure class="plan" aria-label="Plano de un armario a medida que se dibuja con sus medidas y abre las puertas">
    <svg viewBox="0 0 300 340" aria-hidden="true">
      <g class="draw">
        <rect x="50" y="30" width="200" height="270" class="c1"/>
        <path d="M150 30v270M50 250h200M50 60h200" class="c2"/>
        <path d="M60 140 v18 M240 140 v18" class="c3"/>
      </g>
      <g class="doors"><rect class="dl" x="52" y="62" width="97" height="186"/><rect class="dr" x="151" y="62" width="97" height="186"/></g>
      <g class="dim">
        <path d="M50 318h200M50 312v12M250 312v12"/><text x="150" y="334">240</text>
        <path d="M272 30v270M266 30h12M266 300h12"/><text x="286" y="170" transform="rotate(-90 286 170)">250</text>
      </g>
      <path class="scrib" d="M70 280 c20 -8 40 8 60 0 s40 -8 60 0"/>
    </svg>
    <figcaption>Alzado · armario de dos puertas · cotas en cm</figcaption>
  </figure>
</section>
<section class="wood" data-scroll>{grain()}<p class="wood-t">Cada pieza, pensada para su sitio.</p></section>
<section class="list">
  <div class="l-h rv"><p class="lbl">{e(b["services_kicker"])}</p><h2>{e(b["services_title"])}</h2><p>{e(b["services_text"])}</p></div>
  <ul class="pcs">{pieces}</ul>
</section>
<section class="note">
  <div class="rv"><p class="lbl">Google</p><p class="big"><span data-count="{e(b["rating"])}">{e(b["rating"])}</span><em>/5</em></p><p>Con {e(b["reviews"])} reseñas en Google. <a href="{e(b["maps"])}" target="_blank" rel="noopener">Leerlas</a></p></div>
</section>
<section class="quote" id="presupuesto">
  <div class="paper rv">{form(b, send_label="Preparar el mensaje")}</div>
</section>
<section class="where">
  <div class="rv"><h2>{e(b["where_title"])}</h2><p>{e(b["address"])} · <a href="tel:{b["tel"]}">{e(b["phone"])}</a></p><a class="btn" href="{e(b["maps"])}" target="_blank" rel="noopener">Cómo llegar</a></div>
</section>
</main>
<footer class="foot"><p>{footer_note(b)}</p></footer>
'''
    css = r"""
:root{--paper:#efe6d4;--paper2:#e6dac3;--wal:#3b2617;--pen:#2b59c3;--mut:#6e5d4c;--focus:#2b59c3}
body{background:var(--paper);color:var(--wal);font:400 17px/1.6 'Space Mono',monospace}
.notice{background:var(--wal);color:var(--paper);text-align:center;padding:9px 20px;font-size:12.5px}
.top{display:flex;justify-content:space-between;align-items:center;padding:18px clamp(16px,4vw,56px)}
.logo{font:400 34px/1 'Instrument Serif',serif;display:grid;gap:2px}.logo small{font:400 11px 'Space Mono',monospace;letter-spacing:.06em;text-transform:uppercase;color:var(--mut)}
.top-cta{font-size:13px;text-decoration:none;border-bottom:2px solid var(--pen);color:var(--pen);padding-bottom:3px}
.ruler{display:block;width:100%;height:44px;background:#e9c46a;border-block:1px solid var(--wal);clip-path:inset(0 100% 0 0);animation:unroll 1.6s cubic-bezier(.6,0,.2,1) .2s forwards}
.ruler path{stroke:var(--wal);stroke-width:1.5}.ruler text{font:700 11px 'Space Mono',monospace;fill:var(--wal)}
@keyframes unroll{to{clip-path:inset(0 0 0 0)}}
.hero{display:grid;grid-template-columns:1.15fr .85fr;gap:clamp(20px,4vw,60px);align-items:center;padding:clamp(30px,5vw,70px) clamp(16px,4vw,56px);
  background-image:linear-gradient(rgba(43,89,195,.07) 1px,transparent 1px),linear-gradient(90deg,rgba(43,89,195,.07) 1px,transparent 1px);background-size:24px 24px}
.lbl{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--pen);margin:0 0 16px}
h1{font:400 clamp(60px,9vw,138px)/.9 'Instrument Serif',serif;margin:0;letter-spacing:-.02em}
h1 span,h1 em{display:inline-block;opacity:0;transform:translateY(.3em);animation:up .9s cubic-bezier(.2,.7,.2,1) forwards}
h1 span:nth-child(2){animation-delay:.12s}
h1 em{color:var(--pen);animation-delay:.3s;display:block;position:relative}
h1 em::after{content:"";position:absolute;left:0;bottom:.02em;height:.06em;width:100%;background:var(--pen);transform:scaleX(0);transform-origin:left;animation:line .8s 1.2s cubic-bezier(.6,0,.2,1) forwards}
@keyframes up{to{opacity:1;transform:none}}@keyframes line{to{transform:scaleX(1)}}
.lead{max-width:40ch;margin:24px 0 28px;font-size:16px}
.ctas{display:flex;flex-wrap:wrap;gap:12px}
.btn{text-decoration:none;background:var(--wal);color:var(--paper);padding:16px 22px;font-size:15px;font-weight:700;border-radius:2px;position:relative;transition:background .2s}
.btn:hover{background:var(--pen)}
.btn.ghost{background:transparent;color:var(--wal);outline:2px solid var(--wal);outline-offset:-2px}
.btn.ghost:hover{color:#fff}
.plan{margin:0;justify-self:center;width:min(380px,100%)}
.plan svg{width:100%;overflow:visible}
.plan .draw *{fill:none;stroke:var(--wal);stroke-width:3;stroke-linecap:round;stroke-dasharray:1000;stroke-dashoffset:1000;animation:draw 2.2s cubic-bezier(.6,0,.3,1) forwards}
.plan .c2{animation-delay:.9s!important;stroke-width:2!important}.plan .c3{animation-delay:1.6s!important;stroke-width:4!important}
@keyframes draw{to{stroke-dashoffset:0}}
.plan .doors rect{fill:rgba(194,140,90,.35);stroke:var(--wal);stroke-width:2;opacity:0;animation:fade .5s 2.2s forwards}
.plan .dl{transform-box:fill-box;transform-origin:left center;animation:fade .5s 2.2s forwards,swingL 5s 3s ease-in-out infinite!important}
.plan .dr{transform-box:fill-box;transform-origin:right center;animation:fade .5s 2.2s forwards,swingR 5s 3s ease-in-out infinite!important}
@keyframes fade{to{opacity:1}}
@keyframes swingL{0%,20%,85%,100%{transform:none}40%,65%{transform:scaleX(.18) skewY(8deg)}}
@keyframes swingR{0%,20%,85%,100%{transform:none}40%,65%{transform:scaleX(.18) skewY(-8deg)}}
.plan .dim{opacity:0;animation:fade .6s 2.6s forwards}
.plan .dim path{stroke:var(--pen);stroke-width:1.6;fill:none}.plan .dim text{fill:var(--pen);font:700 14px 'Space Mono',monospace;text-anchor:middle}
.plan .scrib{fill:none;stroke:var(--pen);stroke-width:2;stroke-dasharray:300;stroke-dashoffset:300;animation:draw 1s 3s forwards;opacity:.6}
.plan figcaption{font-size:12px;color:var(--mut);text-align:center;margin-top:8px}
.wood{position:relative;height:clamp(180px,22vw,280px);background:#b97a45;overflow:hidden;display:grid;place-items:center}
.grain{max-width:none;position:absolute;top:-10%;left:-5%;width:150%;height:120%;transform:translateX(calc(var(--p,0)*-14%))}
.grain polyline{fill:none;stroke:#8f5a2f;stroke-width:2.2;opacity:.75}
.grain polyline:nth-child(3n){stroke:#d29a62;stroke-width:1.4}
.wood-t{position:relative;font:400 italic clamp(34px,5vw,68px)/1 'Instrument Serif',serif;color:#fff7ea;margin:0;padding:0 16px;text-align:center;text-shadow:0 2px 20px rgba(59,38,23,.5)}
.list{padding:clamp(56px,8vw,100px) clamp(16px,4vw,56px)}
.l-h{max-width:680px}
h2{font:400 clamp(42px,5.6vw,80px)/.95 'Instrument Serif',serif;margin:0 0 12px;letter-spacing:-.015em}
.l-h p:last-child{color:var(--mut);font-size:15px}
.pcs{list-style:none;padding:0;margin:44px 0 0;display:grid;grid-template-columns:repeat(4,1fr);gap:0;border:2px solid var(--wal)}
.pc{padding:26px 22px;border-right:2px solid var(--wal);position:relative;transition:background .25s}
.pc:last-child{border-right:0}
.pc:hover{background:var(--paper2)}
.pc svg{width:76px;height:76px;margin-bottom:16px}
.pc svg *{fill:none;stroke:var(--wal);stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:240;stroke-dashoffset:240;transition:stroke-dashoffset 1.6s cubic-bezier(.6,0,.3,1) .3s}
.pc.in svg *{stroke-dashoffset:0}
.pc:hover svg *{stroke:var(--pen)}
.pc-n{font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--pen)}
.pc h3{font:400 32px/1 'Instrument Serif',serif;margin:6px 0 8px}
.pc p{margin:0;font-size:14px;color:var(--mut)}
.note{padding:0 clamp(16px,4vw,56px) clamp(56px,8vw,90px)}
.big{font:400 clamp(110px,16vw,220px)/.8 'Instrument Serif',serif;margin:0 0 .15em}.big em{font-size:.3em;color:var(--mut)}
.note p:last-child{max-width:40ch}
.note a{color:var(--pen)}
.quote{padding:0 clamp(16px,4vw,56px) clamp(56px,8vw,100px)}
.paper{max-width:880px;margin:0 auto;background:#fbf7ee;padding:clamp(22px,4vw,48px);border:1px solid #d5c6aa;box-shadow:0 1px 0 #d5c6aa,8px 10px 0 -2px #e2d3b6,8px 10px 0 -1px #c9b998;
  background-image:linear-gradient(rgba(43,89,195,.08) 1px,transparent 1px),linear-gradient(90deg,rgba(43,89,195,.08) 1px,transparent 1px);background-size:12px 12px;transform:rotate(-.4deg)}
.f-title{font:400 clamp(42px,5vw,64px)/.95 'Instrument Serif',serif;margin:0 0 10px}
.f-text{color:var(--mut);font-size:15px;margin:0 0 24px}
.f form{display:grid;gap:22px}
.f legend,.f-field>span{font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:var(--pen);margin-bottom:10px;display:block}
.chip{background:#fff;border:2px solid var(--wal);padding:9px 14px;font:700 14px 'Space Mono',monospace;border-radius:2px;transition:transform .15s}
.chip:hover{transform:translateY(-2px)}
.chip[aria-pressed="true"]{background:var(--wal);color:var(--paper);box-shadow:4px 4px 0 var(--pen)}
.f-field input,.f-field textarea{background:transparent;border:0;border-bottom:2px solid var(--wal);padding:10px 2px;font:400 16px 'Space Mono',monospace;border-radius:0}
.f-field input:focus,.f-field textarea:focus{outline:none;border-bottom-color:var(--pen);background:rgba(43,89,195,.05)}
.f-err{color:#a3261b;font-weight:700;margin:0}
.f-send{justify-self:start;background:var(--wal);color:var(--paper);border:0;padding:17px 24px;font:700 15px 'Space Mono',monospace;cursor:pointer;transition:background .2s,transform .2s}
.f-send:hover{background:var(--pen);transform:translateY(-2px)}
.f-small{font-size:13px;color:var(--mut);margin:0}
.f-ok h3{font:400 44px 'Instrument Serif',serif;margin:0}
.f-act{border:2px solid var(--wal);background:#fff;padding:12px 16px;font:700 14px 'Space Mono',monospace}
.f-main{background:var(--pen);border-color:var(--pen);color:#fff}
.shake{animation:shake .35s}@keyframes shake{25%{transform:translateX(-7px) rotate(-.4deg)}75%{transform:translateX(7px) rotate(-.4deg)}}
.where{padding:0 clamp(16px,4vw,56px) clamp(60px,8vw,100px);border-top:2px dashed var(--wal);padding-top:clamp(40px,6vw,70px)}
.where a:not(.btn){color:var(--pen)}
.foot{background:var(--wal);color:#d9cbb2;padding:26px clamp(16px,4vw,56px);font-size:13px}.foot a{color:#fff}
@media (max-width:900px){
  .hero{grid-template-columns:1fr}.plan{width:min(280px,80%)}
  .pcs{grid-template-columns:1fr 1fr}.pc:nth-child(2){border-right:0}.pc:nth-child(-n+2){border-bottom:2px solid var(--wal)}
}
@media (max-width:520px){.pcs{grid-template-columns:1fr}.pc{border-right:0!important;border-bottom:2px solid var(--wal)}.pc:last-child{border-bottom:0}.top-cta{display:none}}
@media (prefers-reduced-motion:reduce){.ruler{clip-path:none}h1 span,h1 em{opacity:1;transform:none}.plan .draw *,.pc svg *{stroke-dashoffset:0}.plan .doors rect,.plan .dim{opacity:1}h1 em::after{transform:none}}
"""
    fonts = "family=Instrument+Serif:ital@0;1&family=Space+Mono:wght@400;700"
    return dict(fonts=fonts, css=css, body=body, theme="#3b2617")
